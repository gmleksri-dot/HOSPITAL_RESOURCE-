const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatBed(row) {
  if (!row) return null;
  return {
    bedId: row.bed_id,
    bedNumber: row.bed_number,
    department: row.department,
    bedType: row.bed_type,
    status: row.status,
  };
}

function formatAllocation(row) {
  if (!row) return null;
  return {
    allocationId: row.allocation_id,
    bedId: row.bed_id,
    patientId: row.patient_id,
    visitId: row.visit_id,
    allocatedAt: row.allocated_at,
    releasedAt: row.released_at,
    status: row.status,
  };
}

async function list({ page = 1, limit = 10, search, department, bedType, status }) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('bed_number LIKE ?');
    params.push(`%${search}%`);
  }
  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }
  if (bedType) {
    conditions.push('bed_type = ?');
    params.push(bedType);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM beds ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT bed_id, bed_number, department, bed_type, status
     FROM beds
     ${whereClause}
     ORDER BY bed_id ASC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    beds: rows.map(formatBed),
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
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
       SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) AS occupied,
       SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS reserved,
       SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
     FROM beds`,
  );
  const total = Number(row.total) || 0;
  const occupied = Number(row.occupied) || 0;
  return {
    total,
    available: Number(row.available) || 0,
    occupied,
    reserved: Number(row.reserved) || 0,
    maintenance: Number(row.maintenance) || 0,
    occupancyPercentage: total > 0 ? Math.round((occupied / total) * 100) : 0,
  };
}

async function findById(bedId) {
  const [rows] = await pool.query(
    `SELECT bed_id, bed_number, department, bed_type, status
     FROM beds
     WHERE bed_id = ?
     LIMIT 1`,
    [bedId],
  );
  return formatBed(rows[0]);
}

async function getHistory(bedId) {
  const [rows] = await pool.query(
    `SELECT allocation_id, bed_id, patient_id, visit_id, allocated_at, released_at, status
     FROM bed_allocations
     WHERE bed_id = ?
     ORDER BY allocated_at DESC, allocation_id DESC`,
    [bedId],
  );
  return rows.map(formatAllocation);
}

async function create({ bedNumber, department = null, bedType = null, status = 'available' }) {
  const [result] = await pool.query(
    `INSERT INTO beds (bed_number, department, bed_type, status)
     VALUES (?, ?, ?, ?)`,
    [bedNumber, department, bedType, status],
  );
  return findById(result.insertId);
}

async function allocate(bedId, { patientId, visitId = null }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Lock patient row first (consistent lock order prevents concurrent
    //    allocations of the same patient to two different beds).
    const [patientRows] = await connection.query(
      `SELECT patient_id FROM patients WHERE patient_id = ? FOR UPDATE`,
      [patientId],
    );
    if (patientRows.length === 0) {
      throw new AppError('Patient not found', 404);
    }

    // 2. Lock selected bed row.
    const [bedRows] = await connection.query(
      `SELECT bed_id, status FROM beds WHERE bed_id = ? FOR UPDATE`,
      [bedId],
    );
    if (bedRows.length === 0) {
      throw new AppError('Bed not found', 404);
    }
    if (bedRows[0].status !== 'available') {
      throw new AppError(`Bed is currently ${bedRows[0].status} and cannot be allocated`, 409);
    }

    // 3. Optional visit ownership check.
    if (visitId !== null) {
      const [visitRows] = await connection.query(
        `SELECT visit_id, patient_id FROM emergency_visits WHERE visit_id = ? LIMIT 1`,
        [visitId],
      );
      if (visitRows.length === 0) {
        throw new AppError('Emergency visit not found', 404);
      }
      if (visitRows[0].patient_id !== patientId) {
        throw new AppError('Emergency visit does not belong to the specified patient', 409);
      }
    }

    // 4. Prevent duplicate active allocation for this patient.
    const [activeRows] = await connection.query(
      `SELECT allocation_id, bed_id
       FROM bed_allocations
       WHERE patient_id = ? AND status = 'active'
       LIMIT 1`,
      [patientId],
    );
    if (activeRows.length > 0) {
      throw new AppError('Patient already has an active bed allocation', 409);
    }

    // 5. Insert allocation and mark bed occupied atomically.
    const [allocResult] = await connection.query(
      `INSERT INTO bed_allocations (bed_id, patient_id, visit_id, allocated_at, status)
       VALUES (?, ?, ?, NOW(), 'active')`,
      [bedId, patientId, visitId],
    );

    await connection.query(
      `UPDATE beds SET status = 'occupied' WHERE bed_id = ?`,
      [bedId],
    );

    await connection.commit();
    return {
      allocationId: allocResult.insertId,
      bedId,
      patientId,
      visitId,
      status: 'active',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function release(bedId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [bedRows] = await connection.query(
      `SELECT bed_id, status FROM beds WHERE bed_id = ? FOR UPDATE`,
      [bedId],
    );
    if (bedRows.length === 0) {
      throw new AppError('Bed not found', 404);
    }

    const [activeRows] = await connection.query(
      `SELECT allocation_id
       FROM bed_allocations
       WHERE bed_id = ? AND status = 'active'
       FOR UPDATE`,
      [bedId],
    );
    if (activeRows.length === 0) {
      throw new AppError('No active allocation found for this bed', 409);
    }

    const allocationId = activeRows[0].allocation_id;
    await connection.query(
      `UPDATE bed_allocations
       SET status = 'released', released_at = NOW()
       WHERE allocation_id = ?`,
      [allocationId],
    );

    await connection.query(
      `UPDATE beds SET status = 'available' WHERE bed_id = ?`,
      [bedId],
    );

    await connection.commit();
    return {
      bedId,
      allocationId,
      status: 'available',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function updateStatus(bedId, status) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [bedRows] = await connection.query(
      `SELECT bed_id, status FROM beds WHERE bed_id = ? FOR UPDATE`,
      [bedId],
    );
    if (bedRows.length === 0) {
      throw new AppError('Bed not found', 404);
    }

    const [activeRows] = await connection.query(
      `SELECT allocation_id
       FROM bed_allocations
       WHERE bed_id = ? AND status = 'active'
       LIMIT 1`,
      [bedId],
    );

    if (activeRows.length > 0) {
      throw new AppError(
        'Cannot change bed status directly while an active allocation exists',
        409,
      );
    }

    await connection.query(
      `UPDATE beds SET status = ? WHERE bed_id = ?`,
      [status, bedId],
    );

    await connection.commit();
    return findById(bedId);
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
  getHistory,
  create,
  allocate,
  release,
  updateStatus,
};
