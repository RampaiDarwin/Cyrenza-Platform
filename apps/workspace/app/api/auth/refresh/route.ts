/**
 * Server-Side Token Refresh API Route
 *
 * Reads the httpOnly refresh cookie, asks the backend for a fresh Cyrenza
 * access token, rotates the refresh cookie, and returns ONLY the access token
 * + expiry to the client. The refresh token is never exposed to browser JS.
 */

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { REFRESH_COOKIE, setRefreshCookie, clearRefreshCookie, BACKEND_URL } from '@/lib/auth/refreshCookie';

export async function POST() {
  if (process.env.NEXT_PUBLIC_AUTH_MODE !== 'dev') {
    return NextResponse.json({ error: 'Local refresh is disabled' }, { status: 404 });
  }

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh session' }, { status: 401 });
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${BACKEND_URL}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to reach backend' }, { status: 502 });
  }

  if (!backendRes.ok) {
    // Refresh token invalid / expired / revoked — clear the cookie so the
    // client falls through to a clean re-login instead of looping.
    const res = NextResponse.json({ error: 'Refresh failed' }, { status: 401 });
    clearRefreshCookie(res);
    return res;
  }

  let data: Record<string, unknown>;
  try {
    data = await backendRes.json();
  } catch {
    return NextResponse.json({ error: 'Backend returned invalid JSON' }, { status: 502 });
  }

  // Rotate the refresh cookie if the backend issued a new refresh token, and
  // strip both refresh fields from the body returned to the client.
  const rotated = typeof data.refresh_token === 'string' ? data.refresh_token : null;
  const refreshExpiresIn =
    typeof data.refresh_expires_in === 'number' ? data.refresh_expires_in : null;
  delete data.refresh_token;
  delete data.refresh_expires_in;

  const res = NextResponse.json(data); // { access_token, expires_in, ... }
  if (rotated) {
    setRefreshCookie(res, rotated, refreshExpiresIn);
  }
  return res;
}
