import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export type BffTokenGrant = {
  token: string;
  sessionCookies: string[];
};

type TokenFlight = {
  promise: Promise<BffTokenGrant>;
  expiresAt: number;
};

type TokenLoader = (
  response: NextResponse,
) => Promise<{ token: string }>;

const TOKEN_FLIGHT_TTL_MS = 10_000;
const tokenFlights = new Map<string, TokenFlight>();

function sessionFingerprint(req: NextRequest): string {
  return createHash('sha256')
    .update(req.headers.get('cookie') || '')
    .digest('base64url');
}

function sessionCookies(response: NextResponse): string[] {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof headers.getSetCookie === 'function') {
    return headers.getSetCookie();
  }
  const cookie = response.headers.get('set-cookie');
  return cookie ? [cookie] : [];
}

export async function coalesceBffAccessToken(
  req: NextRequest,
  loadToken: TokenLoader,
): Promise<BffTokenGrant> {
  const now = Date.now();
  const fingerprint = sessionFingerprint(req);
  const existing = tokenFlights.get(fingerprint);
  if (existing && existing.expiresAt > now) {
    return existing.promise;
  }

  const promise = (async () => {
    const tokenResponse = new NextResponse(null);
    const { token } = await loadToken(tokenResponse);
    return {
      token,
      sessionCookies: sessionCookies(tokenResponse),
    };
  })();
  tokenFlights.set(fingerprint, {
    promise,
    expiresAt: now + TOKEN_FLIGHT_TTL_MS,
  });

  const cleanup = setTimeout(() => {
    if (tokenFlights.get(fingerprint)?.promise === promise) {
      tokenFlights.delete(fingerprint);
    }
  }, TOKEN_FLIGHT_TTL_MS);
  cleanup.unref?.();

  return promise;
}

export function isSessionTokenError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String(error.code) : '';
  return [
    'missing_session',
    'missing_refresh_token',
    'failed_to_refresh_token',
  ].includes(code);
}

export function applySessionCookies(
  response: Response,
  cookies: string[],
): Response {
  for (const cookie of cookies) {
    response.headers.append('set-cookie', cookie);
  }
  return response;
}
