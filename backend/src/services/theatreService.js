const AppError = require('../utils/AppError');
const theatreRepository = require('../repositories/theatreRepository');

async function listTheatres(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return theatreRepository.list({
    page,
    limit,
    search: query.search ? String(query.search).trim() : '',
    theatreType: query.type ? String(query.type).trim() : '',
    status: query.status ? String(query.status).trim() : '',
  });
}

async function getTheatreStats() {
  return theatreRepository.getStats();
}

async function getTheatreById(theatreId) {
  const theatre = await theatreRepository.findById(theatreId);
  if (!theatre) throw new AppError('Operation theatre not found', 404);
  return theatre;
}

async function getTheatreSchedule(theatreId) {
  const theatre = await theatreRepository.findById(theatreId);
  if (!theatre) throw new AppError('Operation theatre not found', 404);
  return theatreRepository.getSchedule(theatreId);
}

async function createTheatre(payload) {
  return theatreRepository.create(payload);
}

async function updateTheatre(theatreId, payload) {
  const existing = await theatreRepository.findById(theatreId);
  if (!existing) throw new AppError('Operation theatre not found', 404);
  return theatreRepository.update(theatreId, payload);
}

async function updateTheatreStatus(theatreId, status) {
  return theatreRepository.updateStatus(theatreId, status);
}

module.exports = {
  listTheatres,
  getTheatreStats,
  getTheatreById,
  getTheatreSchedule,
  createTheatre,
  updateTheatre,
  updateTheatreStatus,
};
