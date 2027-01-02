import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getSession } from '../storage/secureStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [pendingIntent, setPendingIntent] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const session = await getSession();
        if (session?.user && ['MANAGER', 'USER'].includes(session.user.role)) {
          setUser(session.user);
        }
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  const login = async (credentials) => {
    const loggedIn = await authService.login(credentials);
    setUser(loggedIn);
    return loggedIn;
  };

  const setAuthenticatedUser = (loggedInUser) => {
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    await authService.logout();
    setPendingIntent(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        initializing,
        isAuthenticated: Boolean(user),
        pendingIntent,
        setPendingIntent,
        clearPendingIntent: () => setPendingIntent(null),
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
