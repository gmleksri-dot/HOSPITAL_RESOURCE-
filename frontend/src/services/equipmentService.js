import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { equipmentRepository } from '../data/equipmentData.js';

export const equipmentService = {
  async list(params = {}) {
    if (DEMO_MODE) return { equipment: equipmentRepository.getAll() };
    const response = await apiClient.get('/equipment', { params });
    return unwrapResponse(response);
  },

  async stats() {
    if (DEMO_MODE) return equipmentRepository.getStats();
    const response = await apiClient.get('/equipment/stats');
    return unwrapResponse(response);
  },

  async create(payload) {
    if (DEMO_MODE) return equipmentRepository.save(payload, null);
    const response = await apiClient.post('/equipment', payload);
    return unwrapResponse(response);
  },

  async update(id, payload) {
    if (DEMO_MODE) return equipmentRepository.save(payload, id);
    const response = await apiClient.patch(`/equipment/${id}`, payload);
    return unwrapResponse(response);
  },

  async reserve(payload) {
    if (DEMO_MODE) return equipmentRepository.reserve(payload.equipmentId, payload);
    const response = await apiClient.post('/equipment/reservations', payload);
    return unwrapResponse(response);
  },

  async releaseReservation(reservationId) {
    const response = await apiClient.post(
      `/equipment/reservations/${reservationId}/release`,
    );
    return unwrapResponse(response);
  },
};
