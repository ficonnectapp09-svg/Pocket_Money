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
