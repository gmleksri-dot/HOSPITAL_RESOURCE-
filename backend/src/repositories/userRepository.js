const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.query(
    `SELECT user_id, username, email, password_hash, role, is_active
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email],
  );
  return rows[0] || null;
}

async function findById(userId) {
  const [rows] = await pool.query(
    `SELECT user_id, username, email, role, is_active, created_at
     FROM users
     WHERE user_id = ?
     LIMIT 1`,
    [userId],
  );
  return rows[0] || null;
}

async function createUser({ username, email, passwordHash, role }) {
  const [result] = await pool.query(
    `INSERT INTO users (username, email, password_hash, role, is_active)
     VALUES (?, ?, ?, ?, TRUE)`,
    [username, email, passwordHash, role],
  );
  return findById(result.insertId);
}

module.exports = {
  findByEmail,
  findById,
  createUser,
};
