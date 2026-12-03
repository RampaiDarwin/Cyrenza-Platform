/**
 * Cyrenza Auth Proxy (Next.js 16)
 * 
 * Auth0 SDK v4 requires this file. The SDK's middleware() handles:
 * - Auth0 routes (/auth/login, /auth/callback, /auth/logout, /auth/profile)
 * - Session cookie management (rolling sessions, encryption)
 * - Token refresh
 * 
 * Route protection is handled at the page level (not here).
 * See: https://github.com/auth0/nextjs-auth0#readme
 */

import { auth0 } from '@/lib/auth0';
import { NextRequest, NextResponse } from 'next/server';
import { buildContentSecurityPolicy } from './security-policy.mjs';

export async function proxy(request: Request) {
  const nonce = crypto.randomUUID().replaceAll('-', '');
  const pathname = new URL(request.url).pathname;
  const native = process.env.OFFICE_ADDIN_ENABLED === 'true' && (pathname === '/native' || pathname.startsWith('/native/'));
  const policy = buildContentSecurityPolicy({ development: process.env.NODE_ENV === 'development', nonce, native });
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', policy);
  const response = await auth0.middleware(new NextRequest(request, { headers }));
  const forwarding = NextResponse.next({ request: { headers } });
  // Preserve Auth0's cookies/redirects while forwarding the policy to Next's
  // server renderer, which nonces framework and inline hydration scripts.
  forwarding.headers.forEach((value, key) => {
    if (key.startsWith('x-middleware-request-') || key === 'x-middleware-override-headers') {
      response.headers.set(key, value);
    }
  });
  response.headers.set('Content-Security-Policy', policy);
  if (!native) response.headers.set('X-Frame-Options', 'DENY');
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|cyrenza-|gradients/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
