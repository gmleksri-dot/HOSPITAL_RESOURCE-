const reportService = require('../services/reportService');
const { sendSuccess } = require('../utils/apiResponse');

async function getBedUtilization(req, res) {
  const data = await reportService.getBedUtilization(req.query);
  return sendSuccess(res, 'Bed utilization report retrieved', data, 200);
}

async function getEmergencyFlow(req, res) {
  const data = await reportService.getEmergencyFlow(req.query);
  return sendSuccess(res, 'Emergency flow report retrieved', data, 200);
}

async function getTheatreUtilization(req, res) {
  const data = await reportService.getTheatreUtilization(req.query);
  return sendSuccess(res, 'Theatre utilization report retrieved', data, 200);
}

async function getEquipmentAvailability(_req, res) {
  const data = await reportService.getEquipmentAvailability();
  return sendSuccess(res, 'Equipment availability report retrieved', data, 200);
}

module.exports = {
  getBedUtilization,
  getEmergencyFlow,
  getTheatreUtilization,
  getEquipmentAvailability,
};
