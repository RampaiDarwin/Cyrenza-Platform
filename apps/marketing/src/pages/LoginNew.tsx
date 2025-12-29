import React, { useEffect } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';

// Marketing site login - redirects to workspace app for actual authentication
const WORKSPACE_LOGIN_URL = 'https://app.cyrenza.com/auth/login';

export const LoginNew: React.FC = () => {
  // Auto-redirect to workspace app login
  useEffect(() => {
    // Short delay to show the page briefly before redirect
    const timer = setTimeout(() => {
      window.location.href = WORKSPACE_LOGIN_URL;
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthLayout title="Log in">
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 mb-4">Redirecting to Cyrenza Workspace...</p>
        <a 
          href={WORKSPACE_LOGIN_URL}
          className="text-black hover:underline font-medium"
        >
          Click here if not redirected
        </a>
      </div>
    </AuthLayout>
  );
};
