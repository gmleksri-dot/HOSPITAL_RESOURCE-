import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { patientRepository } from '../data/patientData.js';

export const patientService = {
  async list(params = {}) {
    if (DEMO_MODE) return { patients: patientRepository.getAll() };
    const response = await apiClient.get('/patients', { params });
    return unwrapResponse(response);
  },

  async stats() {
    if (DEMO_MODE) return patientRepository.getStats();
    const response = await apiClient.get('/patients/stats');
    return unwrapResponse(response);
  },

  async create(payload) {
    if (DEMO_MODE) return patientRepository.create(payload);
    const response = await apiClient.post('/patients', {
      fullName: payload.fullName,
      age: payload.age !== '' && payload.age !== undefined ? Number(payload.age) : null,
      gender: payload.gender || null,
      phone: payload.phone || payload.contactNumber || null,
      department: payload.department || null,
    });
    return unwrapResponse(response);
  },

  async update(id, payload) {
    if (DEMO_MODE) return patientRepository.update(id, payload);
    const response = await apiClient.patch(`/patients/${id}`, payload);
    return unwrapResponse(response);
  },
};
