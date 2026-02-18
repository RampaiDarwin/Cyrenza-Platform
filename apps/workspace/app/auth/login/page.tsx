/**
 * Cyrenza Login Page
 * 
 * Redirects to Auth0 for authentication.
 * Also provides a fallback UI for better UX during redirect.
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { AuthLayout } from '@/components/layout/AuthLayout';

export default function LoginPage() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  // If already logged in, redirect to workspace
  useEffect(() => {
    if (!isLoading && user) {
      router.push('/workspace');
    }
  }, [user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <AuthLayout title="Log in">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Checking authentication...</p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // If already logged in, show redirect message
  if (user) {
    return (
      <AuthLayout title="Log in">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Redirecting to workspace...</p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Log in">
      <section className="max-w-md">
        <div className="space-y-6">
          {/* Description */}
          <p className="text-gray-600 text-sm">
            Sign in to access your Cyrenza workspace and AI employees.
          </p>

          {/* Login Button */}
          <a
            href="/auth/login"
            className="w-full bg-black text-white py-3 px-6 font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            Continue to Sign In
          </a>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          {/* Sign Up Button */}
          <a
            href="/auth/login?screen_hint=signup"
            className="w-full flex items-center justify-center gap-3 py-3 px-6 border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            Create an Account
          </a>

          {/* Terms Notice */}
          <div className="text-xs text-gray-500 text-center pt-4">
            <p>
              By signing in, you agree to our{' '}
              <a 
                href="https://cyrenza.com/legal/terms" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-gray-700 hover:underline"
              >
                Terms of Use
              </a>{' '}
              and{' '}
              <a 
                href="https://cyrenza.com/legal/privacy" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-gray-700 hover:underline"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </AuthLayout>
  );
}
