const bedService = require('../services/bedService');
const { sendSuccess } = require('../utils/apiResponse');

async function listBeds(req, res) {
  const result = await bedService.listBeds(req.query);
  return sendSuccess(res, 'Beds retrieved successfully', result, 200);
}

async function getBedStats(_req, res) {
  const stats = await bedService.getBedStats();
  return sendSuccess(res, 'Bed statistics retrieved successfully', stats, 200);
}

async function getBedById(req, res) {
  const bed = await bedService.getBedById(req.params.id);
  return sendSuccess(res, 'Bed retrieved successfully', bed, 200);
}

async function getBedHistory(req, res) {
  const history = await bedService.getBedHistory(req.params.id);
  return sendSuccess(res, 'Bed allocation history retrieved', { history }, 200);
}

async function createBed(req, res) {
  const bed = await bedService.createBed(req.body);
  return sendSuccess(res, 'Bed created successfully', bed, 201);
}

async function allocateBed(req, res) {
  const allocation = await bedService.allocateBed(req.params.id, req.body);
  return sendSuccess(res, 'Bed allocated successfully', allocation, 201);
}

async function releaseBed(req, res) {
  const result = await bedService.releaseBed(req.params.id);
  return sendSuccess(res, 'Bed released successfully', result, 200);
}

async function updateBedStatus(req, res) {
  const bed = await bedService.updateBedStatus(req.params.id, req.body.status);
  return sendSuccess(res, 'Bed status updated successfully', bed, 200);
}

module.exports = {
  listBeds,
  getBedStats,
  getBedById,
  getBedHistory,
  createBed,
  allocateBed,
  releaseBed,
  updateBedStatus,
};
