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

/** An expected local service failure that can be retried without rendering a crash. */
export class LocalDevSessionError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'LocalDevSessionError';
  }
}

async function fetchLocalBackend(path: string, init?: RequestInit): Promise<Response> {
  const url = new URL(path, BACKEND_URL);
  try {
    return await fetch(url, {
      ...init,
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
  } catch (cause) {
    throw new LocalDevSessionError(
      `The local Cyrenza service at ${url.origin} cannot be reached. Start the backend service and try again.`,
      { cause },
    );
  }
}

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
    const response = await fetchLocalBackend('/v1/auth/dev-token');
    if (!response.ok) {
      throw new LocalDevSessionError(
        `The local backend did not issue a development session (HTTP ${response.status}). `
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

async function fetchLocalDevIdentity(authorization: string) {
  const headers = { authorization };
  return Promise.all([
    fetchLocalBackend('/v1/users/me', { headers }),
    fetchLocalBackend('/v1/workspaces', { headers }),
  ]);
}

export async function localDevSessionUser(): Promise<CyrenzaSessionUser> {
  let responses = await fetchLocalDevIdentity(await localDevAuthorizationHeader());

  // The backend may restart with a new development signing key while the Next
  // process is still holding its previous short-lived grant. Refresh once on
  // authentication failure so local UI development recovers without requiring
  // a frontend restart.
  if (responses.some((response) => response.status === 401)) {
    cachedGrant = null;
    responses = await fetchLocalDevIdentity(await localDevAuthorizationHeader());
  }

  const [userResponse, workspaceResponse] = responses;

  if (!userResponse.ok || !workspaceResponse.ok) {
    const failures = [
      !userResponse.ok ? `/v1/users/me returned ${userResponse.status}` : null,
      !workspaceResponse.ok ? `/v1/workspaces returned ${workspaceResponse.status}` : null,
    ].filter(Boolean).join('; ');
    throw new LocalDevSessionError(
      `The local Cyrenza development identity could not be initialized (${failures}).`,
    );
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
