import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { bedRepository } from '../data/bedData.js';
import { emergencyRepository } from '../data/emergencyData.js';
import { theatreRepository } from '../data/theatreData.js';
import { surgeryRepository } from '../data/surgeryData.js';
import { equipmentRepository } from '../data/equipmentData.js';
import {
  calculateBedOccupancy,
  calculateEmergencyAvgWait,
  calculateEquipmentAvailability,
  calculateTheatreUtilization,
} from '../utils/reportUtils.js';

export const reportService = {
  async getBedUtilization(department) {
    if (DEMO_MODE) {
      const beds = department
        ? bedRepository.getAll().filter((b) => b.department === department)
        : bedRepository.getAll();
      return calculateBedOccupancy(beds);
    }
    const response = await apiClient.get('/reports/bed-utilization', {
      params: department ? { department } : undefined,
    });
    return unwrapResponse(response);
  },

  async getEmergencyFlow(params = {}) {
    if (DEMO_MODE) {
      return calculateEmergencyAvgWait(emergencyRepository.getAll());
    }
    const response = await apiClient.get('/reports/emergency-flow', { params });
    return unwrapResponse(response);
  },

  async getTheatreUtilization(params = {}) {
    if (DEMO_MODE) {
      return calculateTheatreUtilization(
        theatreRepository.getAll(),
        surgeryRepository.getAll(),
      );
    }
    const response = await apiClient.get('/reports/theatre-utilization', {
      params,
    });
    return unwrapResponse(response);
  },

  async getEquipmentAvailability() {
    if (DEMO_MODE) {
      return calculateEquipmentAvailability(equipmentRepository.getAll());
    }
    const response = await apiClient.get('/reports/equipment-availability');
    return unwrapResponse(response);
  },
};
