/**
 * Server-Side Token Exchange API Route
 *
 * Flow:
 * 1. Client calls POST /api/auth/token/exchange (with session cookie)
 * 2. This route reads the Auth0 session → extracts access token
 * 3. POSTs to backend /v1/auth/token/exchange with the Auth0 token
 * 4. Returns the Cyrenza JWT + refresh token to the client
 */

import { auth0 } from '@/lib/auth0';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.cyrenza.com';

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

    // 2. Extract the access token directly from the session
    //    Auth0 SDK v4: session.tokenSet.accessToken
    //    We read it directly instead of using getAccessToken() to avoid
    //    token refresh complexity that can throw in Route Handlers.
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

    // 3. Exchange with backend
    //    Send user profile alongside the token so the backend has all info
    //    needed for JIT provisioning (user creation on first login).
    const exchangePayload: Record<string, unknown> = {
      auth0_token: auth0Token,
      include_refresh_token: true,
    };

    // Include user profile from Auth0 session for JIT provisioning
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
        {
          error: 'Token exchange failed',
          detail: backendDetail,
          backend_status: exchangeResponse.status,
        },
        { status: exchangeResponse.status }
      );
    }

    // 5. Parse and return success
    let data;
    try {
      data = await exchangeResponse.json();
    } catch {
      console.error('[Token Exchange] Failed to parse backend response as JSON');
      return NextResponse.json(
        { error: 'Backend returned invalid JSON', detail: 'Response was 200 but body was not valid JSON' },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[Token Exchange] Unhandled error:', message);
    return NextResponse.json(
      { error: 'Internal server error during token exchange', detail: message },
      { status: 500 }
    );
  }
}
