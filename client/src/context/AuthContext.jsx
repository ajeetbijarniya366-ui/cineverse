import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('cineverse_token');
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('cineverse_token');
    if (!token) {
      setLoading(false);
      return undefined;
    }

    api.get('/auth/me')
      .then(({ data }) => active && setUser(data.data.user))
      .catch(() => active && clearSession())
      .finally(() => active && setLoading(false));

    const onUnauthorized = () => clearSession();
    window.addEventListener('cineverse:unauthorized', onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('cineverse:unauthorized', onUnauthorized);
    };
  }, [clearSession]);

  const persist = (data) => {
    localStorage.setItem('cineverse_token', data.token);
    setUser(data.user);
  };

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    persist(data.data);
    return data.data.user;
  }, []);

  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details);
    persist(data.data);
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* offline logout */ }
    clearSession();
  }, [clearSession]);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      return data.data.user;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (updates) => {
    const { data } = await api.patch('/auth/profile', updates);
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    refresh,
    updateProfile,
    clearSession,
  }), [user, loading, login, register, logout, refresh, updateProfile, clearSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
};