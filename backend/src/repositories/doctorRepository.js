const crypto = require('crypto');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatDoctor(row) {
  if (!row) return null;
  return {
    doctorId: row.doctor_id,
    doctorCode: row.doctor_code,
    fullName: row.full_name,
    specialization: row.specialization,
    department: row.department,
    availability: row.availability,
    createdAt: row.created_at,
  };
}

function formatShift(row) {
  if (!row) return null;
  return {
    shiftId: row.shift_id,
    doctorId: row.doctor_id,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
  };
}

async function list({ page = 1, limit = 10, search, specialization, department, availability }) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(full_name LIKE ? OR doctor_code LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }
  if (specialization) {
    conditions.push('specialization = ?');
    params.push(specialization);
  }
  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }
  if (availability) {
    conditions.push('availability = ?');
    params.push(availability);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM doctors ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT doctor_id, doctor_code, full_name, specialization, department, availability, created_at
     FROM doctors
     ${whereClause}
     ORDER BY doctor_id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    doctors: rows.map(formatDoctor),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function findById(doctorId) {
  const [rows] = await pool.query(
    `SELECT doctor_id, doctor_code, full_name, specialization, department, availability, created_at
     FROM doctors
     WHERE doctor_id = ?
     LIMIT 1`,
    [doctorId],
  );
  return formatDoctor(rows[0]);
}

async function create({ fullName, specialization = null, department = null, availability = 'available' }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const tempCode = `TMP-${crypto.randomBytes(6).toString('hex')}`;
    const [result] = await connection.query(
      `INSERT INTO doctors (doctor_code, full_name, specialization, department, availability)
       VALUES (?, ?, ?, ?, ?)`,
      [tempCode, fullName, specialization, department, availability],
    );

    const doctorId = result.insertId;
    const doctorCode = `DOC-${String(doctorId).padStart(4, '0')}`;

    await connection.query(
      `UPDATE doctors SET doctor_code = ? WHERE doctor_id = ?`,
      [doctorCode, doctorId],
    );

    await connection.commit();
    return {
      doctorId,
      doctorCode,
      fullName,
      specialization,
      department,
      availability,
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function update(doctorId, updates) {
  const fieldMap = {
    fullName: 'full_name',
    specialization: 'specialization',
    department: 'department',
    availability: 'availability',
  };

  const setClauses = [];
  const params = [];

  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.prototype.hasOwnProperty.call(updates, key) && updates[key] !== undefined) {
      setClauses.push(`${column} = ?`);
      params.push(updates[key]);
    }
  }

  if (setClauses.length === 0) {
    return findById(doctorId);
  }

  params.push(doctorId);
  await pool.query(
    `UPDATE doctors SET ${setClauses.join(', ')} WHERE doctor_id = ?`,
    params,
  );
  return findById(doctorId);
}

async function listShifts(doctorId) {
  const [rows] = await pool.query(
    `SELECT shift_id, doctor_id, start_time, end_time, status
     FROM doctor_shifts
     WHERE doctor_id = ?
     ORDER BY start_time ASC`,
    [doctorId],
  );
  return rows.map(formatShift);
}

async function createShift(doctorId, { startTime, endTime }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Lock the doctor row to serialize shift overlap checks under concurrency
    const [doctorRows] = await connection.query(
      `SELECT doctor_id FROM doctors WHERE doctor_id = ? FOR UPDATE`,
      [doctorId],
    );
    if (doctorRows.length === 0) {
      throw new AppError('Doctor not found', 404);
    }

    const [overlaps] = await connection.query(
      `SELECT shift_id, start_time, end_time
       FROM doctor_shifts
       WHERE doctor_id = ?
         AND status <> 'cancelled'
         AND start_time < ?
         AND end_time > ?
       LIMIT 1`,
      [doctorId, endTime, startTime],
    );

    if (overlaps.length > 0) {
      throw new AppError('Doctor already has an overlapping active shift', 409);
    }

    const [result] = await connection.query(
      `INSERT INTO doctor_shifts (doctor_id, start_time, end_time, status)
       VALUES (?, ?, ?, 'scheduled')`,
      [doctorId, startTime, endTime],
    );

    await connection.commit();
    return {
      shiftId: result.insertId,
      doctorId,
      startTime,
      endTime,
      status: 'scheduled',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  list,
  findById,
  create,
  update,
  listShifts,
  createShift,
};
