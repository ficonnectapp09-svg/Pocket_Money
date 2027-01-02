import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'pm_user_access_token',
  REFRESH: 'pm_user_refresh_token',
  USER: 'pm_user_profile',
};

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

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });
          const payload = data.data;
          localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, payload.accessToken);
          localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, payload.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${payload.accessToken}`;
          return apiClient(originalRequest);
        } catch {
          localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
          localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
          localStorage.removeItem(TOKEN_STORAGE_KEYS.USER);
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
