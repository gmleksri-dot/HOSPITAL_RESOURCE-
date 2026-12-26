const AppError = require('../utils/AppError');
const equipmentRepository = require('../repositories/equipmentRepository');

async function listEquipment(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return equipmentRepository.list({
    page,
    limit,
    search: query.search ? String(query.search).trim() : '',
    category: query.category ? String(query.category).trim() : '',
    status: query.status ? String(query.status).trim() : '',
  });
}

async function getEquipmentStats() {
  return equipmentRepository.getStats();
}

async function getEquipmentById(equipmentId) {
  const item = await equipmentRepository.findById(equipmentId);
  if (!item) throw new AppError('Equipment not found', 404);
  return item;
}

async function getEquipmentReservations(equipmentId) {
  const item = await equipmentRepository.findById(equipmentId);
  if (!item) throw new AppError('Equipment not found', 404);
  return equipmentRepository.getReservations(equipmentId);
}

async function createEquipment(payload) {
  const { totalQuantity, availableQuantity, maintenanceQuantity = 0 } = payload;
  if (availableQuantity + maintenanceQuantity > totalQuantity) {
    throw new AppError(
      'availableQuantity + maintenanceQuantity cannot exceed totalQuantity',
      400,
    );
  }
  return equipmentRepository.create(payload);
}

async function updateEquipment(equipmentId, payload) {
  const existing = await equipmentRepository.findById(equipmentId);
  if (!existing) throw new AppError('Equipment not found', 404);

  const total = payload.totalQuantity ?? existing.totalQuantity;
  const available = payload.availableQuantity ?? existing.availableQuantity;
  const maintenance = payload.maintenanceQuantity ?? existing.maintenanceQuantity;
  if (available + maintenance > total) {
    throw new AppError(
      'availableQuantity + maintenanceQuantity cannot exceed totalQuantity',
      400,
    );
  }
  return equipmentRepository.update(equipmentId, payload);
}

async function reserveEquipment(payload) {
  return equipmentRepository.reserve(payload);
}

async function releaseEquipmentReservation(reservationId) {
  return equipmentRepository.releaseReservation(reservationId);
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
