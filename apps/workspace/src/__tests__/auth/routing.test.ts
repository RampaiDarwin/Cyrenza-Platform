import { describe, expect, it } from 'vitest';
import {
  authInvitationLoginUrl,
  authLoginUrl,
  identityErrorCode,
  normalizeAuthErrorCode,
  safeReturnTo,
} from '@/lib/auth/routing';

describe('enterprise authentication routing', () => {
  it('rejects external and protocol-relative return destinations', () => {
    expect(safeReturnTo('/deals?active=1')).toBe('/deals?active=1');
    expect(safeReturnTo('//attacker.example')).toBe('/');
    expect(safeReturnTo('https://attacker.example')).toBe('/');
  });

  it('preserves the Auth0 Organization invitation contract', () => {
    expect(authInvitationLoginUrl(
      'ticket_123',
      'org_firm',
      '//malicious.example',
      ' analyst@example.com ',
    )).toBe(
      '/auth/login?invitation=ticket_123&organization=org_firm&returnTo=%2F&login_hint=analyst%40example.com',
    );
  });

  it('builds a direct Auth0 Universal Login request', () => {
    const url = authLoginUrl(
      '/deals',
      ' analyst@example.com ',
    );
    const parsed = new URL(url, 'https://app.cyrenza.com');
    expect(parsed.pathname).toBe('/auth/login');
    expect(parsed.searchParams.has('organization')).toBe(false);
    expect(parsed.searchParams.get('login_hint')).toBe('analyst@example.com');
    expect(parsed.searchParams.get('returnTo')).toBe('/deals');
  });

  it('maps backend identity failures to professional error states', () => {
    expect(identityErrorCode('Cyrenza identity is inactive', 403))
      .toBe('account_inactive');
    expect(identityErrorCode('Auth0 organization is not registered', 403))
      .toBe('wrong_firm');
    expect(identityErrorCode(
      'Auth0 organization is not registered in Cyrenza',
      403,
    )).toBe('service_unavailable');
    expect(identityErrorCode('upstream unavailable', 503))
      .toBe('service_unavailable');
    expect(identityErrorCode('Auth0 organization lookup unavailable', 503))
      .toBe('service_unavailable');
    expect(identityErrorCode('email collision', 409))
      .toBe('identity_conflict');
  });

  it('normalizes malformed error query values without losing known codes', () => {
    expect(normalizeAuthErrorCode('service_unavailable?')).toBe('service_unavailable');
    expect(normalizeAuthErrorCode('wrong_firm#retry')).toBe('wrong_firm');
    expect(normalizeAuthErrorCode('')).toBe('access_denied');
  });
});
