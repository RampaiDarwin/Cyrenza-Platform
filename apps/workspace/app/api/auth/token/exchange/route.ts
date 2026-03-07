/**
 * Server-Side Token Exchange API Route
 * 
 * This route runs on the server where it has access to the Auth0 session.
 * It takes the Auth0 access token from the session and exchanges it with
 * the Cyrenza backend for a Cyrenza JWT + refresh token.
 * 
 * Flow:
 * 1. Client calls POST /api/auth/token/exchange (with session cookie)
 * 2. This route uses auth0.getAccessToken() to get the Auth0 access token
 * 3. POSTs to backend /v1/auth/token/exchange with the Auth0 token
 * 4. Returns the Cyrenza JWT + refresh token to the client
 * 
 * Note: Uses Auth0 SDK v4 API — getAccessToken() handles token refresh
 * automatically and returns { token, expiresAt }.
 */

import { auth0 } from '@/lib/auth0';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function POST() {
  try {
    // Get Auth0 session (server-side only)
    const session = await auth0.getSession();

    if (!session) {
      return NextResponse.json(
        { error: 'No Auth0 session found. Please log in.' },
        { status: 401 }
      );
    }

    // Auth0 SDK v4: use getAccessToken() which handles refresh automatically
    // Returns { token, expiresAt, scope, audience }
    let auth0Token: string;
    try {
      const { token } = await auth0.getAccessToken();
      auth0Token = token;
    } catch {
      // Fallback: try extracting from session tokenSet (v4 structure)
      if (session.tokenSet?.accessToken) {
        auth0Token = session.tokenSet.accessToken;
      } else {
        return NextResponse.json(
          { error: 'Unable to retrieve Auth0 access token.' },
          { status: 401 }
        );
      }
    }

    // Exchange Auth0 token for Cyrenza JWT
    const exchangeResponse = await fetch(`${BACKEND_URL}/v1/auth/token/exchange`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        auth0_token: auth0Token,
        include_refresh_token: true,
      }),
    });

    if (!exchangeResponse.ok) {
      const errorBody = await exchangeResponse.text();
      console.error('[Token Exchange] Backend returned error:', exchangeResponse.status, errorBody);
      
      return NextResponse.json(
        { error: 'Token exchange failed', detail: errorBody },
        { status: exchangeResponse.status }
      );
    }

    const data = await exchangeResponse.json();

    // Return the Cyrenza JWT + user info to the client
    return NextResponse.json(data);
  } catch (error) {
    console.error('[Token Exchange] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error during token exchange' },
      { status: 500 }
    );
  }
}
