const AppError = require('../utils/AppError');
const doctorRepository = require('../repositories/doctorRepository');

async function listDoctors(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return doctorRepository.list({
    page,
    limit,
    search: query.search ? String(query.search).trim() : '',
    specialization: query.specialization ? String(query.specialization).trim() : '',
    department: query.department ? String(query.department).trim() : '',
    availability: query.availability ? String(query.availability).trim() : '',
  });
}

async function getDoctorById(doctorId) {
  const doctor = await doctorRepository.findById(doctorId);
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }
  return doctor;
}

async function createDoctor(payload) {
  return doctorRepository.create(payload);
}

async function updateDoctor(doctorId, payload) {
  const existing = await doctorRepository.findById(doctorId);
  if (!existing) {
    throw new AppError('Doctor not found', 404);
  }
  return doctorRepository.update(doctorId, payload);
}

async function listDoctorShifts(doctorId) {
  const existing = await doctorRepository.findById(doctorId);
  if (!existing) {
    throw new AppError('Doctor not found', 404);
  }
  return doctorRepository.listShifts(doctorId);
}

async function createDoctorShift(doctorId, payload) {
  const start = new Date(payload.startTime).getTime();
  const end = new Date(payload.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    throw new AppError('endTime must be strictly after startTime', 400);
  }
  return doctorRepository.createShift(doctorId, payload);
}

module.exports = {
  listDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  listDoctorShifts,
  createDoctorShift,
};
