"use client";

import React, { useEffect } from 'react';
import { useSearchParams } from '@/lib/navigation';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

/**
 * OAuth Callback Handler (Marketing Site)
 * 
 * This page handles redirects from OAuth providers and forwards to the workspace app.
 * The actual authentication is handled by the workspace app.
 */
const WORKSPACE_CALLBACK_URL = 'https://app.cyrenza.com/auth/callback';

export const AuthCallback: React.FC = () => {
  const searchParams = useSearchParams();

  useEffect(() => {
    // Forward all query params to the workspace app callback
    const params = searchParams.toString();
    const redirectUrl = params 
      ? `${WORKSPACE_CALLBACK_URL}?${params}` 
      : WORKSPACE_CALLBACK_URL;
    
    // Redirect to workspace app for actual auth handling
    window.location.href = redirectUrl;
  }, [searchParams]);

  return (
    <PolicyLayout title="Authentication">
      <div className="text-center py-16">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </PolicyLayout>
  );
};
