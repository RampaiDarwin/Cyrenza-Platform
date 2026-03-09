'use client';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Auth0Provider } from '@auth0/nextjs-auth0/client';
import { Analytics } from '@vercel/analytics/react';
import { NotificationProvider } from '@/components/ui/feedback/notification-system';
import { queryClient } from '@/lib/react-query';
import { isSilentError, AuthError } from '@/lib/api/errors';

const isDev = process.env.NODE_ENV === 'development';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // Safety net: suppress errors that leak as unhandled rejections
  useEffect(() => {
    const handler = (e: PromiseRejectionEvent) => {
      if (isSilentError(e.reason)) {
        e.preventDefault();
        return;
      }
      // In dev mode, suppress AuthErrors — they happen because components
      // mount and fire API calls before devLogin() completes.
      if (isDev && e.reason instanceof AuthError) {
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
    <QueryClientProvider client={queryClient}>
      <NotificationProvider position="top-right" maxNotifications={5}>
        {children}
      </NotificationProvider>
      <Analytics />
    </QueryClientProvider>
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
