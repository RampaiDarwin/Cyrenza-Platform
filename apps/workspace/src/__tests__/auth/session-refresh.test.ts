import { describe, expect, it } from 'vitest';
import { CYRENZA_SESSION_USER_CLAIM } from '@/lib/auth/session';
import {
  preserveCyrenzaUserDuringRefresh,
  withCyrenzaRefreshUser,
} from '@/lib/auth/sessionRefresh';

const cyrenzaUser = {
  user_id: 'user-1',
  email: 'owner@cyrenza.com',
  tenant_id: 'tenant-1',
  role: 'owner',
};

describe('Auth0 session refresh identity', () => {
  it('restores Cyrenza firm identity after Auth0 replaces ID-token claims', async () => {
    const refreshed = await withCyrenzaRefreshUser(cyrenzaUser, async () => (
      preserveCyrenzaUserDuringRefresh({
        user: { sub: 'auth0|user-1', email: 'owner@cyrenza.com' },
      })
    ));

    expect(
      (refreshed.user as Record<string, unknown>)[CYRENZA_SESSION_USER_CLAIM],
    ).toEqual(cyrenzaUser);
  });

  it('does not invent firm identity outside an authenticated refresh', () => {
    const session = { user: { sub: 'auth0|user-1' } };

    expect(preserveCyrenzaUserDuringRefresh(session)).toBe(session);
  });
});
