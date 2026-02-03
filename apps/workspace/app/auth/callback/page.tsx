'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores';

/**
 * Loading fallback for the callback page
 */
function CallbackLoading() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <section className="py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 border-4 border-border border-t-foreground rounded-full animate-spin"></div>
            </div>
            <div>
              <h2 className="text-2xl font-medium text-foreground mb-2">
                Completing authentication...
              </h2>
              <p className="text-muted-foreground">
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
 * This component uses useSearchParams and must be wrapped in Suspense
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { refreshToken } = useAuthStore();

  useEffect(() => {
    const handleCallback = async () => {
      const success = searchParams.get('success');
      const error = searchParams.get('error');

      // Debug logging
      console.log('🔐 AuthCallback - Starting callback handler');
      console.log('🔐 AuthCallback - URL params:', {
        success,
        error,
        allParams: Object.fromEntries(searchParams.entries()),
        fullURL: typeof window !== 'undefined' ? window.location.href : 'SSR'
      });

      // Handle explicit error from backend
      if (error) {
        console.error('❌ Explicit error from backend:', error);
        setStatus('error');
        setErrorMessage(error);
        
        setTimeout(() => {
          router.replace('/auth/login');
        }, 3000);
        return;
      }

      // Handle explicit failure
      if (success === 'false') {
        console.error('❌ Explicit failure from backend');
        setStatus('error');
        setErrorMessage('Authentication failed. Please try again.');
        
        setTimeout(() => {
          router.replace('/auth/login');
        }, 3000);
        return;
      }

      // For all other cases, try to verify session
      console.log('🔄 Attempting to verify session...');
      
      try {
        // Refresh auth from stored session
        await refreshToken();
        const { user } = useAuthStore.getState();
        
        console.log('✅ Auth check result:', user);

        if (user) {
          console.log('✅ OAuth successful! User authenticated:', user.email);
          setStatus('success');
          
          // Get saved redirect URL or default to workspace
          const redirectUrl = typeof window !== 'undefined' 
            ? localStorage.getItem('cyrenza_redirect_after_login') || '/workspace'
            : '/workspace';
          if (typeof window !== 'undefined') {
            localStorage.removeItem('cyrenza_redirect_after_login');
          }
          console.log('➡️ Redirecting to:', redirectUrl);
          
          setTimeout(() => {
            router.replace(redirectUrl);
          }, 1000);
        } else {
          // No user but also no explicit error - redirect to workspace
          console.log('🔄 Redirecting to workspace...');
          setStatus('success');
          setTimeout(() => {
            router.replace('/workspace');
          }, 1000);
        }
      } catch (err) {
        console.error('❌ Exception during session verification:', err);
        setStatus('error');
        setErrorMessage('Failed to verify session. Please try logging in again.');
        
        setTimeout(() => {
          router.replace('/auth/login');
        }, 3000);
      }
    };

    handleCallback();
  }, [router, searchParams, refreshToken]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <section className="py-12">
        <div className="max-w-md mx-auto text-center">
          {status === 'loading' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 border-4 border-border border-t-foreground rounded-full animate-spin"></div>
              </div>
              <div>
                <h2 className="text-2xl font-medium text-foreground mb-2">
                  Completing authentication...
                </h2>
                <p className="text-muted-foreground">
                  Please wait while we verify your credentials.
                </p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-green-600"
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
                <h2 className="text-2xl font-medium text-foreground mb-2">
                  Successfully authenticated!
                </h2>
                <p className="text-muted-foreground">
                  Redirecting to your workspace...
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-destructive"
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
                <h2 className="text-2xl font-medium text-foreground mb-2">
                  Authentication failed
                </h2>
                <p className="text-muted-foreground mb-4">
                  {errorMessage}
                </p>
                <p className="text-sm text-muted-foreground">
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
 * This page handles the redirect from the backend after successful OAuth authentication.
 * The backend redirects here after setting the session cookies.
 */
export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<CallbackLoading />}>
      <AuthCallbackContent />
    </Suspense>
  );
}
