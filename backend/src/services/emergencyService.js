const AppError = require('../utils/AppError');
const emergencyRepository = require('../repositories/emergencyRepository');

async function listVisits(query) {
  return emergencyRepository.list({
    priority: query.priority ? Number(query.priority) : null,
    status: query.status ? String(query.status).trim() : '',
  });
}

async function getQueue() {
  return emergencyRepository.getQueue();
}

async function getStats() {
  return emergencyRepository.getStats();
}

async function getVisitById(visitId) {
  const visit = await emergencyRepository.findById(visitId);
  if (!visit) {
    throw new AppError('Emergency visit not found', 404);
  }
  return visit;
}

async function createVisit(payload) {
  return emergencyRepository.create(payload);
}

async function updateVisitStatus(visitId, status) {
  return emergencyRepository.updateStatus(visitId, status);
}

async function assignVisitDoctor(visitId, doctorId) {
  return emergencyRepository.assignDoctor(visitId, doctorId);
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
