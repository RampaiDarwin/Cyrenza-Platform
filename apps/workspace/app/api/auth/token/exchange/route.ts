/**
 * Server-Side Token Exchange API Route
 *
 * Flow:
 * 1. Client calls POST /api/auth/token/exchange (with Auth0 session cookie)
 * 2. This route reads the Auth0 session → extracts the Auth0 access token
 * 3. POSTs to backend /v1/auth/token/exchange
 * 4. Sets the Cyrenza refresh token as an httpOnly cookie and returns the
 *    Cyrenza access token + metadata to the client (NEVER the refresh token).
 */

import { auth0 } from '@/lib/auth0';
import { NextResponse } from 'next/server';
import { setRefreshCookie, BACKEND_URL } from '@/lib/auth/refreshCookie';

/**
 * POST — Exchange Auth0 access token for Cyrenza JWT.
 */
export async function POST() {
  try {
    // 1. Read the Auth0 session from the cookie
    let session;
    try {
      session = await auth0.getSession();
    } catch (sessionErr) {
      const msg = sessionErr instanceof Error ? sessionErr.message : String(sessionErr);
      console.error('[Token Exchange] getSession() threw:', msg);
      return NextResponse.json(
        { error: 'Failed to read Auth0 session', detail: msg },
        { status: 401 }
      );
    }

    if (!session) {
      return NextResponse.json(
        { error: 'No Auth0 session found. Please log in.' },
        { status: 401 }
      );
    }

    // 2. Extract the Auth0 access token directly from the session
    const auth0Token = session.tokenSet?.accessToken;

    if (!auth0Token) {
      // Log presence/shape only — never token values or user PII.
      console.error('[Token Exchange] No access token in session.', {
        hasTokenSet: !!session.tokenSet,
        hasUser: !!session.user,
      });
      return NextResponse.json(
        { error: 'Auth0 session has no access token. The audience may not be configured in Auth0.' },
        { status: 401 }
      );
    }

    // 3. Exchange with backend (send Auth0 profile for JIT provisioning)
    const exchangePayload: Record<string, unknown> = {
      auth0_token: auth0Token,
      include_refresh_token: true,
    };
    if (session.user) {
      exchangePayload.user_info = {
        sub: session.user.sub,
        email: session.user.email,
        name: session.user.name,
        picture: session.user.picture,
        org_id: session.user.org_id,
      };
    }

    let exchangeResponse: Response;
    try {
      exchangeResponse = await fetch(`${BACKEND_URL}/v1/auth/token/exchange`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exchangePayload),
      });
    } catch (fetchErr) {
      const msg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
      console.error('[Token Exchange] fetch() threw:', msg);
      return NextResponse.json(
        { error: 'Failed to reach backend', detail: msg },
        { status: 502 }
      );
    }

    // 4. Handle backend errors
    if (!exchangeResponse.ok) {
      const errorBody = await exchangeResponse.text().catch(() => '');
      console.error('[Token Exchange] Backend error:', exchangeResponse.status);

      let backendDetail = errorBody || 'Unknown backend error';
      try {
        const parsed = JSON.parse(errorBody);
        backendDetail = parsed.detail || parsed.message || parsed.error || backendDetail;
      } catch { /* use raw text */ }

      return NextResponse.json(
        { error: 'Token exchange failed', detail: backendDetail, backend_status: exchangeResponse.status },
        { status: exchangeResponse.status }
      );
    }

    // 5. Parse the backend response
    let data: Record<string, unknown>;
    try {
      data = await exchangeResponse.json();
    } catch {
      console.error('[Token Exchange] Failed to parse backend response as JSON');
      return NextResponse.json(
        { error: 'Backend returned invalid JSON', detail: 'Response was 200 but body was not valid JSON' },
        { status: 502 }
      );
    }

    // 6. Move the refresh token into an httpOnly cookie; strip it from the body
    //    so the browser JS never sees it.
    const refreshToken = typeof data.refresh_token === 'string' ? data.refresh_token : null;
    const refreshExpiresIn =
      typeof data.refresh_expires_in === 'number' ? data.refresh_expires_in : null;
    delete data.refresh_token;
    delete data.refresh_expires_in;

    const res = NextResponse.json(data);
    if (refreshToken) {
      setRefreshCookie(res, refreshToken, refreshExpiresIn);
    }
    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[Token Exchange] Unhandled error:', message);
    return NextResponse.json(
      { error: 'Internal server error during token exchange', detail: message },
      { status: 500 }
    );
  }
}
