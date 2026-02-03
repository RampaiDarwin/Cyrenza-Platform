'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import { NotificationProvider } from '@/components/ui/feedback/notification-system';
import { queryClient } from '@/lib/react-query';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider position="top-right" maxNotifications={5}>
        {children}
      </NotificationProvider>
      <Analytics />
    </QueryClientProvider>
  );
}
