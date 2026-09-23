import { AsyncLocalStorage } from 'node:async_hooks';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from './session';

type SessionWithUser = {
  user: Record<string, unknown>;
};

const refreshUserContext = new AsyncLocalStorage<CyrenzaSessionUser>();

/**
 * Auth0 replaces `session.user` with fresh ID-token claims when an access
 * token refresh also returns an ID token. Cyrenza's initialized firm identity
 * is application session data, so it must be carried across that rotation.
 */
export function preserveCyrenzaUserDuringRefresh<T extends SessionWithUser>(session: T): T {
  const sessionUser = session.user[CYRENZA_SESSION_USER_CLAIM] as
    | CyrenzaSessionUser
    | undefined;
  const cyrenzaUser = sessionUser ?? refreshUserContext.getStore();
  if (!cyrenzaUser) return session;

  return {
    ...session,
    user: {
      ...session.user,
      [CYRENZA_SESSION_USER_CLAIM]: cyrenzaUser,
    },
  };
}

export function withCyrenzaRefreshUser<T>(
  user: CyrenzaSessionUser,
  loadToken: () => Promise<T>,
): Promise<T> {
  return refreshUserContext.run(user, loadToken);
}
