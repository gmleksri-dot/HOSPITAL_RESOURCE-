import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { theatreRepository } from '../data/theatreData.js';

export const theatreService = {
  async list(params = {}) {
    if (DEMO_MODE) return { theatres: theatreRepository.getAll() };
    const response = await apiClient.get('/theatres', { params });
    return unwrapResponse(response);
  },

  async stats() {
    if (DEMO_MODE) return theatreRepository.getStats();
    const response = await apiClient.get('/theatres/stats');
    return unwrapResponse(response);
  },

  async schedule(id) {
    const response = await apiClient.get(`/theatres/${id}/schedule`);
    return unwrapResponse(response).schedule;
  },

  async create(payload) {
    if (DEMO_MODE) return theatreRepository.create(payload);
    const response = await apiClient.post('/theatres', payload);
    return unwrapResponse(response);
  },

  async updateStatus(id, status) {
    if (DEMO_MODE) return theatreRepository.updateStatus(id, status);
    const response = await apiClient.patch(`/theatres/${id}/status`, { status });
    return unwrapResponse(response);
  },
};
