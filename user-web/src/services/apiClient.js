import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'pm_user_access_token',
  REFRESH: 'pm_user_refresh_token',
  USER: 'pm_user_profile',
};

let refreshPromise = null;
let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
  localStorage.removeItem(TOKEN_STORAGE_KEYS.USER);
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (!config.timeout || config.timeout === 15000) {
    if (String(config.headers?.['Content-Type'] || '').includes('multipart/form-data')) {
      config.timeout = 45000;
    } else if (method === 'get') {
      config.timeout = 10000;
    } else {
      config.timeout = 15000;
    }
  }
  const token = localStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refreshSessionTokens() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
      if (!refreshToken) {
        throw new Error('No refresh token');
      }
      const { data } = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        { refreshToken },
        { timeout: 15000 }
      );
      const payload = data.data;
      localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, payload.accessToken);
      localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, payload.refreshToken);
      if (payload.user) {
        localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(payload.user));
      }
      return payload;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const payload = await refreshSessionTokens();
        originalRequest.headers.Authorization = `Bearer ${payload.accessToken}`;
        return apiClient(originalRequest);
      } catch {
        clearStoredAuth();
        if (onUnauthorized) onUnauthorized();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
