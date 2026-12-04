import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import {
  applySessionCookies,
  coalesceBffAccessToken,
  isSessionTokenError,
} from '@/lib/auth/bffAccessToken';

describe('Auth0 BFF token boundary', () => {
  it('coalesces concurrent refreshes for the same encrypted session', async () => {
    const loader = vi.fn(async (response) => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      response.cookies.set('appSession', 'rotated-session');
      return { token: 'access-token' };
    });
    const requests = Array.from(
      { length: 6 },
      () => new NextRequest('http://localhost:3001/api/backend/v1/workspaces', {
        headers: { cookie: 'appSession=original-session' },
      }),
    );

    const grants = await Promise.all(
      requests.map((request) => coalesceBffAccessToken(request, loader)),
    );

    expect(loader).toHaveBeenCalledTimes(1);
    expect(grants.every((grant) => grant.token === 'access-token')).toBe(true);
    expect(grants.every((grant) => grant.sessionCookies.length === 1)).toBe(true);
  });

  it('recognizes only Auth0 session-token failures as authentication errors', () => {
    expect(isSessionTokenError({ code: 'failed_to_refresh_token' })).toBe(true);
    expect(isSessionTokenError({ code: 'missing_refresh_token' })).toBe(true);
    expect(isSessionTokenError({ code: 'backend_unavailable' })).toBe(false);
  });

  it('forwards the rotated session cookie to the browser response', () => {
    const response = applySessionCookies(
      new Response(null),
      ['appSession=rotated-session; Path=/; HttpOnly'],
    );

    expect(response.headers.get('set-cookie')).toContain('rotated-session');
  });
});
