import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import {
  localDevSessionEnabled,
  localDevSessionUser,
  LocalDevSessionError,
} from '@/lib/auth/localDevSession';
import { LocalWorkspaceUnavailable } from '@/components/workspace/LocalWorkspaceUnavailable';
import { authLoginUrl } from '@/lib/auth/routing';
import { PersistentAuthenticatedWorkspace } from '../workspace-entry';

export default async function PersistentWorkspaceLayout({
  children: _children,
}: {
  children: React.ReactNode;
}) {
  if (localDevSessionEnabled()) {
    let user: CyrenzaSessionUser;
    try {
      user = await localDevSessionUser();
    } catch (error) {
      if (!(error instanceof LocalDevSessionError)) throw error;
      return <LocalWorkspaceUnavailable message={error.message} />;
    }
    return <PersistentAuthenticatedWorkspace user={user} />;
  }

  const session = await auth0.getSession();
  if (!session) {
    redirect(authLoginUrl('/home'));
  }

  const sessionUser = session.user as typeof session.user & {
    [CYRENZA_SESSION_USER_CLAIM]?: CyrenzaSessionUser;
  };
  const cyrenzaUser = sessionUser[CYRENZA_SESSION_USER_CLAIM];
  if (!cyrenzaUser) {
    redirect('/auth/complete');
  }

  return <PersistentAuthenticatedWorkspace user={cyrenzaUser} />;
}
