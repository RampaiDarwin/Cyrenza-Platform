import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import './index.css'
import { AppRouter } from './router/AppRouter'
import { AuthProvider } from './components/auth/AuthProvider'
import { NotificationProvider } from './components/ui/NotificationSystem'
import { backendUIActionService } from './services/backend-ui-actions'
import { logger } from './utils/logger'
import { queryClient } from './lib/react-query'

// Only connect to backend in production mode with proper backend AND demo mode is OFF
const isDevelopment = import.meta.env.DEV || import.meta.env.MODE === 'development';
const hasBackendUrl = import.meta.env.VITE_BACKEND_URL && import.meta.env.VITE_BACKEND_URL !== 'wss://api.cyrenza.com';
const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';

if (!isDevelopment && hasBackendUrl && !demoAuthEnabled) {
  logger.info('Initializing Backend UI Action Service');
  backendUIActionService.connect();
} else {
  if (demoAuthEnabled) {
    logger.info('🎭 [DEMO MODE] Backend UI Actions disabled - backend offline');
  } else {
    logger.info('Backend UI Actions disabled - running in demo/development mode');
  }
}

createRoot(document.getElementById('root')!).render(
  <>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider position="top-right" maxNotifications={5}>
          <AppRouter />
        </NotificationProvider>
      </AuthProvider>
      <Analytics />
      {/* React Query Devtools - only in development */}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </>
)
