import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import { AuthenticatedWorkspace } from './workspace-entry';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ signedIn?: string }>;
}) {
  const { signedIn } = await searchParams;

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
