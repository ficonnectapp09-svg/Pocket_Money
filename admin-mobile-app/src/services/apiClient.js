import axios from 'axios';
import { ENV } from '../config/env';
import { clearSession, getSession, saveSession } from '../storage/secureStorage';

let refreshPromise = null;
let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 45000,
});

apiClient.interceptors.request.use(async (config) => {
  const session = await getSession();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

async function refreshSessionTokens() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const session = await getSession();
      if (!session?.refreshToken) {
        throw new Error('No refresh token available');
      }
      const { data } = await axios.post(
        `${ENV.API_BASE_URL}/auth/refresh-token`,
        { refreshToken: session.refreshToken },
        { timeout: 20000 }
      );
      const next = {
        ...session,
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
        user: data.data.user,
      };
      await saveSession(next);
      return next;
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
        const next = await refreshSessionTokens();
        originalRequest.headers.Authorization = `Bearer ${next.accessToken}`;
        return apiClient(originalRequest);
      } catch {
        await clearSession();
        if (onUnauthorized) onUnauthorized();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
