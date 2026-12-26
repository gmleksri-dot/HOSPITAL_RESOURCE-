const patientService = require('../services/patientService');
const { sendSuccess } = require('../utils/apiResponse');

async function listPatients(req, res) {
  const result = await patientService.listPatients(req.query);
  return sendSuccess(res, 'Patients retrieved successfully', result, 200);
}

async function getPatientStats(_req, res) {
  const stats = await patientService.getPatientStats();
  return sendSuccess(res, 'Patient statistics retrieved successfully', stats, 200);
}

async function getPatientById(req, res) {
  const patient = await patientService.getPatientById(req.params.id);
  return sendSuccess(res, 'Patient retrieved successfully', patient, 200);
}

async function createPatient(req, res) {
  const patient = await patientService.createPatient(req.body);
  return sendSuccess(res, 'Patient registered successfully', patient, 201);
}

async function updatePatient(req, res) {
  const patient = await patientService.updatePatient(req.params.id, req.body);
  return sendSuccess(res, 'Patient updated successfully', patient, 200);
}

module.exports = {
  listPatients,
  getPatientStats,
  getPatientById,
  createPatient,
  updatePatient,
};
