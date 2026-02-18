/**
 * Cyrenza Auth Proxy
 * 
 * Handles Auth0 authentication using the Next.js 16 proxy pattern.
 * This intercepts all requests and manages session/auth state.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { auth0 } from '@/lib/auth0';

export async function proxy(request: NextRequest) {
  // Skip Auth0 in development - no login screen on localhost
  if (process.env.NODE_ENV === 'development') {
    return NextResponse.next();
  }
  return await auth0.middleware(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - public folder assets
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|cyrenza-|gradients/).*)',
  ],
};
