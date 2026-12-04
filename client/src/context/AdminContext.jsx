import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api.js';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshAdmin = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/me');
      setAdmin(data?.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAdmin();
  }, [refreshAdmin]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    await apiRequest('/api/admin/logout', { method: 'POST' });
    setAdmin(null);
  }, []);

  return (
    <AdminContext.Provider value={{ admin, authLoading, login, logout, refreshAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
