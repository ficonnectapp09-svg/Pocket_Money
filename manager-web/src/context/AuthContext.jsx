import { createContext, useContext, useState } from 'react';
import { TOKEN_STORAGE_KEYS } from '../services/apiClient';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(TOKEN_STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setSession = (data) => {
    if (data.user?.role !== 'MANAGER') {
      throw new Error('Access restricted to the Common Manager account.');
    }
    localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, data.accessToken);
    localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, data.refreshToken);
    localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    return setSession(data);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
