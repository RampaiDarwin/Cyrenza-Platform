import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import {
  authLoginUrl,
  identityErrorCode,
  safeReturnTo,
} from '@/lib/auth/routing';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET(request: NextRequest) {
  const returnTo = safeReturnTo(request.nextUrl.searchParams.get('returnTo') || '/');
  const session = await auth0.getSession();
  if (!session) {
    return NextResponse.redirect(new URL(authLoginUrl(returnTo), request.url));
  }

  try {
    const { token } = await auth0.getAccessToken();
    const response = await fetch(`${BACKEND_URL}/v1/users/me`, {
      headers: { authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { detail?: string };
      console.error('[AuthComplete] Cyrenza identity rejected:', {
        status: response.status,
        detail: body.detail || 'No error detail returned',
      });
      const target = new URL('/auth/error', request.url);
      target.searchParams.set(
        'code',
        identityErrorCode(body.detail || '', response.status),
      );
      target.searchParams.set('returnTo', returnTo);
      return NextResponse.redirect(target);
    }

    const user = await response.json() as CyrenzaSessionUser;
    const profile = user.profile || {};
    const displayName = profile.display_name ||
      [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
      user.username || user.email;
    session.user = {
      ...session.user,
      email: user.email || session.user.email,
      name: displayName || session.user.name,
      given_name: profile.first_name || session.user.given_name,
      family_name: profile.last_name || session.user.family_name,
      picture: profile.avatar_url || session.user.picture,
      [CYRENZA_SESSION_USER_CLAIM]: user,
    };
    const destination = new URL(returnTo, request.url);
    if (returnTo === '/') {
      destination.searchParams.set('signedIn', '1');
    }
    const redirect = NextResponse.redirect(destination);
    await auth0.updateSession(request, redirect, session);
    return redirect;
  } catch (error) {
    console.error(
      '[AuthComplete] Cyrenza identity initialization failed:',
      error instanceof Error ? error.message : String(error),
    );
    const target = new URL('/auth/error', request.url);
    target.searchParams.set('code', 'service_unavailable');
    target.searchParams.set('returnTo', returnTo);
    return NextResponse.redirect(target);
  }
}
