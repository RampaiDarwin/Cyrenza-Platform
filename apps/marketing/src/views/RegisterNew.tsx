"use client";

"use client";

import React, { useEffect } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';

// Marketing site register - redirects to workspace app for actual registration
const WORKSPACE_REGISTER_URL = 'https://app.cyrenza.com/auth/register';

export const RegisterNew: React.FC = () => {
  // Auto-redirect to workspace app registration
  useEffect(() => {
    // Short delay to show the page briefly before redirect
    const timer = setTimeout(() => {
      window.location.href = WORKSPACE_REGISTER_URL;
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthLayout title="Create Account">
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-body-medium text-secondary-content mb-4">Redirecting to Cyrenza Workspace...</p>
        <a 
          href={WORKSPACE_REGISTER_URL}
          className="text-link text-black hover:underline"
        >
          Click here if not redirected
        </a>
      </div>
    </AuthLayout>
  );
};
