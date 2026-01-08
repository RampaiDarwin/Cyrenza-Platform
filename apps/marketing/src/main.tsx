import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import { AppRouter } from './router/AppRouter'

// Remove static shell immediately
if (typeof window !== 'undefined' && (window as any).__removeShell) {
  (window as any).__removeShell();
}

createRoot(document.getElementById('root')!).render(
  <>
    <AppRouter />
    <Analytics />
  </>
)
