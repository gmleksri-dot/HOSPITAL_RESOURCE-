const equipmentService = require('../services/equipmentService');
const { sendSuccess } = require('../utils/apiResponse');

async function listEquipment(req, res) {
  const result = await equipmentService.listEquipment(req.query);
  return sendSuccess(res, 'Equipment retrieved successfully', result, 200);
}

async function getEquipmentStats(_req, res) {
  const stats = await equipmentService.getEquipmentStats();
  return sendSuccess(res, 'Equipment statistics retrieved', stats, 200);
}

async function getEquipmentById(req, res) {
  const item = await equipmentService.getEquipmentById(req.params.id);
  return sendSuccess(res, 'Equipment retrieved successfully', item, 200);
}

async function getEquipmentReservations(req, res) {
  const reservations = await equipmentService.getEquipmentReservations(req.params.id);
  return sendSuccess(res, 'Equipment reservations retrieved', { reservations }, 200);
}

async function createEquipment(req, res) {
  const item = await equipmentService.createEquipment(req.body);
  return sendSuccess(res, 'Equipment created successfully', item, 201);
}

async function updateEquipment(req, res) {
  const item = await equipmentService.updateEquipment(req.params.id, req.body);
  return sendSuccess(res, 'Equipment updated successfully', item, 200);
}

async function reserveEquipment(req, res) {
  const reservation = await equipmentService.reserveEquipment(req.body);
  return sendSuccess(res, 'Equipment reserved successfully', reservation, 201);
}

async function releaseEquipmentReservation(req, res) {
  const result = await equipmentService.releaseEquipmentReservation(req.params.id);
  return sendSuccess(res, 'Equipment reservation released', result, 200);
}

module.exports = {
  listEquipment,
  getEquipmentStats,
  getEquipmentById,
  getEquipmentReservations,
  createEquipment,
  updateEquipment,
  reserveEquipment,
  releaseEquipmentReservation,
};
