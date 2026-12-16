import apiClient from './apiClient';
import { clearSession, getSession, saveSession } from '../storage/secureStorage';

export const authService = {
  async login({ identifier, password }) {
    const { data } = await apiClient.post('/auth/login', {
      identifier,
      password,
      expectedRole: 'SUPER_ADMIN',
    });
    const payload = data.data;
    if (payload.user?.role !== 'SUPER_ADMIN') {
      throw new Error('Access denied: Super Admin account required.');
    }
    await saveSession({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      user: payload.user,
    });
    return payload.user;
  },

  async logout() {
    const session = await getSession();
    try {
      if (session?.refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken: session.refreshToken });
      }
    } finally {
      await clearSession();
    }
  },
};
