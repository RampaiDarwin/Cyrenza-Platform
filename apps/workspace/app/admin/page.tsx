'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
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

export default function AdminPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, devLogin } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔧 [Admin] Dev mode: Fetching fresh dev token...');
          const success = await devLogin();
          if (success) {
            console.log('✅ [Admin] Dev auth initialized successfully');
          }
        }
      } catch (error) {
        console.error('[Admin] Auth init error:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, [devLogin]);

  if (isInitializing || isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Initializing...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    router.replace('/auth/login');
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Redirecting to login...</div>
      </div>
    );
  }

  return <AdminComponent />;
}
