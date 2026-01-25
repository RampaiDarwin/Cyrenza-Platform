import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import './index.css'
import { AppRouter } from './router/AppRouter'
import { NotificationProvider } from './components/ui/feedback/notification-system'
import { queryClient } from './lib/react-query'

createRoot(document.getElementById('root')!).render(
  <>
    <QueryClientProvider client={queryClient}>
      <NotificationProvider position="top-right" maxNotifications={5}>
        <AppRouter />
      </NotificationProvider>
      <Analytics />
      {/* React Query Devtools - only in development */}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </>
)
