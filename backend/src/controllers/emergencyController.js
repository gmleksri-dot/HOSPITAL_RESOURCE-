const emergencyService = require('../services/emergencyService');
const { sendSuccess } = require('../utils/apiResponse');

async function listVisits(req, res) {
  const visits = await emergencyService.listVisits(req.query);
  return sendSuccess(res, 'Emergency visits retrieved', { visits }, 200);
}

async function getQueue(_req, res) {
  const queue = await emergencyService.getQueue();
  return sendSuccess(res, 'Emergency queue retrieved', { queue }, 200);
}

async function getStats(_req, res) {
  const stats = await emergencyService.getStats();
  return sendSuccess(res, 'Emergency statistics retrieved', stats, 200);
}

async function getVisitById(req, res) {
  const visit = await emergencyService.getVisitById(req.params.id);
  return sendSuccess(res, 'Emergency visit retrieved', visit, 200);
}

async function createVisit(req, res) {
  const visit = await emergencyService.createVisit(req.body);
  return sendSuccess(res, 'Emergency visit registered', visit, 201);
}

async function updateVisitStatus(req, res) {
  const visit = await emergencyService.updateVisitStatus(
    req.params.id,
    req.body.status,
  );
  return sendSuccess(res, 'Emergency visit status updated', visit, 200);
}

async function assignVisitDoctor(req, res) {
  const visit = await emergencyService.assignVisitDoctor(
    req.params.id,
    req.body.doctorId,
  );
  return sendSuccess(res, 'Doctor assigned to emergency visit', visit, 200);
}

module.exports = {
  listVisits,
  getQueue,
  getStats,
  getVisitById,
  createVisit,
  updateVisitStatus,
  assignVisitDoctor,
};
