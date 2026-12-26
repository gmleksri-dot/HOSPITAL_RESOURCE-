const crypto = require('crypto');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatSurgery(row) {
  if (!row) return null;
  return {
    surgeryId: row.surgery_id,
    surgeryCode: row.surgery_code,
    patientId: row.patient_id,
    doctorId: row.doctor_id,
    theatreId: row.theatre_id,
    surgeryType: row.surgery_type,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function list({ page = 1, limit = 10, startDate, endDate, theatreId, doctorId, status, search }) {
  const conditions = [];
  const params = [];

  if (startDate) {
    conditions.push('start_time >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('end_time <= ?');
    params.push(endDate);
  }
  if (theatreId) {
    conditions.push('theatre_id = ?');
    params.push(theatreId);
  }
  if (doctorId) {
    conditions.push('doctor_id = ?');
    params.push(doctorId);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(surgery_code LIKE ? OR surgery_type LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM surgeries ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT surgery_id, surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status, created_at, updated_at
     FROM surgeries
     ${whereClause}
     ORDER BY start_time ASC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    surgeries: rows.map(formatSurgery),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getUpcoming(limit = 10) {
  const [rows] = await pool.query(
    `SELECT surgery_id, surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status, created_at, updated_at
     FROM surgeries
     WHERE status = 'scheduled' AND start_time >= NOW()
     ORDER BY start_time ASC
     LIMIT ?`,
    [limit],
  );
  return rows.map(formatSurgery);
}

async function findById(surgeryId) {
  const [rows] = await pool.query(
    `SELECT surgery_id, surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status, created_at, updated_at
     FROM surgeries
     WHERE surgery_id = ?
     LIMIT 1`,
    [surgeryId],
  );
  return formatSurgery(rows[0]);
}

async function create({ patientId, doctorId, theatreId, surgeryType, startTime, endTime }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Consistent lock order: theatre row -> doctor row
    const [theatreRows] = await connection.query(
      `SELECT theatre_id FROM operation_theatres WHERE theatre_id = ? FOR UPDATE`,
      [theatreId],
    );
    if (theatreRows.length === 0) {
      throw new AppError('Operation theatre not found', 404);
    }

    const [doctorRows] = await connection.query(
      `SELECT doctor_id FROM doctors WHERE doctor_id = ? FOR UPDATE`,
      [doctorId],
    );
    if (doctorRows.length === 0) {
      throw new AppError('Doctor not found', 404);
    }

    const [patientRows] = await connection.query(
      `SELECT patient_id FROM patients WHERE patient_id = ? LIMIT 1`,
      [patientId],
    );
    if (patientRows.length === 0) {
      throw new AppError('Patient not found', 404);
    }

    // Theatre overlap check (ignoring cancelled)
    const [theatreOverlap] = await connection.query(
      `SELECT surgery_id, surgery_code
       FROM surgeries
       WHERE theatre_id = ?
         AND status <> 'cancelled'
         AND start_time < ?
         AND end_time > ?
       LIMIT 1`,
      [theatreId, endTime, startTime],
    );
    if (theatreOverlap.length > 0) {
      throw new AppError(
        `Theatre conflict: overlaps with existing surgery ${theatreOverlap[0].surgery_code}`,
        409,
      );
    }

    // Doctor overlap check (ignoring cancelled)
    const [doctorOverlap] = await connection.query(
      `SELECT surgery_id, surgery_code
       FROM surgeries
       WHERE doctor_id = ?
         AND status <> 'cancelled'
         AND start_time < ?
         AND end_time > ?
       LIMIT 1`,
      [doctorId, endTime, startTime],
    );
    if (doctorOverlap.length > 0) {
      throw new AppError(
        `Surgeon conflict: overlaps with existing surgery ${doctorOverlap[0].surgery_code}`,
        409,
      );
    }

    const tempCode = `TMP-${crypto.randomBytes(6).toString('hex')}`;
    const [result] = await connection.query(
      `INSERT INTO surgeries (surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
      [tempCode, patientId, doctorId, theatreId, surgeryType, startTime, endTime],
    );

    const surgeryId = result.insertId;
    const surgeryCode = `SUR-${String(surgeryId).padStart(4, '0')}`;
    await connection.query(
      `UPDATE surgeries SET surgery_code = ? WHERE surgery_id = ?`,
      [surgeryCode, surgeryId],
    );

    await connection.commit();
    return {
      surgeryId,
      surgeryCode,
      patientId,
      doctorId,
      theatreId,
      surgeryType,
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

async function update(surgeryId, payload) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [currentRows] = await connection.query(
      `SELECT surgery_id, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status
       FROM surgeries WHERE surgery_id = ? FOR UPDATE`,
      [surgeryId],
    );
    if (currentRows.length === 0) {
      throw new AppError('Surgery not found', 404);
    }
    const current = currentRows[0];

    const nextDoctorId = payload.doctorId ?? current.doctor_id;
    const nextTheatreId = payload.theatreId ?? current.theatre_id;
    const nextStart = payload.startTime ?? current.start_time;
    const nextEnd = payload.endTime ?? current.end_time;
    const nextType = payload.surgeryType ?? current.surgery_type;

    // Lock theatres in deterministic ascending order
    const theatreIds = [...new Set([current.theatre_id, nextTheatreId])].sort((a, b) => a - b);
    for (const id of theatreIds) {
      await connection.query(
        `SELECT theatre_id FROM operation_theatres WHERE theatre_id = ? FOR UPDATE`,
        [id],
      );
    }

    // Lock doctors in deterministic ascending order
    const doctorIds = [...new Set([current.doctor_id, nextDoctorId])].sort((a, b) => a - b);
    for (const id of doctorIds) {
      await connection.query(
        `SELECT doctor_id FROM doctors WHERE doctor_id = ? FOR UPDATE`,
        [id],
      );
    }

    // Exclude current surgeryId from overlap checks
    const [theatreOverlap] = await connection.query(
      `SELECT surgery_code FROM surgeries
       WHERE theatre_id = ? AND surgery_id <> ? AND status <> 'cancelled'
         AND start_time < ? AND end_time > ? LIMIT 1`,
      [nextTheatreId, surgeryId, nextEnd, nextStart],
    );
    if (theatreOverlap.length > 0) {
      throw new AppError(
        `Theatre conflict: overlaps with existing surgery ${theatreOverlap[0].surgery_code}`,
        409,
      );
    }

    const [doctorOverlap] = await connection.query(
      `SELECT surgery_code FROM surgeries
       WHERE doctor_id = ? AND surgery_id <> ? AND status <> 'cancelled'
         AND start_time < ? AND end_time > ? LIMIT 1`,
      [nextDoctorId, surgeryId, nextEnd, nextStart],
    );
    if (doctorOverlap.length > 0) {
      throw new AppError(
        `Surgeon conflict: overlaps with existing surgery ${doctorOverlap[0].surgery_code}`,
        409,
      );
    }

    await connection.query(
      `UPDATE surgeries
       SET doctor_id = ?, theatre_id = ?, surgery_type = ?, start_time = ?, end_time = ?
       WHERE surgery_id = ?`,
      [nextDoctorId, nextTheatreId, nextType, nextStart, nextEnd, surgeryId],
    );

    await connection.commit();
    return findById(surgeryId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function updateStatus(surgeryId, status) {
  const existing = await findById(surgeryId);
  if (!existing) throw new AppError('Surgery not found', 404);
  await pool.query(
    `UPDATE surgeries SET status = ? WHERE surgery_id = ?`,
    [status, surgeryId],
  );
  return findById(surgeryId);
}

async function cancel(surgeryId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT surgery_id FROM surgeries WHERE surgery_id = ? FOR UPDATE`,
      [surgeryId],
    );
    if (rows.length === 0) {
      throw new AppError('Surgery not found', 404);
    }

    await connection.query(
      `UPDATE surgeries SET status = 'cancelled' WHERE surgery_id = ?`,
      [surgeryId],
    );

    // Release active equipment reservations within the same transaction
    await connection.query(
      `UPDATE equipment_reservations
       SET status = 'cancelled'
       WHERE surgery_id = ? AND status = 'active'`,
      [surgeryId],
    );

    await connection.commit();
    return findById(surgeryId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  list,
  getUpcoming,
  findById,
  create,
  update,
  updateStatus,
  cancel,
};
