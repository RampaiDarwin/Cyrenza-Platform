/**
 * Authenticated Cyrenza API boundary.
 *
 * Browser code never receives the Auth0 access token. This route obtains and
 * refreshes it server-side, forwards the request to the fixed Cyrenza backend,
 * and streams the response without assuming JSON.
 */

import { auth0 } from '@/lib/auth0';
import {
  applySessionCookies,
  coalesceBffAccessToken,
  isSessionTokenError,
} from '@/lib/auth/bffAccessToken';
import { CYRENZA_SESSION_USER_CLAIM } from '@/lib/auth/session';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import {
  localDevAuthorizationHeader,
  localDevSessionEnabled,
} from '@/lib/auth/localDevSession';
import { withCyrenzaRefreshUser } from '@/lib/auth/sessionRefresh';
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

const REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'content-encoding',
  'content-type',
  'idempotency-key',
  'if-modified-since',
  'if-none-match',
  'last-event-id',
  'range',
  'x-request-id',
] as const;

const RESPONSE_HEADERS = [
  'accept-ranges',
  'cache-control',
  'content-disposition',
  'content-encoding',
  'content-language',
  'content-range',
  'content-type',
  'etag',
  'last-modified',
  'retry-after',
  'x-request-id',
  'x-stream-id',
] as const;

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function backendTarget(path: string[], search: string): URL {
  const base = new URL(BACKEND_URL);
  if (!['http:', 'https:'].includes(base.protocol)) {
    throw new Error('BACKEND_URL must use HTTP or HTTPS');
  }
  const encodedPath = path.map(encodeURIComponent).join('/');
  return new URL(`/${encodedPath}${search}`, base);
}

async function handler(req: NextRequest, context: RouteContext) {
  let rotatedSessionCookies: string[] = [];
  try {
    let authorization: string;
    if (localDevSessionEnabled()) {
      authorization = await localDevAuthorizationHeader();
    } else {
      const session = await auth0.getSession();
      if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const cyrenzaUser = session.user[CYRENZA_SESSION_USER_CLAIM] as
        | CyrenzaSessionUser
        | undefined;
      if (!cyrenzaUser) {
        return NextResponse.json(
          { error: 'Cyrenza firm access is not initialized' },
          { status: 403 },
        );
      }

      const grant = await withCyrenzaRefreshUser(
        cyrenzaUser,
        () => coalesceBffAccessToken(
          req,
          (response) => auth0.getAccessToken(req, response),
        ),
      );
      rotatedSessionCookies = grant.sessionCookies;
      authorization = `Bearer ${grant.token}`;
    }
    const { path } = await context.params;
    const headers = new Headers();
    for (const name of REQUEST_HEADERS) {
      const value = req.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set('authorization', authorization);

    const upstream = await fetch(backendTarget(path, req.nextUrl.search), {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
      cache: 'no-store',
      redirect: 'manual',
      duplex: 'half',
      // A table subscription has no execution to cancel. Release its upstream
      // listener when the browser leaves. Chat delivery has a separate lifetime.
      ...(req.method === 'GET' && path[1] === 'tabular' && path[3] === 'updates'
        ? { signal: req.signal } : {}),
    } as RequestInit & { duplex: 'half' });

    const responseHeaders = new Headers();
    for (const name of RESPONSE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    return applySessionCookies(new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    }), rotatedSessionCookies);
  } catch (error) {
    if (isSessionTokenError(error)) {
      console.warn('[Backend BFF] Auth0 session expired');
      return NextResponse.json(
        {
          error: {
            code: 'AUTH_SESSION_EXPIRED',
            message: 'Your session has expired. Sign in again.',
          },
        },
        { status: 401 },
      );
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Backend BFF] Request failed:', message);
    return applySessionCookies(NextResponse.json(
      { error: 'Failed to reach backend' },
      { status: 502 },
    ), rotatedSessionCookies);
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
