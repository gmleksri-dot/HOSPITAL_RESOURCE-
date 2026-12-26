const crypto = require('crypto');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatEquipment(row) {
  if (!row) return null;
  return {
    equipmentId: row.equipment_id,
    equipmentCode: row.equipment_code,
    equipmentName: row.equipment_name,
    category: row.category,
    totalQuantity: row.total_quantity,
    availableQuantity: row.available_quantity,
    maintenanceQuantity: row.maintenance_quantity,
    status: row.status,
  };
}

function formatReservation(row) {
  if (!row) return null;
  return {
    reservationId: row.reservation_id,
    surgeryId: row.surgery_id,
    equipmentId: row.equipment_id,
    quantity: row.quantity,
    status: row.status,
    createdAt: row.created_at,
  };
}

async function list({ page = 1, limit = 10, search, category, status }) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(equipment_name LIKE ? OR equipment_code LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }
  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM equipment ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT equipment_id, equipment_code, equipment_name, category, total_quantity, available_quantity, maintenance_quantity, status
     FROM equipment
     ${whereClause}
     ORDER BY equipment_id ASC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    equipment: rows.map(formatEquipment),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getStats() {
  const [[row]] = await pool.query(
    `SELECT
       COUNT(*) AS totalTypes,
       COALESCE(SUM(total_quantity), 0) AS totalUnits,
       COALESCE(SUM(available_quantity), 0) AS availableUnits,
       COALESCE(SUM(maintenance_quantity), 0) AS maintenanceUnits
     FROM equipment`,
  );
  const [[resRow]] = await pool.query(
    `SELECT COUNT(*) AS activeReservations
     FROM equipment_reservations
     WHERE status = 'active'`,
  );
  return {
    totalTypes: Number(row.totalTypes) || 0,
    totalUnits: Number(row.totalUnits) || 0,
    availableUnits: Number(row.availableUnits) || 0,
    maintenanceUnits: Number(row.maintenanceUnits) || 0,
    activeReservations: Number(resRow.activeReservations) || 0,
  };
}

async function findById(equipmentId) {
  const [rows] = await pool.query(
    `SELECT equipment_id, equipment_code, equipment_name, category, total_quantity, available_quantity, maintenance_quantity, status
     FROM equipment
     WHERE equipment_id = ?
     LIMIT 1`,
    [equipmentId],
  );
  return formatEquipment(rows[0]);
}

async function getReservations(equipmentId) {
  const [rows] = await pool.query(
    `SELECT reservation_id, surgery_id, equipment_id, quantity, status, created_at
     FROM equipment_reservations
     WHERE equipment_id = ?
     ORDER BY created_at DESC`,
    [equipmentId],
  );
  return rows.map(formatReservation);
}

async function create({
  equipmentName,
  category = null,
  totalQuantity,
  availableQuantity,
  maintenanceQuantity = 0,
}) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const tempCode = `TMP-${crypto.randomBytes(6).toString('hex')}`;
    const [result] = await connection.query(
      `INSERT INTO equipment (equipment_code, equipment_name, category, total_quantity, available_quantity, maintenance_quantity, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [tempCode, equipmentName, category, totalQuantity, availableQuantity, maintenanceQuantity],
    );

    const equipmentId = result.insertId;
    const equipmentCode = `EQ-${String(equipmentId).padStart(4, '0')}`;
    await connection.query(
      `UPDATE equipment SET equipment_code = ? WHERE equipment_id = ?`,
      [equipmentCode, equipmentId],
    );

    await connection.commit();
    return {
      equipmentId,
      equipmentCode,
      equipmentName,
      category,
      totalQuantity,
      availableQuantity,
      maintenanceQuantity,
      status: 'active',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function update(equipmentId, updates) {
  const fieldMap = {
    equipmentName: 'equipment_name',
    category: 'category',
    totalQuantity: 'total_quantity',
    availableQuantity: 'available_quantity',
    maintenanceQuantity: 'maintenance_quantity',
    status: 'status',
  };

  const setClauses = [];
  const params = [];
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.prototype.hasOwnProperty.call(updates, key) && updates[key] !== undefined) {
      setClauses.push(`${column} = ?`);
      params.push(updates[key]);
    }
  }
  if (setClauses.length === 0) return findById(equipmentId);

  params.push(equipmentId);
  await pool.query(
    `UPDATE equipment SET ${setClauses.join(', ')} WHERE equipment_id = ?`,
    params,
  );
  return findById(equipmentId);
}

/**
 * Time-based reservation:
 * Does NOT decrement global available_quantity because equipment can be reused
 * across non-overlapping surgery windows.
 */
async function reserve({ surgeryId, equipmentId, quantity }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Lock equipment row FOR UPDATE
    const [eqRows] = await connection.query(
      `SELECT equipment_id, total_quantity, maintenance_quantity
       FROM equipment WHERE equipment_id = ? FOR UPDATE`,
      [equipmentId],
    );
    if (eqRows.length === 0) {
      throw new AppError('Equipment not found', 404);
    }

    // 2. Verify surgery exists and is not cancelled
    const [surgRows] = await connection.query(
      `SELECT surgery_id, start_time, end_time, status
       FROM surgeries WHERE surgery_id = ? LIMIT 1`,
      [surgeryId],
    );
    if (surgRows.length === 0) {
      throw new AppError('Surgery not found', 404);
    }
    const surgery = surgRows[0];
    if (surgery.status === 'cancelled') {
      throw new AppError('Cannot reserve equipment for a cancelled surgery', 409);
    }

    // 3. Prevent duplicate active reservation for the same surgery & equipment
    const [dupRows] = await connection.query(
      `SELECT reservation_id
       FROM equipment_reservations
       WHERE surgery_id = ? AND equipment_id = ? AND status = 'active'
       LIMIT 1`,
      [surgeryId, equipmentId],
    );
    if (dupRows.length > 0) {
      throw new AppError('Equipment is already reserved for this surgery', 409);
    }

    // 4. Calculate overlapping active reservations during the surgery window
    const [[overlapRow]] = await connection.query(
      `SELECT COALESCE(SUM(er.quantity), 0) AS reservedQty
       FROM equipment_reservations er
       JOIN surgeries s ON s.surgery_id = er.surgery_id
       WHERE er.equipment_id = ?
         AND er.status = 'active'
         AND s.status <> 'cancelled'
         AND s.start_time < ?
         AND s.end_time > ?`,
      [equipmentId, surgery.end_time, surgery.start_time],
    );

    const usable = eqRows[0].total_quantity - eqRows[0].maintenance_quantity;
    const alreadyReserved = Number(overlapRow.reservedQty) || 0;
    if (alreadyReserved + quantity > usable) {
      throw new AppError(
        `Insufficient equipment available for this time slot (${Math.max(0, usable - alreadyReserved)} free)`,
        409,
      );
    }

    const [result] = await connection.query(
      `INSERT INTO equipment_reservations (surgery_id, equipment_id, quantity, status)
       VALUES (?, ?, ?, 'active')`,
      [surgeryId, equipmentId, quantity],
    );

    await connection.commit();
    return {
      reservationId: result.insertId,
      surgeryId,
      equipmentId,
      quantity,
      status: 'active',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function releaseReservation(reservationId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT reservation_id, status
       FROM equipment_reservations WHERE reservation_id = ? FOR UPDATE`,
      [reservationId],
    );
    if (rows.length === 0) {
      throw new AppError('Equipment reservation not found', 404);
    }

    await connection.query(
      `UPDATE equipment_reservations SET status = 'released' WHERE reservation_id = ?`,
      [reservationId],
    );

    await connection.commit();
    return { reservationId, status: 'released' };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  list,
  getStats,
  findById,
  getReservations,
  create,
  update,
  reserve,
  releaseReservation,
};
