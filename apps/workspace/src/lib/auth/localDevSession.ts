import type { CyrenzaSessionUser } from './session';

type DevTokenResponse = {
  access_token: string;
  expires_in: number;
};

type WorkspaceListResponse = Array<{ workspace_id: string }>;

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';
const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:3001';

let cachedGrant: { token: string; expiresAt: number } | null = null;
let grantFlight: Promise<string> | null = null;

function isLoopbackUrl(value: string): boolean {
  try {
    const hostname = new URL(value).hostname;
    return ['localhost', '127.0.0.1', '::1'].includes(hostname);
  } catch {
    return false;
  }
}

/**
 * Local preview authentication is an explicit developer capability, never a
 * fallback. It is available only in a development Next.js process talking to
 * loopback application and backend URLs.
 */
export function localDevSessionEnabled(): boolean {
  return process.env.NODE_ENV === 'development'
    && process.env.CYRENZA_LOCAL_DEV_AUTH === 'true'
    && isLoopbackUrl(APP_BASE_URL)
    && isLoopbackUrl(BACKEND_URL);
}

async function localDevAccessToken(): Promise<string> {
  if (!localDevSessionEnabled()) {
    throw new Error('Local Cyrenza development authentication is disabled.');
  }

  if (cachedGrant && cachedGrant.expiresAt > Date.now() + 30_000) {
    return cachedGrant.token;
  }

  if (grantFlight) return grantFlight;

  grantFlight = (async () => {
    const response = await fetch(new URL('/v1/auth/dev-token', BACKEND_URL), {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error(
        'The local backend did not issue a development session. '
        + 'Run it with ENVIRONMENT=development, AUTH_PROVIDER=local and ALLOW_DEV_AUTH=true.',
      );
    }

    const grant = await response.json() as DevTokenResponse;
    cachedGrant = {
      token: grant.access_token,
      expiresAt: Date.now() + Math.max(grant.expires_in, 60) * 1000,
    };
    return cachedGrant.token;
  })();

  try {
    return await grantFlight;
  } finally {
    grantFlight = null;
  }
}

export async function localDevAuthorizationHeader(): Promise<string> {
  return `Bearer ${await localDevAccessToken()}`;
}

export async function localDevSessionUser(): Promise<CyrenzaSessionUser> {
  const authorization = await localDevAuthorizationHeader();
  const headers = { authorization };
  const [userResponse, workspaceResponse] = await Promise.all([
    fetch(new URL('/v1/users/me', BACKEND_URL), { headers, cache: 'no-store' }),
    fetch(new URL('/v1/workspaces', BACKEND_URL), { headers, cache: 'no-store' }),
  ]);

  if (!userResponse.ok || !workspaceResponse.ok) {
    throw new Error('The local Cyrenza development identity could not be initialized.');
  }

  const user = await userResponse.json() as CyrenzaSessionUser;
  const workspacePayload = await workspaceResponse.json() as WorkspaceListResponse;
  const workspaces = workspacePayload.map(
    (workspace) => workspace.workspace_id,
  );
  return {
    ...user,
    workspaces,
    workspace_id: workspaces[0],
  };
}
