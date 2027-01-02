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

  async sendLoginOtp({ mobile }) {
    const { data } = await apiClient.post('/auth/login-otp/send', {
      mobile,
      expectedRole: 'SUPER_ADMIN',
    });
    return data.data;
  },

  async verifyLoginOtp({ mobile, otp }) {
    const { data } = await apiClient.post('/auth/login-otp/verify', {
      mobile,
      otp,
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

  async forgotPassword({ identifier }) {
    const { data } = await apiClient.post('/auth/forgot-password', {
      identifier,
      expectedRole: 'SUPER_ADMIN',
    });
    return data.data;
  },

  async resetPassword({ identifier, otp, newPassword, confirmPassword }) {
    const { data } = await apiClient.post('/auth/reset-password', {
      identifier,
      otp,
      newPassword,
      confirmPassword,
      expectedRole: 'SUPER_ADMIN',
    });
    return data.data;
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
