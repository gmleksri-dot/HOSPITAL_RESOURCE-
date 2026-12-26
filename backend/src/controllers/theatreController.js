const theatreService = require('../services/theatreService');
const { sendSuccess } = require('../utils/apiResponse');

async function listTheatres(req, res) {
  const result = await theatreService.listTheatres(req.query);
  return sendSuccess(res, 'Operation theatres retrieved', result, 200);
}

async function getTheatreStats(_req, res) {
  const stats = await theatreService.getTheatreStats();
  return sendSuccess(res, 'Operation theatre statistics retrieved', stats, 200);
}

async function getTheatreById(req, res) {
  const theatre = await theatreService.getTheatreById(req.params.id);
  return sendSuccess(res, 'Operation theatre retrieved', theatre, 200);
}

async function getTheatreSchedule(req, res) {
  const schedule = await theatreService.getTheatreSchedule(req.params.id);
  return sendSuccess(res, 'Operation theatre schedule retrieved', { schedule }, 200);
}

async function createTheatre(req, res) {
  const theatre = await theatreService.createTheatre(req.body);
  return sendSuccess(res, 'Operation theatre created', theatre, 201);
}

async function updateTheatre(req, res) {
  const theatre = await theatreService.updateTheatre(req.params.id, req.body);
  return sendSuccess(res, 'Operation theatre updated', theatre, 200);
}

async function updateTheatreStatus(req, res) {
  const theatre = await theatreService.updateTheatreStatus(
    req.params.id,
    req.body.status,
  );
  return sendSuccess(res, 'Operation theatre status updated', theatre, 200);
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
