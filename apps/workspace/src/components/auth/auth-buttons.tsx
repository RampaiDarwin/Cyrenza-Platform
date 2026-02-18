/**
 * Cyrenza Auth Buttons Component
 * 
 * Displays login/signup buttons for unauthenticated users,
 * or workspace link and logout for authenticated users.
 */

'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import Link from 'next/link';

export function AuthButtons() {
  const { user, isLoading, error } = useUser();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-9 w-16 bg-gray-100 rounded animate-pulse" />
        <div className="h-9 w-20 bg-gray-100 rounded animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-gray-500">
        Unable to load auth
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Link 
          href="/workspace" 
          className="text-sm text-gray-700 hover:text-black transition-colors"
        >
          Workspace
        </Link>
        <a
          href="/auth/logout"
          className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
        >
          Logout
        </a>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <a
        href="/auth/login"
        className="px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
      >
        Login
      </a>
      <a
        href="/auth/login?screen_hint=signup"
        className="px-4 py-2 text-sm text-white bg-black rounded hover:bg-gray-800 transition-colors"
      >
        Sign Up
      </a>
    </div>
  );
}
