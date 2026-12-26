const { verifyDatabaseConnection } = require('../config/db');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getHealth(_req, res) {
  return sendSuccess(res, 'MediResource API is running', {
    service: 'mediresource-backend',
    status: 'ok',
  });
}

async function getDatabaseHealth(_req, res) {
  try {
    await verifyDatabaseConnection();
    return sendSuccess(res, 'Database connection successful', {
      database: 'connected',
    });
  } catch (err) {
    console.error(`[DB HEALTH ERROR] ${err.code || err.message}`);
    return sendError(res, 'Database connection unavailable', 503);
  }
}

module.exports = {
  getHealth,
  getDatabaseHealth,
};
