import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { bedRepository } from '../data/bedData.js';

export const bedService = {
  async list(params = {}) {
    if (DEMO_MODE) return { beds: bedRepository.getAll() };
    const response = await apiClient.get('/beds', { params });
    return unwrapResponse(response);
  },

  async stats() {
    if (DEMO_MODE) return bedRepository.getStats();
    const response = await apiClient.get('/beds/stats');
    return unwrapResponse(response);
  },

  async allocate(bedId, payload) {
    if (DEMO_MODE) return bedRepository.allocate(bedId, payload.patient, payload.status);
    const response = await apiClient.post(`/beds/${bedId}/allocate`, {
      patientId: payload.patientId,
      visitId: payload.visitId || null,
    });
    return unwrapResponse(response);
  },

  async release(bedId) {
    if (DEMO_MODE) return bedRepository.release(bedId);
    const response = await apiClient.post(`/beds/${bedId}/release`);
    return unwrapResponse(response);
  },

  async updateStatus(bedId, status) {
    const response = await apiClient.patch(`/beds/${bedId}/status`, { status });
    return unwrapResponse(response);
  },
};
