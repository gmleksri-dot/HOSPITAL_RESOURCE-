const crypto = require('crypto');
const { pool } = require('../config/db');

function formatPatient(row) {
  if (!row) return null;
  return {
    patientId: row.patient_id,
    patientCode: row.patient_code,
    fullName: row.full_name,
    age: row.age,
    gender: row.gender,
    phone: row.phone,
    department: row.department,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilters({ search, department, status }) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(full_name LIKE ? OR patient_code LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }
  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

async function list({ page = 1, limit = 10, search, department, status }) {
  const offset = (page - 1) * limit;
  const { whereClause, params } = buildFilters({ search, department, status });

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM patients ${whereClause}`,
    params,
  );
  const total = Number(countRow.total) || 0;

  const [rows] = await pool.query(
    `SELECT patient_id, patient_code, full_name, age, gender, phone, department, status, created_at, updated_at
     FROM patients
     ${whereClause}
     ORDER BY patient_id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    patients: rows.map(formatPatient),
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
       SUM(CASE WHEN status = 'registered' THEN 1 ELSE 0 END) AS registered,
       SUM(CASE WHEN status = 'admitted' THEN 1 ELSE 0 END) AS admitted,
       SUM(CASE WHEN status = 'under_observation' THEN 1 ELSE 0 END) AS underObservation,
       SUM(CASE WHEN status = 'discharged' THEN 1 ELSE 0 END) AS discharged
     FROM patients`,
  );
  return {
    total: Number(row.total) || 0,
    registered: Number(row.registered) || 0,
    admitted: Number(row.admitted) || 0,
    underObservation: Number(row.underObservation) || 0,
    discharged: Number(row.discharged) || 0,
  };
}

async function findById(patientId) {
  const [rows] = await pool.query(
    `SELECT patient_id, patient_code, full_name, age, gender, phone, department, status, created_at, updated_at
     FROM patients
     WHERE patient_id = ?
     LIMIT 1`,
    [patientId],
  );
  return formatPatient(rows[0]);
}

async function create({ fullName, age = null, gender = null, phone = null, department = null }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Insert with a unique temporary code, then derive PAT-XXXX from insertId
    // inside the same transaction to stay safe under concurrent requests.
    const tempCode = `TMP-${crypto.randomBytes(6).toString('hex')}`;
    const [result] = await connection.query(
      `INSERT INTO patients (patient_code, full_name, age, gender, phone, department, status)
       VALUES (?, ?, ?, ?, ?, ?, 'registered')`,
      [tempCode, fullName, age, gender, phone, department],
    );

    const patientId = result.insertId;
    const patientCode = `PAT-${String(patientId).padStart(4, '0')}`;

    await connection.query(
      `UPDATE patients SET patient_code = ? WHERE patient_id = ?`,
      [patientCode, patientId],
    );

    await connection.commit();
    return {
      patientId,
      patientCode,
      fullName,
      status: 'registered',
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function update(patientId, updates) {
  const fieldMap = {
    fullName: 'full_name',
    age: 'age',
    gender: 'gender',
    phone: 'phone',
    department: 'department',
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

  if (setClauses.length === 0) {
    return findById(patientId);
  }

  params.push(patientId);
  await pool.query(
    `UPDATE patients SET ${setClauses.join(', ')} WHERE patient_id = ?`,
    params,
  );
  return findById(patientId);
}

module.exports = {
  list,
  getStats,
  findById,
  create,
  update,
};
