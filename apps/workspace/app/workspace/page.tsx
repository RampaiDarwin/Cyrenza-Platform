'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';

export default function WorkspacePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, devLogin } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  // Auto-initialize auth on app startup
  useEffect(() => {
    const initAuth = async () => {
      try {
        // In dev mode, ALWAYS fetch fresh dev token for seamless testing
        if (process.env.NODE_ENV === 'development') {
          console.log('🔧 [Workspace] Dev mode: Fetching fresh dev token...');
          const success = await devLogin();
          if (success) {
            console.log('✅ [Workspace] Dev auth initialized successfully');
          } else {
            console.warn('⚠️ [Workspace] Dev login failed - backend may not be running');
          }
        }
      } catch (error) {
        console.error('[Workspace] Auth init error:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, [devLogin]);

  // Show minimal loading state during auth init
  if (isInitializing || isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Initializing...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    console.log('🚫 Not authenticated, redirecting to login');
    router.replace('/auth/login');
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Redirecting to login...</div>
      </div>
    );
  }

  // Authenticated - render workspace
  return (
    <div className="min-h-screen bg-white workspace-root h-screen overflow-hidden overscroll-none">
      <WorkspaceLayout />
    </div>
  );
}
