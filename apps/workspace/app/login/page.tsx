import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  authInvitationLoginUrl,
  authLoginUrl,
  safeReturnTo,
} from '@/lib/auth/routing';
import { CYRENZA_SESSION_USER_CLAIM } from '@/lib/auth/session';

type LoginPageProps = {
  searchParams: Promise<{
    returnTo?: string;
    invitation?: string;
    organization?: string;
    organization_name?: string;
    login_hint?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth0.getSession();
  if (session && CYRENZA_SESSION_USER_CLAIM in session.user) {
    redirect('/');
  }
  if (session) {
    redirect('/auth/complete');
  }

  const {
    returnTo,
    invitation,
    organization,
    login_hint: loginHint,
  } = await searchParams;
  if (invitation || organization) {
    if (!invitation || !organization) {
      redirect('/auth/error?code=invitation_invalid');
    }
    redirect(authInvitationLoginUrl(
      invitation,
      organization,
      safeReturnTo(returnTo),
      loginHint,
    ));
  }

  redirect(authLoginUrl(safeReturnTo(returnTo), loginHint));
}
