import apiClient, { TOKEN_STORAGE_KEYS } from './apiClient';

export const authService = {
  async login({ identifier, password }) {
    const { data } = await apiClient.post('/auth/login', {
      identifier,
      password,
      expectedRole: 'SUPER_ADMIN',
    });
    return data.data;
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
    return data.data;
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
