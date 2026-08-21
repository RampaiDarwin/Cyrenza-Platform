/**
 * Cyrenza Auth0 Client
 * 
 * Centralized Auth0 client instance for the workspace application.
 * Uses Auth0 SDK v4 with Next.js 15+ support.
 * 
 * Auth Flow:
 *   /auth/login → Auth0 Organization discovery/SSO → /auth/complete
 *   Browser API calls → same-origin BFF → Auth0 access token → Cyrenza API
 * 
 * Required env vars:
 *   AUTH0_DOMAIN, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET, AUTH0_SECRET,
 *   APP_BASE_URL (e.g. https://app.cyrenza.com or http://localhost:3001)
 *   AUTH0_AUDIENCE (for API access tokens)
 */

import { Auth0Client } from '@auth0/nextjs-auth0/server';
import { NextResponse } from 'next/server';
import { safeReturnTo } from '@/lib/auth/routing';
import { preserveCyrenzaUserDuringRefresh } from '@/lib/auth/sessionRefresh';

const APP_BASE_URL = process.env.APP_BASE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3001');

export const auth0 = new Auth0Client({
  // App base URL — REQUIRED by Auth0 SDK v4 for callbacks, cookies, redirects
  appBaseUrl: APP_BASE_URL,

  // Authorization parameters for obtaining access tokens
  authorizationParameters: {
    audience: process.env.AUTH0_AUDIENCE,
    scope: 'openid profile email offline_access',
  },
  
  // Session configuration
  session: {
    rolling: true,
    absoluteDuration: 60 * 60 * 24 * 7, // 7 days
    inactivityDuration: 60 * 60 * 24,   // 1 day
  },

  beforeSessionSaved: async (session) => preserveCyrenzaUserDuringRefresh(session),
  
  signInReturnToPath: '/',

  onCallback: async (error, context, session) => {
    if (error || !session) {
      const target = new URL('/auth/error', APP_BASE_URL);
      const detail = String(error?.message || '').toLowerCase();
      console.error('[AuthCallback] Identity provider callback failed:', {
        name: error?.name || 'UnknownAuthCallbackError',
        message: error?.message || 'Auth0 returned no session',
      });
      const code = detail.includes('invitation') && detail.includes('expir')
        ? 'invitation_expired'
        : detail.includes('invitation') && detail.includes('email')
          ? 'invitation_email_mismatch'
          : detail.includes('organization')
            ? 'wrong_firm'
            : detail.includes('connection') || detail.includes('identity provider')
              ? 'sso_unavailable'
              : 'provider_error';
      target.searchParams.set('code', code);
      return NextResponse.redirect(target);
    }
    const target = new URL('/auth/complete', APP_BASE_URL);
    target.searchParams.set('returnTo', safeReturnTo(context.returnTo));
    return NextResponse.redirect(target);
  },

  enableAccessTokenEndpoint: false,
});
