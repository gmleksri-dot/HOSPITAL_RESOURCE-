/**
 * Local demo user seeding script (Phase 03).
 *
 * Reads optional passwords from environment variables:
 *   DEMO_ADMIN_PASSWORD, DEMO_DOCTOR_PASSWORD,
 *   DEMO_NURSE_PASSWORD, DEMO_OT_PASSWORD
 *
 * If an environment variable is not provided, a temporary random password is
 * generated locally with crypto.randomBytes. Raw passwords are NOT printed to
 * shared logs — set the env vars in your local shell or .env to use known ones.
 *
 * Run: node scripts/createDemoUsers.js
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');
const { BCRYPT_ROUNDS } = require('../src/services/authService');

const DEMO_USERS = [
  {
    username: 'Demo Admin',
    email: 'admin@mediresource.demo',
    role: 'admin',
    envKey: 'DEMO_ADMIN_PASSWORD',
  },
  {
    username: 'Demo Doctor',
    email: 'doctor@mediresource.demo',
    role: 'doctor',
    envKey: 'DEMO_DOCTOR_PASSWORD',
  },
  {
    username: 'Demo Nurse',
    email: 'nurse@mediresource.demo',
    role: 'nurse',
    envKey: 'DEMO_NURSE_PASSWORD',
  },
  {
    username: 'Demo OT Coordinator',
    email: 'ot@mediresource.demo',
    role: 'ot_coordinator',
    envKey: 'DEMO_OT_PASSWORD',
  },
];

async function createDemoUsers() {
  try {
    for (const user of DEMO_USERS) {
      const fromEnv = process.env[user.envKey];
      const password =
        fromEnv && fromEnv.length >= 8
          ? fromEnv
          : crypto.randomBytes(12).toString('base64url');
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

      await pool.query(
        `INSERT INTO users (username, email, password_hash, role, is_active)
         VALUES (?, ?, ?, ?, TRUE)
         ON DUPLICATE KEY UPDATE
           username = VALUES(username),
           role = VALUES(role),
           is_active = TRUE`,
        [user.username, user.email, passwordHash, user.role],
      );

      console.log(
        `[SEED] Ready: ${user.email} (${user.role}) — password source: ${fromEnv ? 'env' : 'generated-random'}`,
      );
    }
  } finally {
    await pool.end();
  }
}

createDemoUsers().catch((err) => {
  console.error(`[SEED ERROR] ${err.code || err.message}`);
  process.exit(1);
});
