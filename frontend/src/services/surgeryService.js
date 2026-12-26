import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { surgeryRepository } from '../data/surgeryData.js';

export const surgeryService = {
  async list(params = {}) {
    if (DEMO_MODE) return { surgeries: surgeryRepository.getAll() };
    const response = await apiClient.get('/surgeries', { params });
    return unwrapResponse(response);
  },

  async upcoming() {
    if (DEMO_MODE) return surgeryRepository.getAll();
    const response = await apiClient.get('/surgeries/upcoming');
    return unwrapResponse(response).surgeries;
  },

  async create(payload) {
    if (DEMO_MODE) return surgeryRepository.save(payload, null);
    const response = await apiClient.post('/surgeries', payload);
    return unwrapResponse(response);
  },

  async update(id, payload) {
    if (DEMO_MODE) return surgeryRepository.save(payload, id);
    const response = await apiClient.patch(`/surgeries/${id}`, payload);
    return unwrapResponse(response);
  },

  async cancel(id) {
    if (DEMO_MODE) return surgeryRepository.cancel(id);
    const response = await apiClient.post(`/surgeries/${id}/cancel`);
    return unwrapResponse(response);
  },
};
