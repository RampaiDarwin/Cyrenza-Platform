'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { useAuthStore } from '@/stores';

/**
 * Loading fallback for the callback page
 */
function CallbackLoading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <section className="py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin"></div>
            </div>
            <div>
              <h2 className="text-2xl font-medium text-gray-900 mb-2">
                Completing authentication...
              </h2>
              <p className="text-gray-500">
                Please wait while we verify your credentials.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * OAuth Callback Handler Content
 * 
 * After Auth0 login completes:
 * 1. Auth0 SDK sets the session cookie
 * 2. We call exchangeToken() to convert Auth0 session → Cyrenza JWT
 * 3. Zustand store is populated with user data
 * 4. Redirect to workspace
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { user: auth0User, isLoading: auth0Loading } = useUser();
  const { exchangeToken } = useAuthStore();

  useEffect(() => {
    // Wait for Auth0 to finish loading
    if (auth0Loading) return;

    const handleCallback = async () => {
      const error = searchParams.get('error');

      // Handle explicit error from Auth0
      if (error) {
        const errorDesc = searchParams.get('error_description') || error;
        console.error('[AuthCallback] Auth0 error:', errorDesc);
        setStatus('error');
        setErrorMessage(errorDesc);
        setTimeout(() => router.replace('/auth/login'), 3000);
        return;
      }

      // No Auth0 user → something went wrong
      if (!auth0User) {
        console.error('[AuthCallback] No Auth0 user after callback');
        setStatus('error');
        setErrorMessage('Authentication failed. Please try again.');
        setTimeout(() => router.replace('/auth/login'), 3000);
        return;
      }

      // Auth0 login succeeded → exchange for Cyrenza JWT
      try {
        console.log('[AuthCallback] Auth0 user:', auth0User.email, '— exchanging token...');
        await exchangeToken();

        console.log('[AuthCallback] Token exchange successful — redirecting to workspace');
        setStatus('success');

        // Get saved redirect URL or default to workspace
        const redirectUrl = typeof window !== 'undefined'
          ? localStorage.getItem('cyrenza_redirect_after_login') || '/'
          : '/';
        if (typeof window !== 'undefined') {
          localStorage.removeItem('cyrenza_redirect_after_login');
        }

        setTimeout(() => router.replace(redirectUrl), 1000);
      } catch (err) {
        console.error('[AuthCallback] Token exchange failed:', err);
        setStatus('error');
        setErrorMessage('Failed to complete authentication. Please try again.');
        setTimeout(() => router.replace('/auth/login'), 3000);
      }
    };

    handleCallback();
  }, [auth0Loading, auth0User, router, searchParams, exchangeToken]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <section className="py-12">
        <div className="max-w-md mx-auto text-center">
          {status === 'loading' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin"></div>
              </div>
              <div>
                <h2 className="text-2xl font-medium text-gray-900 mb-2">
                  Completing authentication...
                </h2>
                <p className="text-gray-500">
                  Please wait while we set up your workspace.
                </p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-800"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-medium text-gray-900 mb-2">
                  Successfully authenticated!
                </h2>
                <p className="text-gray-500">
                  Redirecting to your workspace...
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-800"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-medium text-gray-900 mb-2">
                  Authentication failed
                </h2>
                <p className="text-gray-500 mb-4">
                  {errorMessage}
                </p>
                <p className="text-sm text-gray-400">
                  Redirecting to login page...
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * OAuth Callback Handler Page
 * 
 * Handles the redirect from Auth0 after successful login.
 * Performs token exchange to get Cyrenza JWT.
 */
export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<CallbackLoading />}>
      <AuthCallbackContent />
    </Suspense>
  );
}
