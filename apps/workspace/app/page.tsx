import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import { authLoginUrl } from '@/lib/auth/routing';
import { localDevSessionEnabled } from '@/lib/auth/localDevSession';

export default async function Home() {
  if (localDevSessionEnabled()) {
    redirect('/home');
  }

  const session = await auth0.getSession();
  if (!session) {
    redirect(authLoginUrl('/'));
  }

  const sessionUser = session.user as typeof session.user & {
    [CYRENZA_SESSION_USER_CLAIM]?: CyrenzaSessionUser;
  };
  const cyrenzaUser = sessionUser[CYRENZA_SESSION_USER_CLAIM];
  if (!cyrenzaUser) {
    redirect('/auth/complete');
  }

  redirect('/home');
}
