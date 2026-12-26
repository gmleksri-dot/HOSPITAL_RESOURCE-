import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { emergencyRepository } from '../data/emergencyData.js';

export const emergencyService = {
  async list(params = {}) {
    if (DEMO_MODE) return emergencyRepository.getAll();
    const response = await apiClient.get('/emergency', { params });
    return unwrapResponse(response).visits;
  },

  async queue() {
    if (DEMO_MODE) return emergencyRepository.getAll();
    const response = await apiClient.get('/emergency/queue');
    return unwrapResponse(response).queue;
  },

  async stats() {
    if (DEMO_MODE) return emergencyRepository.getStats();
    const response = await apiClient.get('/emergency/stats');
    return unwrapResponse(response);
  },

  async create(payload) {
    if (DEMO_MODE) return emergencyRepository.create(payload);
    const response = await apiClient.post('/emergency', payload);
    return unwrapResponse(response);
  },

  async updateStatus(id, status) {
    if (DEMO_MODE) return emergencyRepository.updateStatus(id, status);
    const response = await apiClient.patch(`/emergency/${id}/status`, { status });
    return unwrapResponse(response);
  },

  async assignDoctor(id, doctorId) {
    if (DEMO_MODE) return emergencyRepository.updateDoctor(id, doctorId);
    const response = await apiClient.patch(`/emergency/${id}/doctor`, { doctorId });
    return unwrapResponse(response);
  },
};
