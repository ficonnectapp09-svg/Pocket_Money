import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { setUnauthorizedHandler } from '../services/apiClient';
import { getSession } from '../storage/secureStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    (async () => {
      try {
        const session = await getSession();
        if (session?.user?.role === 'SUPER_ADMIN') {
          setUser(session.user);
        }
      } finally {
        setInitializing(false);
      }
    })();
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const setAuthenticatedUser = (loggedInUser) => {
    if (loggedInUser?.role !== 'SUPER_ADMIN') {
      throw new Error('Access denied: Super Admin account required.');
    }
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        isAuthenticated: Boolean(user && user.role === 'SUPER_ADMIN'),
        login,
        setAuthenticatedUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
