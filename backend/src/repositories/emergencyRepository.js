const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

function formatVisit(row) {
  if (!row) return null;
  let waitingMinutes = null;
  if (row.arrival_time && row.treatment_start_time) {
    const diff =
      new Date(row.treatment_start_time).getTime() -
      new Date(row.arrival_time).getTime();
    waitingMinutes = Math.max(0, Math.round(diff / 60000));
  }
  return {
    visitId: row.visit_id,
    patientId: row.patient_id,
    patientCode: row.patient_code,
    patientName: row.full_name,
    priority: row.priority,
    complaint: row.complaint,
    arrivalTime: row.arrival_time,
    treatmentStartTime: row.treatment_start_time,
    waitingMinutes,
    doctorId: row.doctor_id,
    doctorName: row.doctor_name || null,
    status: row.status,
  };
}

async function list({ priority, status }) {
  const conditions = [];
  const params = [];

  if (priority) {
    conditions.push('ev.priority = ?');
    params.push(priority);
  }
  if (status) {
    conditions.push('ev.status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT
       ev.visit_id, ev.patient_id, p.patient_code, p.full_name,
       ev.priority, ev.complaint, ev.arrival_time, ev.treatment_start_time,
       ev.doctor_id, d.full_name AS doctor_name, ev.status
     FROM emergency_visits ev
     JOIN patients p ON p.patient_id = ev.patient_id
     LEFT JOIN doctors d ON d.doctor_id = ev.doctor_id
     ${whereClause}
     ORDER BY ev.priority ASC, ev.arrival_time ASC, ev.visit_id ASC`,
    params,
  );
  return rows.map(formatVisit);
}

async function getQueue() {
  const [rows] = await pool.query(
    `SELECT
       ev.visit_id,
       ev.patient_id,
       p.patient_code,
       p.full_name,
       ev.priority,
       ev.complaint,
       ev.arrival_time,
       ev.treatment_start_time,
       ev.doctor_id,
       ev.status,
       d.full_name AS doctor_name
     FROM emergency_visits ev
     JOIN patients p ON p.patient_id = ev.patient_id
     LEFT JOIN doctors d ON d.doctor_id = ev.doctor_id
     WHERE ev.status = 'waiting'
     ORDER BY ev.priority ASC,
              ev.arrival_time ASC,
              ev.visit_id ASC`,
  );
  return rows.map(formatVisit);
}

async function getStats() {
  const [[row]] = await pool.query(
    `SELECT
       SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) AS waitingCount,
       SUM(CASE WHEN status = 'waiting' AND priority = 1 THEN 1 ELSE 0 END) AS criticalWaitingCount,
       SUM(CASE WHEN status = 'in_treatment' THEN 1 ELSE 0 END) AS inTreatmentCount,
       AVG(
         CASE
           WHEN treatment_start_time IS NOT NULL
           THEN GREATEST(0, TIMESTAMPDIFF(MINUTE, arrival_time, treatment_start_time))
           ELSE NULL
         END
       ) AS avgWaitingMinutes
     FROM emergency_visits`,
  );
  return {
    waitingCount: Number(row.waitingCount) || 0,
    criticalWaitingCount: Number(row.criticalWaitingCount) || 0,
    inTreatmentCount: Number(row.inTreatmentCount) || 0,
    avgWaitingMinutes:
      row.avgWaitingMinutes !== null && row.avgWaitingMinutes !== undefined
        ? Math.round(Number(row.avgWaitingMinutes))
        : 0,
  };
}

async function findById(visitId) {
  const [rows] = await pool.query(
    `SELECT
       ev.visit_id, ev.patient_id, p.patient_code, p.full_name,
       ev.priority, ev.complaint, ev.arrival_time, ev.treatment_start_time,
       ev.doctor_id, d.full_name AS doctor_name, ev.status
     FROM emergency_visits ev
     JOIN patients p ON p.patient_id = ev.patient_id
     LEFT JOIN doctors d ON d.doctor_id = ev.doctor_id
     WHERE ev.visit_id = ?
     LIMIT 1`,
    [visitId],
  );
  return formatVisit(rows[0]);
}

async function create({ patientId, priority, complaint = null, arrivalTime }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [patientRows] = await connection.query(
      `SELECT patient_id FROM patients WHERE patient_id = ? LIMIT 1`,
      [patientId],
    );
    if (patientRows.length === 0) {
      throw new AppError('Patient not found', 404);
    }

    const [result] = await connection.query(
      `INSERT INTO emergency_visits (patient_id, priority, complaint, arrival_time, status)
       VALUES (?, ?, ?, ?, 'waiting')`,
      [patientId, priority, complaint, arrivalTime],
    );

    await connection.commit();
    return findById(result.insertId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function updateStatus(visitId, status) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT visit_id, treatment_start_time FROM emergency_visits WHERE visit_id = ? FOR UPDATE`,
      [visitId],
    );
    if (rows.length === 0) {
      throw new AppError('Emergency visit not found', 404);
    }

    const shouldSetStart = status === 'in_treatment' && !rows[0].treatment_start_time;
    if (shouldSetStart) {
      await connection.query(
        `UPDATE emergency_visits
         SET status = ?, treatment_start_time = NOW()
         WHERE visit_id = ?`,
        [status, visitId],
      );
    } else {
      await connection.query(
        `UPDATE emergency_visits SET status = ? WHERE visit_id = ?`,
        [status, visitId],
      );
    }

    await connection.commit();
    return findById(visitId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function assignDoctor(visitId, doctorId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [visitRows] = await connection.query(
      `SELECT visit_id FROM emergency_visits WHERE visit_id = ? FOR UPDATE`,
      [visitId],
    );
    if (visitRows.length === 0) {
      throw new AppError('Emergency visit not found', 404);
    }

    const [doctorRows] = await connection.query(
      `SELECT doctor_id FROM doctors WHERE doctor_id = ? LIMIT 1`,
      [doctorId],
    );
    if (doctorRows.length === 0) {
      throw new AppError('Doctor not found', 404);
    }

    await connection.query(
      `UPDATE emergency_visits SET doctor_id = ? WHERE visit_id = ?`,
      [doctorId, visitId],
    );

    await connection.commit();
    return findById(visitId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  list,
  getQueue,
  getStats,
  findById,
  create,
  updateStatus,
  assignDoctor,
};
