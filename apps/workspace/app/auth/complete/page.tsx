'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { useAuthStore } from '@/stores';

/**
 * Loading fallback
 */
function CompleteLoading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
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
    </div>
  );
}

/**
 * Auth Completion Content
 * 
 * This page is reached AFTER Auth0 login + callback:
 * Auth0 Universal Login → /auth/callback (SDK handles) → /auth/complete (this page)
 * 
 * Here we:
 * 1. Verify Auth0 user exists (session cookie is set)
 * 2. Call exchangeToken() → server-side token exchange → Cyrenza JWT
 * 3. Redirect to workspace
 */
const EXCHANGE_ATTEMPT_KEY = 'cyrenza_exchange_attempts';
const MAX_EXCHANGE_ATTEMPTS = 3;

function getExchangeAttempts(): number {
  if (typeof window === 'undefined') return 0;
  const val = sessionStorage.getItem(EXCHANGE_ATTEMPT_KEY);
  return val ? parseInt(val, 10) : 0;
}

function incrementExchangeAttempts(): number {
  const count = getExchangeAttempts() + 1;
  sessionStorage.setItem(EXCHANGE_ATTEMPT_KEY, count.toString());
  return count;
}

function clearExchangeAttempts(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(EXCHANGE_ATTEMPT_KEY);
  }
}

function AuthCompleteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const { user: auth0User, isLoading: auth0Loading } = useUser();
  const { exchangeToken } = useAuthStore();
  const [hasAttempted, setHasAttempted] = useState(false);

  useEffect(() => {
    if (auth0Loading || hasAttempted) return;

    const handleComplete = async () => {
      setHasAttempted(true);

      // Check for Auth0 error params
      const error = searchParams.get('error');
      if (error) {
        const desc = searchParams.get('error_description') || error;
        setStatus('error');
        setErrorMessage(desc);
        return;
      }

      // No Auth0 user — login didn't complete
      if (!auth0User) {
        setStatus('error');
        setErrorMessage('Authentication failed. No Auth0 session found.');
        return;
      }

      // Check attempt counter — prevent infinite loop
      const attempts = getExchangeAttempts();
      if (attempts >= MAX_EXCHANGE_ATTEMPTS) {
        setStatus('error');
        setErrorMessage(
          `Token exchange failed after ${MAX_EXCHANGE_ATTEMPTS} attempts. ` +
          'The backend may be rate-limiting requests. Please wait a moment and try again.'
        );
        return;
      }

      // Auth0 session exists → exchange for Cyrenza JWT
      incrementExchangeAttempts();
      try {
        await exchangeToken();
        // Success — clear attempt counter
        clearExchangeAttempts();
        setStatus('success');

        // Redirect to saved URL or home
        const redirectUrl = typeof window !== 'undefined'
          ? localStorage.getItem('cyrenza_redirect_after_login') || '/'
          : '/';
        if (typeof window !== 'undefined') {
          localStorage.removeItem('cyrenza_redirect_after_login');
        }

        setTimeout(() => router.replace(redirectUrl), 800);
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error('[AuthComplete] Token exchange failed:', errMsg);
        setStatus('error');
        setErrorMessage(errMsg || 'Failed to complete authentication.');
        // DO NOT auto-redirect to /auth/login — Auth0 already has a session,
        // so that would loop right back here. Show error + manual retry instead.
      }
    };

    handleComplete();
  }, [auth0Loading, auth0User, router, searchParams, exchangeToken, hasAttempted]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        {status === 'loading' && (
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
            </div>
            <div>
              <h2 className="text-2xl font-medium text-gray-900 mb-2">
                Setting up your workspace...
              </h2>
              <p className="text-gray-500">
                Almost there. Verifying your credentials.
              </p>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-medium text-gray-900 mb-2">
                You&apos;re in!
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
                <svg className="w-8 h-8 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-medium text-gray-900 mb-2">
                Authentication failed
              </h2>
              <p className="text-gray-500 mb-2">{errorMessage}</p>
              {errorMessage.includes('create user account') && (
                <p className="text-xs text-gray-400 mb-4">
                  The backend could not provision your account. This is a server-side issue —
                  please contact your administrator or check the backend logs.
                </p>
              )}
              <div className="flex flex-col gap-2 items-center">
                <button
                  onClick={() => {
                    clearExchangeAttempts();
                    window.location.reload();
                  }}
                  className="px-4 py-2 text-sm text-white bg-black rounded hover:bg-gray-800 transition-colors"
                >
                  Try Again
                </button>
                <a
                  href="/auth/logout"
                  className="text-sm text-gray-500 underline hover:text-gray-700"
                >
                  Sign out and start over
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Auth Completion Page
 * 
 * Reached after Auth0 login succeeds. Performs Cyrenza token exchange.
 */
export default function AuthCompletePage() {
  return (
    <Suspense fallback={<CompleteLoading />}>
      <AuthCompleteContent />
    </Suspense>
  );
}
