import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import { isDevAuthMode } from '@/lib/auth-mode';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import { AuthenticatedWorkspace, DevWorkspace } from './workspace-entry';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ signedIn?: string }>;
}) {
  const { signedIn } = await searchParams;

  if (isDevAuthMode) {
    return <DevWorkspace />;
  }

  const session = await auth0.getSession();
  if (!session) {
    redirect('/login');
  }

  const sessionUser = session.user as typeof session.user & {
    [CYRENZA_SESSION_USER_CLAIM]?: CyrenzaSessionUser;
  };
  const cyrenzaUser = sessionUser[CYRENZA_SESSION_USER_CLAIM];
  if (!cyrenzaUser) {
    redirect('/auth/complete');
  }

  return <AuthenticatedWorkspace user={cyrenzaUser} startOnHome={signedIn === '1'} />;
}
