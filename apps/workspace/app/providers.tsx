'use client';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Auth0Provider } from '@auth0/nextjs-auth0/client';
import { Analytics } from '@vercel/analytics/react';
import { NotificationProvider } from '@/components/ui/feedback/notification-system';
import { queryClient } from '@/lib/react-query';
import { isSilentError } from '@/lib/api/errors';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // Safety net: suppress any BackendOfflineError that leaks as unhandled rejection
  useEffect(() => {
    const handler = (e: PromiseRejectionEvent) => {
      if (isSilentError(e.reason)) {
        e.preventDefault();
      }
    };
    window.addEventListener('unhandledrejection', handler);
    return () => window.removeEventListener('unhandledrejection', handler);
  }, []);

  return (
    <Auth0Provider>
      <QueryClientProvider client={queryClient}>
        <NotificationProvider position="top-right" maxNotifications={5}>
          {children}
        </NotificationProvider>
        <Analytics />
      </QueryClientProvider>
    </Auth0Provider>
  );
}
