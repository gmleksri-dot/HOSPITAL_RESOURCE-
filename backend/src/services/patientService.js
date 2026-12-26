const AppError = require('../utils/AppError');
const patientRepository = require('../repositories/patientRepository');

async function listPatients(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));

  return patientRepository.list({
    page,
    limit,
    search: query.search ? String(query.search).trim() : '',
    department: query.department ? String(query.department).trim() : '',
    status: query.status ? String(query.status).trim() : '',
  });
}

async function getPatientStats() {
  return patientRepository.getStats();
}

async function getPatientById(patientId) {
  const patient = await patientRepository.findById(patientId);
  if (!patient) {
    throw new AppError('Patient not found', 404);
  }
  return patient;
}

async function createPatient(payload) {
  return patientRepository.create(payload);
}

async function updatePatient(patientId, payload) {
  const existing = await patientRepository.findById(patientId);
  if (!existing) {
    throw new AppError('Patient not found', 404);
  }
  return patientRepository.update(patientId, payload);
}

module.exports = {
  listPatients,
  getPatientStats,
  getPatientById,
  createPatient,
  updatePatient,
};
