import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'pm_manager_access_token',
  REFRESH: 'pm_manager_refresh_token',
  USER: 'pm_manager_user',
};

let refreshPromise = null;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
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
      if (!refreshToken) throw new Error('No refresh token');
      const { data } = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        { refreshToken },
        { timeout: 15000 }
      );
      const payload = data.data;
      localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, payload.accessToken);
      localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, payload.refreshToken);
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
        localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
        localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
        localStorage.removeItem(TOKEN_STORAGE_KEYS.USER);
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
