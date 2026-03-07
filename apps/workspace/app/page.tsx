'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@auth0/nextjs-auth0/client';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import { useAuthStore } from '@/stores';

const isDev = process.env.NODE_ENV === 'development';

// Track if we've already redirected to /auth/complete to prevent loop
const REDIRECT_GUARD_KEY = 'cyrenza_redirect_to_complete';

export default function Home() {
  const { user: auth0User, isLoading: auth0Loading } = useUser();
  const { isAuthenticated, isLoading: storeLoading, initSession, devLogin } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      // Dev mode: skip Auth0, use dev token
      if (isDev) {
        // Try to restore existing session first
        const restored = await initSession();
        if (!restored) {
          // No existing session — try dev login
          await devLogin();
        }
        setInitialized(true);
        return;
      }

      // Production: check for existing Cyrenza session
      const restored = await initSession();
      if (restored) {
        // Clear redirect guard on successful session restore
        sessionStorage.removeItem(REDIRECT_GUARD_KEY);
        setInitialized(true);
        return;
      }

      // No existing session — wait for Auth0 to load
      if (auth0Loading) return;

      // If Auth0 user exists but no Cyrenza JWT, redirect to /auth/complete
      // BUT only if we haven't already tried (prevent loop)
      if (auth0User && !isAuthenticated) {
        const alreadyRedirected = sessionStorage.getItem(REDIRECT_GUARD_KEY);
        if (!alreadyRedirected) {
          sessionStorage.setItem(REDIRECT_GUARD_KEY, Date.now().toString());
          window.location.href = '/auth/complete';
          return;
        }
        // Already redirected once and still no session — don't loop, show error
      }

      setInitialized(true);
    };

    init();
  }, [auth0User, auth0Loading, isAuthenticated, initSession, devLogin]);

  // Dev mode: render workspace immediately once initialized
  if (isDev) {
    if (!initialized) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Starting workspace...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-white workspace-root h-screen overflow-hidden overscroll-none">
        <WorkspaceLayout />
      </div>
    );
  }

  // Production: show loading while Auth0 or token exchange is in progress
  if (auth0Loading || storeLoading || !initialized) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  // No Auth0 user — redirect to Auth0 Universal Login
  if (!auth0User) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-sm mb-4">Please sign in to access your workspace</p>
          <a 
            href="/auth/login"
            className="px-4 py-2 text-sm text-white bg-black rounded hover:bg-gray-800 transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // Auth0 user exists but Cyrenza JWT failed — show error
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-900 font-medium mb-2">Authentication Error</p>
          <p className="text-sm text-gray-500 mb-4">
            Failed to set up your workspace session. Please try logging in again.
          </p>
          <a 
            href="/auth/logout"
            className="text-sm text-gray-700 underline hover:text-black"
          >
            Sign out and try again
          </a>
        </div>
      </div>
    );
  }

  // Fully authenticated — render workspace
  return (
    <div className="min-h-screen bg-white workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout />
    </div>
  );
}
