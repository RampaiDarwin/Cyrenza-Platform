'use client';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Auth0Provider } from '@auth0/nextjs-auth0/client';
import { Analytics } from '@vercel/analytics/react';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import { NotificationProvider } from '@/components/ui/feedback/notification-system';
import { queryClient } from '@/lib/react-query';
import { isSilentError } from '@/lib/api/errors';

const isDev = process.env.NODE_ENV === 'development';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // Safety net: suppress errors that leak as unhandled rejections
  useEffect(() => {
    const handler = (e: PromiseRejectionEvent) => {
      // Suppress undefined/null rejections (commonly from stripped catch blocks)
      if (e.reason === undefined || e.reason === null) {
        e.preventDefault();
        if (isDev) console.debug('[Providers] Suppressed undefined rejection');
        return;
      }
      if (isSilentError(e.reason)) {
        e.preventDefault();
        return;
      }
    };
    window.addEventListener('unhandledrejection', handler);
    return () => window.removeEventListener('unhandledrejection', handler);
  }, []);

  // In dev mode, skip Auth0Provider entirely — there's no Auth0 session,
  // and the provider's useUser() hook fires /auth/profile requests that 401.
  const content = (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <NotificationProvider position="top-right" maxNotifications={5}>
          {children}
        </NotificationProvider>
        <Analytics />
      </QueryClientProvider>
    </ErrorBoundary>
  );

  if (isDev) {
    return content;
  }

  return (
    <Auth0Provider>
      {content}
    </Auth0Provider>
  );
}
