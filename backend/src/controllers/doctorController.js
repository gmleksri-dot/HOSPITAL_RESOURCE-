const doctorService = require('../services/doctorService');
const { sendSuccess } = require('../utils/apiResponse');

async function listDoctors(req, res) {
  const result = await doctorService.listDoctors(req.query);
  return sendSuccess(res, 'Doctors retrieved successfully', result, 200);
}

async function getDoctorById(req, res) {
  const doctor = await doctorService.getDoctorById(req.params.id);
  return sendSuccess(res, 'Doctor retrieved successfully', doctor, 200);
}

async function createDoctor(req, res) {
  const doctor = await doctorService.createDoctor(req.body);
  return sendSuccess(res, 'Doctor created successfully', doctor, 201);
}

async function updateDoctor(req, res) {
  const doctor = await doctorService.updateDoctor(req.params.id, req.body);
  return sendSuccess(res, 'Doctor updated successfully', doctor, 200);
}

async function listDoctorShifts(req, res) {
  const shifts = await doctorService.listDoctorShifts(req.params.id);
  return sendSuccess(res, 'Doctor shifts retrieved successfully', { shifts }, 200);
}

async function createDoctorShift(req, res) {
  const shift = await doctorService.createDoctorShift(req.params.id, req.body);
  return sendSuccess(res, 'Doctor shift created successfully', shift, 201);
}

module.exports = {
  listDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  listDoctorShifts,
  createDoctorShift,
};
