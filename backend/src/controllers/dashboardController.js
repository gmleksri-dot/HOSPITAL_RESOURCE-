const dashboardService = require('../services/dashboardService');
const { sendSuccess } = require('../utils/apiResponse');

async function getDashboard(_req, res) {
  const data = await dashboardService.getDashboard();
  return sendSuccess(res, 'Dashboard data retrieved', data, 200);
}

module.exports = {
  getDashboard,
};
