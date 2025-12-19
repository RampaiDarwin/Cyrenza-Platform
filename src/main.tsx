import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import { AppRouter } from './router/AppRouter'
import { AuthProvider } from './components/auth/AuthProvider'
import { NotificationProvider } from './components/ui/NotificationSystem'
import { backendUIActionService } from './services/backend-ui-actions'
import { logger } from './utils/logger'

// Only connect to backend in production mode with proper backend
const isDevelopment = import.meta.env.DEV || import.meta.env.MODE === 'development';
const hasBackendUrl = import.meta.env.VITE_BACKEND_URL && import.meta.env.VITE_BACKEND_URL !== 'wss://api.cyrenza.com';

if (!isDevelopment && hasBackendUrl) {
  logger.info('Initializing Backend UI Action Service');
  backendUIActionService.connect();
} else {
  logger.info('Backend UI Actions disabled - running in demo/development mode');
}

createRoot(document.getElementById('root')!).render(
  <>
    <AuthProvider>
      <NotificationProvider position="top-right" maxNotifications={5}>
        <AppRouter />
      </NotificationProvider>
    </AuthProvider>
    <Analytics />
  </>
)
