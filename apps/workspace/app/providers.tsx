'use client';

import { useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { QueryClientProvider } from '@tanstack/react-query';
import { Auth0Provider } from '@auth0/nextjs-auth0/client';
import { Analytics } from '@vercel/analytics/react';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import { NotificationProvider } from '@/components/ui/feedback/notification-system';
import { ThemeBridge } from '@/components/theme-bridge';
import { queryClient } from '@/lib/react-query';
import { isSilentError } from '@/lib/api/errors';
import { isDevAuthMode } from '@/lib/auth-mode';

const isDevelopmentBuild = process.env.NODE_ENV === 'development';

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
        if (isDevelopmentBuild) console.debug('[Providers] Suppressed undefined rejection');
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

  // Explicit dev-auth mode supports backend-only work without Auth0.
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

  // next-themes owns the <html> class (attribute="class" matches the .dark/.light
  // palette in index.css), persistence, system-preference sync, and the pre-paint
  // script that removes the flash-of-wrong-theme on reload. <html> already carries
  // suppressHydrationWarning. ThemeBridge mirrors it into the legacy useUIStore
  // slice so existing consumers keep working.
  const withTheme = (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeBridge />
      {content}
    </ThemeProvider>
  );

  if (isDevAuthMode) {
    return withTheme;
  }

  return <Auth0Provider>{withTheme}</Auth0Provider>;
}
