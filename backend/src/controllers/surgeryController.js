const surgeryService = require('../services/surgeryService');
const { sendSuccess } = require('../utils/apiResponse');

async function listSurgeries(req, res) {
  const result = await surgeryService.listSurgeries(req.query);
  return sendSuccess(res, 'Surgeries retrieved successfully', result, 200);
}

async function getUpcomingSurgeries(_req, res) {
  const surgeries = await surgeryService.getUpcomingSurgeries();
  return sendSuccess(res, 'Upcoming surgeries retrieved', { surgeries }, 200);
}

async function getSurgeryById(req, res) {
  const surgery = await surgeryService.getSurgeryById(req.params.id);
  return sendSuccess(res, 'Surgery retrieved successfully', surgery, 200);
}

async function createSurgery(req, res) {
  const surgery = await surgeryService.createSurgery(req.body);
  return sendSuccess(res, 'Surgery scheduled successfully', surgery, 201);
}

async function updateSurgery(req, res) {
  const surgery = await surgeryService.updateSurgery(req.params.id, req.body);
  return sendSuccess(res, 'Surgery updated successfully', surgery, 200);
}

async function updateSurgeryStatus(req, res) {
  const surgery = await surgeryService.updateSurgeryStatus(
    req.params.id,
    req.body.status,
  );
  return sendSuccess(res, 'Surgery status updated', surgery, 200);
}

async function cancelSurgery(req, res) {
  const surgery = await surgeryService.cancelSurgery(req.params.id);
  return sendSuccess(res, 'Surgery cancelled successfully', surgery, 200);
}

module.exports = {
  listSurgeries,
  getUpcomingSurgeries,
  getSurgeryById,
  createSurgery,
  updateSurgery,
  updateSurgeryStatus,
  cancelSurgery,
};
