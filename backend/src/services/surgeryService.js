const AppError = require('../utils/AppError');
const { isValidTimeRange } = require('../utils/schedulingUtils');
const surgeryRepository = require('../repositories/surgeryRepository');

async function listSurgeries(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return surgeryRepository.list({
    page,
    limit,
    startDate: query.startDate || null,
    endDate: query.endDate || null,
    theatreId: query.theatreId ? Number(query.theatreId) : null,
    doctorId: query.doctorId ? Number(query.doctorId) : null,
    status: query.status || '',
    search: query.search ? String(query.search).trim() : '',
  });
}

async function getUpcomingSurgeries() {
  return surgeryRepository.getUpcoming(10);
}

async function getSurgeryById(surgeryId) {
  const surgery = await surgeryRepository.findById(surgeryId);
  if (!surgery) throw new AppError('Surgery not found', 404);
  return surgery;
}

async function createSurgery(payload) {
  if (!isValidTimeRange(payload.startTime, payload.endTime)) {
    throw new AppError('endTime must be strictly after startTime', 400);
  }
  return surgeryRepository.create(payload);
}

async function updateSurgery(surgeryId, payload) {
  if (payload.startTime && payload.endTime && !isValidTimeRange(payload.startTime, payload.endTime)) {
    throw new AppError('endTime must be strictly after startTime', 400);
  }
  return surgeryRepository.update(surgeryId, payload);
}

async function updateSurgeryStatus(surgeryId, status) {
  return surgeryRepository.updateStatus(surgeryId, status);
}

async function cancelSurgery(surgeryId) {
  return surgeryRepository.cancel(surgeryId);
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
