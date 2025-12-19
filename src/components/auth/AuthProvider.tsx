import React, { useEffect } from 'react';
import { useAuthStore } from '@/store';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    // Initialize auth immediately without delay
    initializeAuth();
  }, [initializeAuth]);

  // Skip loading state - render children immediately
  return <>{children}</>;
};
