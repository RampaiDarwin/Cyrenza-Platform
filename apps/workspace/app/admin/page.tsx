'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import dynamic from 'next/dynamic';

// Dynamically import the Admin component to avoid SSR issues with the large component
const AdminComponent = dynamic(
  () => import('@/components/admin/Admin').then((mod) => ({ default: mod.Admin })),
  {
    loading: () => (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Loading admin panel...</div>
      </div>
    ),
    ssr: false,
  }
);

const isDev = process.env.NODE_ENV === 'development';

export default function AdminPage() {
  const { user, isLoading, error } = useUser();

  // In dev mode, skip auth checks
  if (isDev) {
    return <AdminComponent />;
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-900 font-medium mb-2">Authentication Error</p>
          <p className="text-sm text-gray-500 mb-4">{error.message}</p>
          <a 
            href="/auth/login"
            className="text-sm text-gray-700 underline hover:text-black"
          >
            Try logging in again
          </a>
        </div>
      </div>
    );
  }

  // This page is protected by middleware
  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-sm mb-4">Please sign in to access admin</p>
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

  return <AdminComponent />;
}
