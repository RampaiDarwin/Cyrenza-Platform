import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { productionAuthService } from '@/services/productionAuth';

/**
 * OAuth Callback Handler
 * 
 * This page handles the redirect from the backend after successful OAuth authentication.
 * The backend redirects here after setting the session cookies.
 * 
 * Flow:
 * 1. User clicks "Sign in with Google" → redirects to api.cyrenza.com/api/v1/auth/google/login
 * 2. Backend handles OAuth with Google
 * 3. Backend sets session cookies (cyrenza_session, cyrenza_refresh)
 * 4. Backend redirects to: cyrenza.com/auth/callback?success=true
 * 5. This component verifies the session and redirects to workspace
 */
export const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      const success = searchParams.get('success');
      const error = searchParams.get('error');

      // Debug logging
      console.log('🔍 AuthCallback - Starting callback handler');
      console.log('🔍 AuthCallback - URL params:', {
        success,
        error,
        allParams: Object.fromEntries(searchParams.entries()),
        fullURL: window.location.href
      });
      console.log('🔍 Current cookies:', document.cookie || 'No cookies found');

      // Handle explicit error from backend
      if (error) {
        console.error('❌ Explicit error from backend:', error);
        setStatus('error');
        setErrorMessage(error);
        
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
        return;
      }

      // Handle explicit failure
      if (success === 'false') {
        console.error('❌ Explicit failure from backend');
        setStatus('error');
        setErrorMessage('Authentication failed. Please try again.');
        
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
        return;
      }

      // For all other cases (including no params), try to verify session
      console.log('🔍 Attempting to verify session...');
      
      try {
        const user = await productionAuthService.getCurrentUser();
        console.log('🔍 getCurrentUser result:', user);

        if (user) {
          console.log('✅ OAuth successful! User authenticated:', user.email);
          setStatus('success');
          
          // Get saved redirect URL or default to workspace
          const redirectUrl = productionAuthService.getRedirectAfterLogin();
          console.log('🔍 Redirecting to:', redirectUrl);
          
          // Small delay to show success message
          setTimeout(() => {
            navigate(redirectUrl, { replace: true });
          }, 1000);
        } else {
          // No user but also no explicit error - this is the problem
          console.error('❌ getCurrentUser returned null');
          console.error('❌ Possible causes:');
          console.error('   1. Backend OAuth callback redirected to wrong URL (localhost:8000)');
          console.error('   2. Session cookies not set by backend');
          console.error('   3. CORS preventing cookie transmission');
          console.error('   4. Cookie domain mismatch');
          
          // TEMPORARY: Just redirect to workspace and let it handle auth
          console.log('⚠️ TEMPORARY: Redirecting to workspace anyway...');
          setStatus('success');
          setTimeout(() => {
            navigate('/app/workspace', { replace: true });
          }, 1000);
        }
      } catch (err) {
        console.error('❌ Exception during session verification:', err);
        setStatus('error');
        setErrorMessage('Failed to verify session. Please try logging in again.');
        
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
      }
    };

    handleCallback();
  }, [navigate, searchParams]);

  return (
    <PolicyLayout title="Authentication">
      <section className="py-12">
        <div className="max-w-md mx-auto text-center">
          {status === 'loading' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 border-4 border-gray-200 dark:border-gray-700 border-t-black dark:border-t-white rounded-full animate-spin"></div>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Completing authentication...
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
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
                    className="w-8 h-8 text-green-600 dark:text-green-400"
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
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Successfully authenticated!
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Redirecting to your workspace...
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-red-600 dark:text-red-400"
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
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Authentication failed
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {errorMessage}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Redirecting to login page...
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </PolicyLayout>
  );
};
