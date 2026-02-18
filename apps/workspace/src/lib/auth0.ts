/**
 * Cyrenza Auth0 Client
 * 
 * Centralized Auth0 client instance for the workspace application.
 * Uses Auth0 SDK v4 with Next.js 15+ support.
 */

import { Auth0Client } from '@auth0/nextjs-auth0/server';

export const auth0 = new Auth0Client({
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
  
  // Redirect after login
  signInReturnToPath: '/workspace',
});
