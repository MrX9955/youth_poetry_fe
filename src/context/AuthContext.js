import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('yp_token'));

  const loadUser = useCallback(async () => {
    const storedToken = localStorage.getItem('yp_token');
    if (!storedToken) { setLoading(false); return; }
    try {
      const { data } = await getMe();
      const oldDraft = localStorage.getItem('yp_draft');
      const key = 'yp_draft_' + data.user._id;
      if (oldDraft && !localStorage.getItem(key)) {
        localStorage.setItem(key,oldDraft);
        localStorage.removeItem('yp_draft');
      }
      setUser(data.user);
    } catch {
      localStorage.removeItem('yp_token');
      localStorage.removeItem('yp_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const sync = e => {
      if (e.key === 'yp_token') {
        sessionStorage.removeItem('yp_accounts');
        window.location.reload();
      }
    };
    window.addEventListener('storage',sync);
    loadUser();
    return () => window.removeEventListener('storage',sync);
  }, [loadUser]);

  const login = (userData, authToken) => {
    localStorage.setItem('yp_token', authToken);
    localStorage.setItem('yp_user', JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  const logout = () => {
    sessionStorage.removeItem('yp_accounts');
    localStorage.removeItem('yp_token');
    localStorage.removeItem('yp_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('yp_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
