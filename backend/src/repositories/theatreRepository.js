const crypto = require('crypto');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatTheatre(row) {
  if (!row) return null;
  return {
    theatreId: row.theatre_id,
    theatreCode: row.theatre_code,
    theatreName: row.theatre_name,
    theatreType: row.theatre_type,
    status: row.status,
  };
}

async function list({ page = 1, limit = 10, search, theatreType, status }) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(theatre_name LIKE ? OR theatre_code LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }
  if (theatreType) {
    conditions.push('theatre_type = ?');
    params.push(theatreType);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM operation_theatres ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT theatre_id, theatre_code, theatre_name, theatre_type, status
     FROM operation_theatres
     ${whereClause}
     ORDER BY theatre_id ASC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    theatres: rows.map(formatTheatre),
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
       SUM(CASE WHEN status = 'in_surgery' THEN 1 ELSE 0 END) AS inSurgery,
       SUM(CASE WHEN status = 'cleaning' THEN 1 ELSE 0 END) AS cleaning,
       SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
     FROM operation_theatres`,
  );
  const [[schedRow]] = await pool.query(
    `SELECT COUNT(*) AS scheduledBookings
     FROM surgeries
     WHERE status = 'scheduled'`,
  );
  return {
    total: Number(row.total) || 0,
    available: Number(row.available) || 0,
    inSurgery: Number(row.inSurgery) || 0,
    cleaning: Number(row.cleaning) || 0,
    maintenance: Number(row.maintenance) || 0,
    scheduledBookings: Number(schedRow.scheduledBookings) || 0,
  };
}

async function findById(theatreId) {
  const [rows] = await pool.query(
    `SELECT theatre_id, theatre_code, theatre_name, theatre_type, status
     FROM operation_theatres
     WHERE theatre_id = ?
     LIMIT 1`,
    [theatreId],
  );
  return formatTheatre(rows[0]);
}

async function getSchedule(theatreId) {
  const [rows] = await pool.query(
    `SELECT surgery_id, surgery_code, patient_id, doctor_id, surgery_type, start_time, end_time, status
     FROM surgeries
     WHERE theatre_id = ? AND status <> 'cancelled'
     ORDER BY start_time ASC`,
    [theatreId],
  );
  return rows.map((r) => ({
    surgeryId: r.surgery_id,
    surgeryCode: r.surgery_code,
    patientId: r.patient_id,
    doctorId: r.doctor_id,
    surgeryType: r.surgery_type,
    startTime: r.start_time,
    endTime: r.end_time,
    status: r.status,
  }));
}

async function create({ theatreName, theatreType = null }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const tempCode = `TMP-${crypto.randomBytes(6).toString('hex')}`;
    const [result] = await connection.query(
      `INSERT INTO operation_theatres (theatre_code, theatre_name, theatre_type, status)
       VALUES (?, ?, ?, 'available')`,
      [tempCode, theatreName, theatreType],
    );

    const theatreId = result.insertId;
    const theatreCode = `OT-${String(theatreId).padStart(4, '0')}`;

    await connection.query(
      `UPDATE operation_theatres SET theatre_code = ? WHERE theatre_id = ?`,
      [theatreCode, theatreId],
    );

    await connection.commit();
    return {
      theatreId,
      theatreCode,
      theatreName,
      theatreType,
      status: 'available',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function update(theatreId, updates) {
  const fieldMap = {
    theatreName: 'theatre_name',
    theatreType: 'theatre_type',
  };
  const setClauses = [];
  const params = [];

  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.prototype.hasOwnProperty.call(updates, key) && updates[key] !== undefined) {
      setClauses.push(`${column} = ?`);
      params.push(updates[key]);
    }
  }
  if (setClauses.length === 0) return findById(theatreId);

  params.push(theatreId);
  await pool.query(
    `UPDATE operation_theatres SET ${setClauses.join(', ')} WHERE theatre_id = ?`,
    params,
  );
  return findById(theatreId);
}

async function updateStatus(theatreId, status) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT theatre_id, status FROM operation_theatres WHERE theatre_id = ? FOR UPDATE`,
      [theatreId],
    );
    if (rows.length === 0) {
      throw new AppError('Operation theatre not found', 404);
    }

    if (status === 'available' || status === 'maintenance') {
      const [active] = await connection.query(
        `SELECT surgery_id FROM surgeries WHERE theatre_id = ? AND status = 'in_progress' LIMIT 1`,
        [theatreId],
      );
      if (active.length > 0) {
        throw new AppError(
          `Cannot set theatre to ${status} while an active surgery is in progress`,
          409,
        );
      }
    }

    await connection.query(
      `UPDATE operation_theatres SET status = ? WHERE theatre_id = ?`,
      [status, theatreId],
    );

    await connection.commit();
    return findById(theatreId);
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
  getSchedule,
  create,
  update,
  updateStatus,
};
