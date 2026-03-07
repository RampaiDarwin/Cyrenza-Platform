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

export async function proxy(request: Request) {
  return await auth0.middleware(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|cyrenza-|gradients/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
