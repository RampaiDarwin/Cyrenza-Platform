'use client';

/**
 * Auth0 Callback Page
 * 
 * In Auth0 SDK v4, the /auth/callback route is handled entirely by
 * auth0.middleware() in proxy.ts. The SDK processes the OAuth code exchange,
 * creates the session cookie, and redirects to /auth/complete.
 * 
 * This page only renders if someone navigates here directly (not via OAuth flow).
 * In that case, redirect them to login.
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    // This page shouldn't render during normal OAuth flow.
    // If it does, redirect to login.
    router.replace('/auth/login');
  }, [router]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
        </div>
        <div>
          <h2 className="text-2xl font-medium text-gray-900 mb-2">
            Redirecting...
          </h2>
          <p className="text-gray-500">
            Please wait while we set up your session.
          </p>
        </div>
      </div>
    </div>
  );
}
