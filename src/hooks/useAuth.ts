/**
 * useAuth Hook - Cookie-Based Authentication
 * Works with backend httpOnly cookies
 */

import { useState, useEffect } from 'react';
import { api } from '@/services/apiClient';

export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  organization?: string;
  role: 'user' | 'admin' | 'owner';
  is_active: boolean;
  last_login?: string;
  auto_login_enabled: boolean;
  mfa_enabled: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const response = await api.get('/api/v1/auth/me');
      setUser(response.data);
      setError(null);
    } catch (err: any) {
      setUser(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string, rememberMe = false) {
    try {
      const response = await api.post('/api/v1/auth/login', {
        email,
        password,
        remember_me: rememberMe
      });
      
      setUser(response.data.user);
      return { success: true };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  }

  async function register(data: {
    email: string;
    password: string;
    username: string;
    full_name?: string;
    organization?: string;
  }) {
    try {
      const response = await api.post('/api/v1/auth/register', data);
      setUser(response.data.user);
      return { success: true };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  }

  async function logout() {
    try {
      await api.post('/api/v1/auth/logout');
      setUser(null);
      window.location.href = '/login';
    } catch (err) {
      // Force logout anyway
      setUser(null);
      window.location.href = '/login';
    }
  }

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshAuth: checkAuth
  };
}
