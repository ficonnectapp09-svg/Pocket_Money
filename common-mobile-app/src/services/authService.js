import apiClient from './apiClient';
import { clearSession, getSession, saveSession } from '../storage/secureStorage';

export const authService = {
  async login({ identifier, password }) {
    const { data } = await apiClient.post('/auth/login', { identifier, password });
    const payload = data.data;
    const role = payload.user?.role;

    if (!['MANAGER', 'USER'].includes(role)) {
      throw new Error('Super Admin accounts must use the dedicated Pocket Money Admin app.');
    }

    await saveSession({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      user: payload.user,
    });
    return payload.user;
  },

  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data.data;
  },

  async verifyOtp(payload) {
    const { data } = await apiClient.post('/auth/verify-otp', payload);
    return data.data;
  },

  async sendRegisterOtp(payload) {
    const { data } = await apiClient.post('/auth/register-otp/send', payload);
    return data.data;
  },

  async validateReferralCode(code) {
    const { data } = await apiClient.get(`/auth/referral/${encodeURIComponent(code)}`);
    return data.data;
  },

  async verifyRegisterOtp(payload) {
    const { data } = await apiClient.post('/auth/register-otp/verify', payload);
    const result = data.data;
    await saveSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    });
    return result.user;
  },

  async sendLoginOtp(payload) {
    const { data } = await apiClient.post('/auth/login-otp/send', payload);
    return data.data;
  },

  async verifyLoginOtp(payload) {
    const { data } = await apiClient.post('/auth/login-otp/verify', payload);
    const result = data.data;
    if (!['MANAGER', 'USER'].includes(result.user?.role)) {
      throw new Error('Super Admin accounts must use the dedicated Pocket Money Admin app.');
    }
    await saveSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    });
    return result.user;
  },

  async forgotPassword({ identifier }) {
    const { data } = await apiClient.post('/auth/forgot-password', { identifier });
    return data.data;
  },

  async resetPassword({ identifier, otp, newPassword, confirmPassword }) {
    const { data } = await apiClient.post('/auth/reset-password', {
      identifier,
      otp,
      newPassword,
      confirmPassword,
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
