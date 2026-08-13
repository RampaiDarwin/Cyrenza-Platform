import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import { authLoginUrl } from '@/lib/auth/routing';
import { PersistentAuthenticatedWorkspace } from '../workspace-entry';

export default async function PersistentWorkspaceLayout({
  children: _children,
}: {
  children: React.ReactNode;
}) {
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
