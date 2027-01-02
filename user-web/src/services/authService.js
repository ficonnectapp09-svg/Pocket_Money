import apiClient, { TOKEN_STORAGE_KEYS } from './apiClient';

export const authService = {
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
    return data.data;
  },

  async sendLoginOtp(payload) {
    const { data } = await apiClient.post('/auth/login-otp/send', payload);
    return data.data;
  },

  async verifyLoginOtp(payload) {
    const { data } = await apiClient.post('/auth/login-otp/verify', payload);
    return data.data;
  },

  async login({ identifier, password }) {
    const { data } = await apiClient.post('/auth/login', {
      identifier,
      password,
      expectedRole: 'USER',
    });
    return data.data;
  },

  async forgotPassword({ identifier }) {
    const { data } = await apiClient.post('/auth/forgot-password', {
      identifier,
      expectedRole: 'USER',
    });
    return data.data;
  },

  async resetPassword({ identifier, otp, newPassword, confirmPassword }) {
    const { data } = await apiClient.post('/auth/reset-password', {
      identifier,
      otp,
      newPassword,
      confirmPassword,
      expectedRole: 'USER',
    });
    return data.data;
  },

  async logout() {
    const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
    try {
      await apiClient.post('/auth/logout', { refreshToken });
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
      localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
      localStorage.removeItem(TOKEN_STORAGE_KEYS.USER);
    }
  },
};
