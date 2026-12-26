const AppError = require('../utils/AppError');
const bedRepository = require('../repositories/bedRepository');

async function listBeds(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return bedRepository.list({
    page,
    limit,
    search: query.search ? String(query.search).trim() : '',
    department: query.department ? String(query.department).trim() : '',
    bedType: query.type ? String(query.type).trim() : '',
    status: query.status ? String(query.status).trim() : '',
  });
}

async function getBedStats() {
  return bedRepository.getStats();
}

async function getBedById(bedId) {
  const bed = await bedRepository.findById(bedId);
  if (!bed) throw new AppError('Bed not found', 404);
  return bed;
}

async function getBedHistory(bedId) {
  const bed = await bedRepository.findById(bedId);
  if (!bed) throw new AppError('Bed not found', 404);
  return bedRepository.getHistory(bedId);
}

async function createBed(payload) {
  return bedRepository.create(payload);
}

async function allocateBed(bedId, payload) {
  return bedRepository.allocate(bedId, payload);
}

async function releaseBed(bedId) {
  return bedRepository.release(bedId);
}

async function updateBedStatus(bedId, status) {
  return bedRepository.updateStatus(bedId, status);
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
