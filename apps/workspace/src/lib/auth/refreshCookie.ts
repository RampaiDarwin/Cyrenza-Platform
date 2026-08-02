/**
 * Refresh-token cookie helpers (SERVER-ONLY).
 *
 * The Cyrenza refresh token (7-day) is held in an httpOnly cookie set by our
 * Next route handlers — never returned to the browser JS and never written to
 * localStorage. This removes the XSS-exfiltration path: an injected script
 * cannot read an httpOnly cookie.
 *
 * Scope: path=/api/auth so the cookie is only sent to the explicit local-dev
 * refresh, logout, and login routes. SameSite=Lax + Secure in production.
 *
 * Do NOT import this from client components — it is only meaningful in route
 * handlers (it mutates a NextResponse).
 */

import type { NextResponse } from 'next/server';

export const REFRESH_COOKIE = 'cyrenza_rt';

const DEFAULT_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

/** Backend base URL for server-side auth calls. */
export const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || 'http://localhost:8000';

/** Attach the refresh token as an httpOnly cookie on the response. */
export function setRefreshCookie(
  res: NextResponse,
  token: string,
  maxAgeSeconds?: number | null,
): void {
  res.cookies.set({
    name: REFRESH_COOKIE,
    value: token,
    httpOnly: true,
    // Secure cookies are dropped over plain HTTP — dev runs on
    // http://localhost:3001, so only set Secure in production.
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: maxAgeSeconds && maxAgeSeconds > 0 ? maxAgeSeconds : DEFAULT_MAX_AGE_SECONDS,
  });
}

/** Expire the refresh cookie (logout / failed refresh). */
export function clearRefreshCookie(res: NextResponse): void {
  res.cookies.set({
    name: REFRESH_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: 0,
  });
}
