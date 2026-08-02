import { AuthBrand } from '@/components/auth/AuthBrand';

const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:3001';
const LOGOUT_TO_LOGIN = `/auth/logout?${new URLSearchParams({
  returnTo: new URL('/login', APP_BASE_URL).toString(),
}).toString()}`;

const MESSAGES: Record<string, { title: string; body: string }> = {
  invitation_invalid: {
    title: 'Invitation unavailable',
    body: 'This invitation link is incomplete or invalid. Ask your firm administrator to send a new invitation.',
  },
  invitation_expired: {
    title: 'Invitation expired',
    body: 'This firm invitation has expired. Ask your firm administrator to send a new invitation.',
  },
  invitation_email_mismatch: {
    title: 'Use the invited account',
    body: 'Sign in with the same work email address that received this firm invitation.',
  },
  sso_unavailable: {
    title: 'Firm sign-in unavailable',
    body: 'Your firm identity provider could not complete sign-in. Contact your firm administrator if the problem continues.',
  },
  account_inactive: {
    title: 'Account unavailable',
    body: 'Your Cyrenza access is inactive. Contact your firm administrator.',
  },
  wrong_firm: {
    title: 'Firm access unavailable',
    body: 'This account is not authorized for the selected Cyrenza firm.',
  },
  identity_conflict: {
    title: 'Account requires attention',
    body: 'This email is already linked to another identity. Contact your firm administrator.',
  },
  service_unavailable: {
    title: 'Sign-in temporarily unavailable',
    body: 'Cyrenza could not verify your firm access. Please try again shortly.',
  },
  access_denied: {
    title: 'Access not granted',
    body: 'Your identity is valid, but you do not currently have access to this Cyrenza firm.',
  },
  provider_error: {
    title: 'Sign-in could not be completed',
    body: 'Your identity provider did not complete the sign-in request. Try again or contact your firm administrator.',
  },
};

type AuthErrorPageProps = {
  searchParams: Promise<{ code?: string }>;
};

export default async function AuthErrorPage({ searchParams }: AuthErrorPageProps) {
  const { code = 'access_denied' } = await searchParams;
  const message = MESSAGES[code] || MESSAGES.access_denied;

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-8">
        <AuthBrand />
        <section className="my-auto py-16">
          <h1 className="text-2xl tracking-[-0.07em]">{message.title}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{message.body}</p>
          <div className="mt-7 flex flex-col gap-3">
          <a className="flex h-11 items-center justify-center rounded-md bg-foreground px-4 text-sm text-background" href="/login">
            Try another account
          </a>
          <a className="text-center text-sm text-muted-foreground hover:text-foreground" href={LOGOUT_TO_LOGIN}>
            Sign out
          </a>
          </div>
        </section>
        <p className="text-xs text-muted-foreground">
          Secure access for Cyrenza firms.
        </p>
      </div>
    </main>
  );
}
