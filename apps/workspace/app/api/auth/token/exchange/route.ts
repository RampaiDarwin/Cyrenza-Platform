/**
 * Server-Side Token Exchange API Route
 * 
 * This route runs on the server where it has access to the Auth0 session.
 * It takes the Auth0 access token from the session and exchanges it with
 * the Cyrenza backend for a Cyrenza JWT + refresh token.
 * 
 * Flow:
 * 1. Client calls POST /api/auth/token/exchange (with session cookie)
 * 2. This route reads the Auth0 session → extracts access token from tokenSet
 * 3. POSTs to backend /v1/auth/token/exchange with the Auth0 token
 * 4. Returns the Cyrenza JWT + refresh token to the client
 * 
 * Auth0 SDK v4 session structure:
 *   session.tokenSet.accessToken  (NOT session.accessToken like v3)
 */

import { auth0 } from '@/lib/auth0';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.cyrenza.com';

/**
 * GET /api/auth/token/exchange — Diagnostic endpoint
 * Returns config state without exposing secrets. Useful for debugging.
 */
export async function GET() {
  const hasSession = await auth0.getSession().then(s => !!s).catch(() => false);
  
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
    has_session: hasSession,
  });
}

export async function POST() {
  // Pre-flight: check if Auth0 is configured
  const auth0Configured = !!(
    process.env.AUTH0_SECRET &&
    process.env.AUTH0_CLIENT_ID &&
    process.env.AUTH0_CLIENT_SECRET &&
    process.env.AUTH0_DOMAIN &&
    (process.env.APP_BASE_URL || process.env.VERCEL_URL)
  );

  if (!auth0Configured) {
    const missing = [
      !process.env.AUTH0_SECRET && 'AUTH0_SECRET',
      !process.env.AUTH0_CLIENT_ID && 'AUTH0_CLIENT_ID', 
      !process.env.AUTH0_CLIENT_SECRET && 'AUTH0_CLIENT_SECRET',
      !process.env.AUTH0_DOMAIN && 'AUTH0_DOMAIN',
      !(process.env.APP_BASE_URL || process.env.VERCEL_URL) && 'APP_BASE_URL',
    ].filter(Boolean);
    
    console.error('[Token Exchange] Auth0 not configured. Missing:', missing.join(', '));
    return NextResponse.json(
      { error: 'Authentication service not configured', missing },
      { status: 503 }
    );
  }

  try {
    // Get Auth0 session (server-side, reads cookie)
    // NOTE: getSession() can throw if session cookie is corrupted/undecryptable
    let session;
    try {
      session = await auth0.getSession();
    } catch (sessionErr) {
      const msg = sessionErr instanceof Error ? sessionErr.message : String(sessionErr);
      console.error('[Token Exchange] auth0.getSession() threw:', msg);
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

    // Auth0 SDK v4: access token lives in session.tokenSet.accessToken
    // Try getAccessToken() first (handles refresh), fall back to tokenSet
    let auth0Token: string | undefined;

    try {
      const tokenResult = await auth0.getAccessToken();
      auth0Token = tokenResult.token;
    } catch (tokenErr) {
      console.warn('[Token Exchange] getAccessToken() failed:', 
        tokenErr instanceof Error ? tokenErr.message : tokenErr);
    }

    // Fallback: read directly from session tokenSet
    if (!auth0Token && session.tokenSet?.accessToken) {
      auth0Token = session.tokenSet.accessToken;
      console.log('[Token Exchange] Using tokenSet.accessToken fallback');
    }

    if (!auth0Token) {
      const sessionKeys = Object.keys(session);
      const tokenSetKeys = session.tokenSet ? Object.keys(session.tokenSet) : [];
      console.error('[Token Exchange] No access token. Session keys:', sessionKeys, 'TokenSet keys:', tokenSetKeys);
      return NextResponse.json(
        { error: 'Auth0 session has no access token.' },
        { status: 401 }
      );
    }

    // Log token metadata for debugging (never log the actual token!)
    const isJwt = auth0Token.startsWith('eyJ');
    const tokenParts = auth0Token.split('.');
    console.log('[Token Exchange] Token info:', {
      isJwt,
      parts: tokenParts.length,
      length: auth0Token.length,
      prefix: auth0Token.substring(0, 10) + '...',
    });

    // Exchange Auth0 token for Cyrenza JWT
    console.log('[Token Exchange] Exchanging token with backend at:', BACKEND_URL);
    
    let exchangeResponse: Response;
    try {
      exchangeResponse = await fetch(`${BACKEND_URL}/v1/auth/token/exchange`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth0_token: auth0Token,
          include_refresh_token: true,
        }),
      });
    } catch (fetchErr) {
      const msg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
      console.error('[Token Exchange] fetch() to backend threw:', msg);
      return NextResponse.json(
        { error: 'Failed to reach backend', detail: msg },
        { status: 502 }
      );
    }

    if (!exchangeResponse.ok) {
      const errorBody = await exchangeResponse.text();
      console.error('[Token Exchange] Backend error:', exchangeResponse.status, errorBody);
      
      // Parse backend error for cleaner message
      let backendDetail = errorBody;
      try {
        const parsed = JSON.parse(errorBody);
        backendDetail = parsed.detail || parsed.message || parsed.error || errorBody;
      } catch { /* use raw text */ }
      
      return NextResponse.json(
        { error: 'Token exchange failed', detail: backendDetail, backend_status: exchangeResponse.status },
        { status: exchangeResponse.status }
      );
    }

    const data = await exchangeResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    console.error('[Token Exchange] Unhandled error:', message);
    if (stack) console.error('[Token Exchange] Stack:', stack);
    
    return NextResponse.json(
      { error: 'Internal server error during token exchange', detail: message },
      { status: 500 }
    );
  }
}
