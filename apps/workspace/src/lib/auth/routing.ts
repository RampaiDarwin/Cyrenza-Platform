export function safeReturnTo(value?: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

export function identityErrorCode(detail: string, status: number): string {
  const normalized = detail.toLowerCase();
  if (normalized.includes('inactive')) return 'account_inactive';
  if (normalized.includes('organization') || normalized.includes('firm')) return 'wrong_firm';
  if (status >= 500) return 'service_unavailable';
  if (status === 409) return 'identity_conflict';
  return 'access_denied';
}

export function authLoginUrl(
  returnTo: string,
  loginHint?: string,
): string {
  const params = new URLSearchParams({
    returnTo: safeReturnTo(returnTo),
  });
  if (loginHint) params.set('login_hint', loginHint.trim());
  return `/auth/login?${params.toString()}`;
}

export function authInvitationLoginUrl(
  invitation: string,
  organization: string,
  returnTo: string,
  loginHint?: string,
): string {
  const params = new URLSearchParams({
    invitation,
    organization,
    returnTo: safeReturnTo(returnTo),
  });
  if (loginHint) params.set('login_hint', loginHint.trim());
  return `/auth/login?${params.toString()}`;
}
