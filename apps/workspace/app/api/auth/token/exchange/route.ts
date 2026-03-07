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
 * GET — Diagnostic endpoint for debugging env vars and session state.
 */
export async function GET() {
  let sessionInfo: Record<string, unknown> = { exists: false };
  try {
    const session = await auth0.getSession();
    if (session) {
      sessionInfo = {
        exists: true,
        hasTokenSet: !!session.tokenSet,
        hasAccessToken: !!session.tokenSet?.accessToken,
        tokenIsJwt: session.tokenSet?.accessToken?.startsWith('eyJ') ?? false,
        tokenLength: session.tokenSet?.accessToken?.length ?? 0,
        hasRefreshToken: !!session.tokenSet?.refreshToken,
        userEmail: session.user?.email ?? 'unknown',
      };
    }
  } catch (e) {
    sessionInfo = { exists: false, error: e instanceof Error ? e.message : String(e) };
  }

  return NextResponse.json({
    status: 'ok',
    config: {
      backend_url: BACKEND_URL,
      auth0_domain: process.env.AUTH0_DOMAIN ? '✓ set' : '✗ missing',
      auth0_client_id: process.env.AUTH0_CLIENT_ID ? '✓ set' : '✗ missing',
      auth0_client_secret: process.env.AUTH0_CLIENT_SECRET ? `✓ set (${process.env.AUTH0_CLIENT_SECRET.length} chars)` : '✗ missing',
      auth0_secret: process.env.AUTH0_SECRET ? `✓ set (${process.env.AUTH0_SECRET.length} chars)` : '✗ missing',
      auth0_audience: process.env.AUTH0_AUDIENCE || '✗ NOT SET',
      auth0_organization: process.env.AUTH0_ORGANIZATION || '✗ NOT SET',
      app_base_url: process.env.APP_BASE_URL || '✗ NOT SET',
      vercel_url: process.env.VERCEL_URL || '✗ NOT SET',
      node_env: process.env.NODE_ENV,
    },
    session: sessionInfo,
  });
}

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
      // Log what we DO have for debugging
      console.error('[Token Exchange] No access token in session.', {
        sessionKeys: Object.keys(session),
        tokenSetKeys: session.tokenSet ? Object.keys(session.tokenSet) : [],
        hasUser: !!session.user,
        userEmail: session.user?.email,
      });
      return NextResponse.json(
        { error: 'Auth0 session has no access token. The audience may not be configured in Auth0.' },
        { status: 401 }
      );
    }

    // 3. Log token metadata (never the actual token)
    const isJwt = auth0Token.startsWith('eyJ');
    console.log('[Token Exchange] Token:', {
      isJwt,
      parts: auth0Token.split('.').length,
      length: auth0Token.length,
      userEmail: session.user?.email,
      userSub: session.user?.sub,
    });

    // 4. Exchange with backend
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
    let exchangeBody: string | null = null; // track consumed body to avoid double-read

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

    // 5. Handle backend 500 "Failed to create user account" — JIT provisioning bug
    //    Workaround: pre-register the user via /v1/auth/register, then retry exchange.
    if (exchangeResponse.status === 500 && session.user?.email) {
      exchangeBody = await exchangeResponse.text().catch(() => '');
      console.error('[Token Exchange] Backend 500:', exchangeBody);

      const isUserCreationError = exchangeBody.includes('Failed to create user account');

      if (isUserCreationError) {
        console.warn('[Token Exchange] JIT provisioning failed. Attempting pre-registration...');

        // Extract name parts from Auth0 profile
        const fullName = session.user.name || session.user.email.split('@')[0] || 'User';
        const nameParts = fullName.split(' ');
        const firstName = nameParts[0] || 'User';
        const lastName = nameParts.slice(1).join(' ') || 'User';

        try {
          const registerRes = await fetch(`${BACKEND_URL}/v1/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: session.user.email,
              password: `Auth0-${crypto.randomUUID()}`,
              first_name: firstName,
              last_name: lastName,
              organization: 'Cyrenza',
            }),
          });

          const regBody = await registerRes.text().catch(() => '');
          console.log('[Token Exchange] Pre-registration:', registerRes.status, regBody);

          // User now exists (created, or 409 already existed) — retry exchange
          if (registerRes.ok || registerRes.status === 409) {
            console.log('[Token Exchange] Retrying exchange...');
            exchangeBody = null; // reset — will read from new response

            try {
              exchangeResponse = await fetch(`${BACKEND_URL}/v1/auth/token/exchange`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(exchangePayload),
              });
            } catch (retryErr) {
              const msg = retryErr instanceof Error ? retryErr.message : String(retryErr);
              console.error('[Token Exchange] Retry fetch() threw:', msg);
              return NextResponse.json(
                { error: 'Failed to reach backend on retry', detail: msg },
                { status: 502 }
              );
            }
          }
        } catch (regErr) {
          console.error('[Token Exchange] Pre-registration threw:', regErr);
        }
      }
    }

    // 6. Handle backend errors (original or post-retry)
    if (!exchangeResponse.ok) {
      // Read body only if we haven't already consumed it
      if (exchangeBody === null) {
        exchangeBody = await exchangeResponse.text().catch(() => '');
      }
      console.error('[Token Exchange] Backend error:', exchangeResponse.status, exchangeBody);

      let backendDetail = exchangeBody || 'Unknown backend error';
      try {
        const parsed = JSON.parse(exchangeBody);
        backendDetail = parsed.detail || parsed.message || parsed.error || backendDetail;
      } catch { /* use raw text */ }

      return NextResponse.json(
        { error: 'Token exchange failed', detail: backendDetail, backend_status: exchangeResponse.status },
        { status: exchangeResponse.status }
      );
    }

    // 7. Parse and return success
    let data;
    try {
      data = await exchangeResponse.json();
    } catch (jsonErr) {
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
    if (error instanceof Error && error.stack) {
      console.error('[Token Exchange] Stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Internal server error during token exchange', detail: message },
      { status: 500 }
    );
  }
}
