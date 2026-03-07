/**
 * Cyrenza Auth Proxy
 * 
 * Handles Auth0 authentication using the Next.js 16 proxy pattern.
 * 
 * Responsibilities:
 * 1. Auth0 SDK routes (/auth/login, /auth/logout, /auth/callback, /auth/profile)
 * 2. Route protection — redirect unauthenticated users to Auth0 Universal Login
 * 3. Session management via cookies
 */

import { NextResponse, type NextRequest } from 'next/server';
import { auth0 } from '@/lib/auth0';

// Auth0 is considered configured when real secrets are present (not placeholders)
const isAuth0Configured = !!(
  process.env.AUTH0_SECRET &&
  process.env.AUTH0_SECRET !== 'REPLACE_WITH_RANDOM_SECRET' &&
  process.env.AUTH0_CLIENT_SECRET &&
  process.env.AUTH0_CLIENT_SECRET !== 'REPLACE_WITH_CLIENT_SECRET'
);

// Paths that don't require authentication
const PUBLIC_PREFIXES = ['/auth/', '/api/', '/_next/', '/favicon', '/cyrenza-', '/gradients/'];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export async function proxy(request: NextRequest) {
  // If Auth0 is not configured, skip all auth — let the app run without protection
  if (!isAuth0Configured) {
    return NextResponse.next();
  }

  // Let Auth0 SDK handle its routes (/auth/login, /auth/callback, /auth/logout, /auth/profile)
  // For non-auth routes, it returns NextResponse.next() (passthrough)
  //
  // CRITICAL: auth0.middleware() can throw if the session cookie is corrupted,
  // encrypted with a different secret, or the SDK can't construct valid URLs.
  // Without this try/catch, any bad cookie = raw 500 on every request.
  let authResponse: NextResponse;
  try {
    authResponse = await auth0.middleware(request);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Auth Proxy] auth0.middleware() threw:', msg);

    // For API routes, pass through — route handlers have their own auth checks
    if (request.nextUrl.pathname.startsWith('/api/')) {
      const response = NextResponse.next();
      // Clear the bad session cookie so subsequent requests don't keep crashing
      response.cookies.delete('appSession');
      return response;
    }

    // For Auth0 SDK routes (/auth/login, /auth/callback), pass through
    // so the SDK can start a fresh login flow
    if (request.nextUrl.pathname.startsWith('/auth/')) {
      const response = NextResponse.next();
      response.cookies.delete('appSession');
      return response;
    }

    // For all other routes, redirect to login (clears bad session, starts fresh)
    const loginUrl = new URL('/auth/login', request.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('appSession');
    return response;
  }

  // If this is an Auth0 route, return the SDK response directly
  if (request.nextUrl.pathname.startsWith('/auth/')) {
    return authResponse;
  }

  // In development mode, skip route protection
  if (process.env.NODE_ENV === 'development') {
    return authResponse;
  }

  // Public paths — no protection needed
  if (isPublicPath(request.nextUrl.pathname)) {
    return authResponse;
  }

  // Protected route — check for Auth0 session
  try {
    const session = await auth0.getSession();
    if (!session) {
      // Redirect directly to Auth0 Universal Login
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('returnTo', request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  } catch {
    const loginUrl = new URL('/auth/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return authResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|cyrenza-|gradients/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
