import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

/**
 * NOTE: Storing JWTs in localStorage is used here for local demo convenience.
 * For production deployments, migrate to HttpOnly, Secure, SameSite cookies
 * served over HTTPS to mitigate XSS token theft.
 */
export const TOKEN_STORAGE_KEY = 'mediresource_auth_token';
export const USER_STORAGE_KEY = 'mediresource_auth_user';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAuth(token, user) {
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    if (user) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredAuth() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function normalizeApiError(error) {
  if (error?.response) {
    return {
      status: error.response.status,
      message:
        error.response.data?.message ||
        `Request failed with status ${error.response.status}.`,
    };
  }
  if (error?.request) {
    return {
      status: 0,
      message:
        'Unable to reach the backend API. Confirm the server is running on http://localhost:5000.',
    };
  }
  return {
    status: -1,
    message: error?.message || 'An unexpected error occurred.',
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401 && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    return Promise.reject(normalized);
  },
);

/** Consistent unwrapping for backend { success, message, data } envelope */
export function unwrapResponse(response) {
  return response?.data?.data ?? response?.data;
}
