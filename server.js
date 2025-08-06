/**
 * Production server for Cyrenza Platform
 * Serves on port 443 with HTTPS support and security headers
 */

import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
// Railway assigns a dynamic port, fallback to environment-specific defaults
const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 443 : 8080)

// Security middleware - set headers for all responses
app.use((req, res, next) => {
  // Force HTTPS redirect in production (when behind a proxy like Railway)
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.get('host')}${req.url}`)
  }
  
  // Security headers
  res.set({
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  })
  
  next()
})

// Serve static files with proper caching
app.use('/assets', express.static(path.join(__dirname, 'dist/assets'), {
  maxAge: '1y',
  etag: true,
  lastModified: true
}))

// Serve other static files
app.use(express.static(path.join(__dirname, 'dist'), {
  maxAge: '1h',
  etag: true
}))

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'cyrenza-platform'
  })
})

// Handle client-side routing - send index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).send('Something went wrong!')
})

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Cyrenza Platform server running on port ${PORT}`)
  console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🌐 Access: http${process.env.NODE_ENV === 'production' ? 's' : ''}://localhost:${PORT}`)
})
