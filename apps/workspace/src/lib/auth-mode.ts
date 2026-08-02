export type AuthMode = 'auth0' | 'dev';

export const authMode: AuthMode =
  process.env.NEXT_PUBLIC_AUTH_MODE === 'dev' ? 'dev' : 'auth0';

export const isAuth0Mode = authMode === 'auth0';
export const isDevAuthMode = authMode === 'dev';
