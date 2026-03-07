/**
 * Cyrenza Auth0 Client
 * 
 * Centralized Auth0 client instance for the workspace application.
 * Uses Auth0 SDK v4 with Next.js 15+ support.
 * 
 * Auth Flow:
 *   /auth/login → Auth0 Universal Login → /auth/callback (SDK) → /auth/complete (our page)
 *   /auth/complete performs token exchange → Cyrenza JWT → redirect to /
 * 
 * Required env vars:
 *   AUTH0_DOMAIN, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_SECRET,
 *   APP_BASE_URL (e.g. https://app.cyrenza.com or http://localhost:3001)
 *   AUTH0_AUDIENCE (for API access tokens)
 */

import { Auth0Client } from '@auth0/nextjs-auth0/server';

export const auth0 = new Auth0Client({
  // App base URL — REQUIRED by Auth0 SDK v4 for callbacks, cookies, redirects
  appBaseUrl: process.env.APP_BASE_URL || 
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3001'),

  // Authorization parameters for obtaining access tokens
  authorizationParameters: {
    audience: process.env.AUTH0_AUDIENCE,
    scope: 'openid profile email offline_access',
    ...(process.env.AUTH0_ORGANIZATION && { organization: process.env.AUTH0_ORGANIZATION }),
  },
  
  // Session configuration
  session: {
    rolling: true,
    absoluteDuration: 60 * 60 * 24 * 7, // 7 days
    inactivityDuration: 60 * 60 * 24,   // 1 day
  },
  
  // After Auth0 callback, redirect to our completion page for token exchange
  signInReturnToPath: '/auth/complete',
});
