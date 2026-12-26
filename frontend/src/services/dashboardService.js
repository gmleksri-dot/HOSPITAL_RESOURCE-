import { apiClient, DEMO_MODE, unwrapResponse } from './apiClient.js';
import { patientRepository } from '../data/patientData.js';
import { emergencyRepository } from '../data/emergencyData.js';
import { bedRepository } from '../data/bedData.js';
import { theatreRepository } from '../data/theatreData.js';

export const dashboardService = {
  async getSummary() {
    if (DEMO_MODE) {
      return {
        patients: { total: patientRepository.getStats().total },
        emergency: {
          waiting: emergencyRepository.getStats().waiting,
          critical: emergencyRepository.getStats().criticalWaiting,
        },
        beds: bedRepository.getStats(),
        theatres: theatreRepository.getStats(),
        upcomingSurgeries: [],
      };
    }
    const response = await apiClient.get('/dashboard');
    return unwrapResponse(response);
  },
};
