/**
 * Server-Side Dev Login API Route (NON-PRODUCTION ONLY)
 *
 * Logs in the seeded dev account against the backend, sets the refresh token as
 * an httpOnly cookie (same mechanism as the Auth0 path), and returns the access
 * token + profile to the client. Credentials are read SERVER-SIDE, so the dev
 * password is never bundled into client JS.
 *
 * Prefers DEV_PASSWORD (server-only). Falls back to NEXT_PUBLIC_DEV_PASSWORD so
 * existing dev setups keep working — set DEV_PASSWORD and drop the NEXT_PUBLIC_
 * one to fully de-bundle the credential.
 */

import { NextResponse } from 'next/server';
import { setRefreshCookie, BACKEND_URL } from '@/lib/auth/refreshCookie';

export async function POST() {
  if (
    process.env.NODE_ENV === 'production'
    || process.env.NEXT_PUBLIC_AUTH_MODE !== 'dev'
  ) {
    return NextResponse.json({ error: 'Dev login is disabled in production' }, { status: 403 });
  }

  const email = process.env.DEV_EMAIL || process.env.NEXT_PUBLIC_DEV_EMAIL || 'dev@cyrenza.com';
  const password = process.env.DEV_PASSWORD || process.env.NEXT_PUBLIC_DEV_PASSWORD;
  if (!password) {
    return NextResponse.json(
      { error: 'Dev credentials not configured. Set DEV_PASSWORD in .env.local (server-side).' },
      { status: 500 }
    );
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${BACKEND_URL}/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to reach backend' }, { status: 502 });
  }

  if (!backendRes.ok) {
    const detail = await backendRes.text().catch(() => '');
    return NextResponse.json(
      { error: 'Dev login failed', detail, backend_status: backendRes.status },
      { status: backendRes.status }
    );
  }

  let data: Record<string, unknown>;
  try {
    data = await backendRes.json();
  } catch {
    return NextResponse.json({ error: 'Backend returned invalid JSON' }, { status: 502 });
  }

  const refreshToken = typeof data.refresh_token === 'string' ? data.refresh_token : null;
  const refreshExpiresIn =
    typeof data.refresh_expires_in === 'number' ? data.refresh_expires_in : null;
  delete data.refresh_token;
  delete data.refresh_expires_in;

  const res = NextResponse.json(data); // { access_token, expires_in, user_id, tenant_id, ... }
  if (refreshToken) {
    setRefreshCookie(res, refreshToken, refreshExpiresIn);
  }
  return res;
}
