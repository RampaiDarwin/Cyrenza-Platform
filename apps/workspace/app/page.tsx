'use client';

import { useEffect, useState } from 'react';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import { useAuthStore } from '@/stores';

const isDev = process.env.NODE_ENV === 'development';

// Track if we've already redirected to /auth/complete to prevent loop
const REDIRECT_GUARD_KEY = 'cyrenza_redirect_to_complete';

// ─── Dev Mode Home ──────────────────────────────────────────────────────────
// No Auth0 provider in dev, so we skip useUser() entirely.
function DevHome() {
  const { devLogin, isAuthenticated, error } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    devLogin().finally(() => setInitialized(true));
  }, [devLogin]);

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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-gray-900 text-sm mb-2">Dev login failed</p>
          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-3 font-mono">
              {typeof error === 'string' ? error : JSON.stringify(error)}
            </p>
          )}
          <p className="text-xs text-gray-500 mb-4">
            Check that the backend is running and the dev user is seeded.
          </p>
          <pre className="text-left text-xs bg-gray-50 border border-gray-200 rounded p-3 mb-4 text-gray-700">
{`# Start the backend
docker compose up postgres && make db-upgrade

# Seed dev user (one-time)
make db-seed-dev

# Start the API server
make run`}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs text-white bg-black rounded hover:bg-gray-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout />
    </div>
  );
}

// ─── Production Home ────────────────────────────────────────────────────────
// Uses Auth0 useUser() hook (requires Auth0Provider).
function ProdHome() {
  // Lazy-import useUser so it's only called when Auth0Provider exists
  const { useUser } = require('@auth0/nextjs-auth0/client');
  const { user: auth0User, isLoading: auth0Loading } = useUser();
  const { isAuthenticated, isLoading: storeLoading, initSession } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      // Production: check for existing Cyrenza session
      const restored = await initSession();
      if (restored) {
        sessionStorage.removeItem(REDIRECT_GUARD_KEY);
        setInitialized(true);
        return;
      }

      // No existing session — wait for Auth0 to load
      if (auth0Loading) return;

      // If Auth0 user exists but no Cyrenza JWT, redirect to /auth/complete
      if (auth0User && !isAuthenticated) {
        const alreadyRedirected = sessionStorage.getItem(REDIRECT_GUARD_KEY);
        if (!alreadyRedirected) {
          sessionStorage.setItem(REDIRECT_GUARD_KEY, Date.now().toString());
          window.location.href = '/auth/complete';
          return;
        }
      }

      setInitialized(true);
    };

    init();
  }, [auth0User, auth0Loading, isAuthenticated, initSession]);

  // Show loading while Auth0 or token exchange is in progress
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
    <div className="min-h-screen bg-background workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout />
    </div>
  );
}

// ─── Default Export ─────────────────────────────────────────────────────────
export default function Home() {
  return isDev ? <DevHome /> : <ProdHome />;
}