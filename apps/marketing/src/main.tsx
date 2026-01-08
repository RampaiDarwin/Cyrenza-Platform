import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import { AppRouter } from './router/AppRouter'

createRoot(document.getElementById('root')!).render(
  <>
    <AppRouter />
    <Analytics />
  </>
)
