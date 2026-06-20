/**
 * Server-Side Logout API Route
 *
 * Clears the httpOnly refresh cookie. The client also calls the backend
 * /v1/auth/logout with its in-memory access token to revoke server-side;
 * this route's job is solely to expire the cookie JS cannot touch.
 */

import { NextResponse } from 'next/server';
import { clearRefreshCookie } from '@/lib/auth/refreshCookie';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearRefreshCookie(res);
  return res;
}
