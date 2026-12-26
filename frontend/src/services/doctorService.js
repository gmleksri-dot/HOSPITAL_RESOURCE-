import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { doctorRepository } from '../data/doctorData.js';

export const doctorService = {
  async list(params = {}) {
    if (DEMO_MODE) return { doctors: doctorRepository.getAll() };
    const response = await apiClient.get('/doctors', { params });
    return unwrapResponse(response);
  },

  async create(payload) {
    if (DEMO_MODE) return doctorRepository.create(payload);
    const response = await apiClient.post('/doctors', {
      fullName: payload.fullName || payload.name,
      specialization: payload.specialization || null,
      department: payload.department || null,
      availability: payload.availability || 'available',
    });
    return unwrapResponse(response);
  },

  async update(id, payload) {
    if (DEMO_MODE) return doctorRepository.update(id, payload);
    const response = await apiClient.patch(`/doctors/${id}`, payload);
    return unwrapResponse(response);
  },

  async listShifts(id) {
    if (DEMO_MODE) return [];
    const response = await apiClient.get(`/doctors/${id}/shifts`);
    return unwrapResponse(response).shifts;
  },

  async createShift(id, payload) {
    const response = await apiClient.post(`/doctors/${id}/shifts`, payload);
    return unwrapResponse(response);
  },
};
