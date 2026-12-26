import {
  apiClient,
  clearStoredAuth,
  setStoredAuth,
  unwrapResponse,
} from './apiClient.js';

export const authService = {
  async login(email, password) {
    const response = await apiClient.post('/auth/login', { email, password });
    const data = unwrapResponse(response);
    setStoredAuth(data.token, data.user);
    return data;
  },

  async me() {
    const response = await apiClient.get('/auth/me');
    const data = unwrapResponse(response);
    return data.user;
  },

  logout() {
    clearStoredAuth();
  },
};
