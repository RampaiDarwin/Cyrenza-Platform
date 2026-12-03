import { afterEach, describe, expect, it, vi } from 'vitest';

async function enabledWith(values: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[name];
    else vi.stubEnv(name, value);
  }
  const { localDevSessionEnabled } = await import('@/lib/auth/localDevSession');
  return localDevSessionEnabled();
}

describe('local development session boundary', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('requires an explicit development-only switch and loopback services', async () => {
    await expect(enabledWith({
      NODE_ENV: 'development',
      CYRENZA_LOCAL_DEV_AUTH: 'true',
      APP_BASE_URL: 'http://localhost:3001',
      BACKEND_URL: 'http://127.0.0.1:8000',
    })).resolves.toBe(true);
  });

  it('remains disabled outside development', async () => {
    await expect(enabledWith({
      NODE_ENV: 'production',
      CYRENZA_LOCAL_DEV_AUTH: 'true',
      APP_BASE_URL: 'http://localhost:3001',
      BACKEND_URL: 'http://localhost:8000',
    })).resolves.toBe(false);
  });

  it('remains disabled when either service is not loopback', async () => {
    await expect(enabledWith({
      NODE_ENV: 'development',
      CYRENZA_LOCAL_DEV_AUTH: 'true',
      APP_BASE_URL: 'https://app.cyrenza.com',
      BACKEND_URL: 'http://localhost:8000',
    })).resolves.toBe(false);
    await expect(enabledWith({
      NODE_ENV: 'development',
      CYRENZA_LOCAL_DEV_AUTH: 'true',
      APP_BASE_URL: 'http://localhost:3001',
      BACKEND_URL: 'https://api.cyrenza.com',
    })).resolves.toBe(false);
  });

  it('coalesces concurrent local token requests into one backend call', async () => {
    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('CYRENZA_LOCAL_DEV_AUTH', 'true');
    vi.stubEnv('APP_BASE_URL', 'http://localhost:3001');
    vi.stubEnv('BACKEND_URL', 'http://127.0.0.1:8000');
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ access_token: 'local-token', expires_in: 300 }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const { localDevAuthorizationHeader } = await import('@/lib/auth/localDevSession');
    await expect(Promise.all([
      localDevAuthorizationHeader(),
      localDevAuthorizationHeader(),
      localDevAuthorizationHeader(),
    ])).resolves.toEqual([
      'Bearer local-token',
      'Bearer local-token',
      'Bearer local-token',
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('refreshes a cached development grant once when the backend rejects it', async () => {
    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('CYRENZA_LOCAL_DEV_AUTH', 'true');
    vi.stubEnv('APP_BASE_URL', 'http://localhost:3001');
    vi.stubEnv('BACKEND_URL', 'http://127.0.0.1:8000');
    const response = (status: number, payload: unknown) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => payload,
    });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(200, { access_token: 'stale-token', expires_in: 300 }))
      .mockResolvedValueOnce(response(401, { error: 'Unauthorized' }))
      .mockResolvedValueOnce(response(401, { error: 'Unauthorized' }))
      .mockResolvedValueOnce(response(200, { access_token: 'fresh-token', expires_in: 300 }))
      .mockResolvedValueOnce(response(200, {
        user_id: 'dev-user',
        email: 'dev@cyrenza.com',
        tenant_id: 'dev-tenant',
        role: 'owner',
      }))
      .mockResolvedValueOnce(response(200, [{ workspace_id: 'workspace-1' }]));
    vi.stubGlobal('fetch', fetchMock);

    const { localDevSessionUser } = await import('@/lib/auth/localDevSession');
    await expect(localDevSessionUser()).resolves.toMatchObject({
      user_id: 'dev-user',
      workspace_id: 'workspace-1',
      workspaces: ['workspace-1'],
    });
    expect(fetchMock).toHaveBeenCalledTimes(6);
    expect(fetchMock.mock.calls[4]?.[1]).toMatchObject({
      headers: { authorization: 'Bearer fresh-token' },
    });
  });

  it.each(['token', 'identity'])('reports an unavailable %s request and recovers after the service returns', async (stage) => {
    await enabledWith({
      NODE_ENV: 'development', CYRENZA_LOCAL_DEV_AUTH: 'true',
      APP_BASE_URL: 'http://localhost:3001', BACKEND_URL: 'http://127.0.0.1:8000',
    });
    let offline = true;
    const fetchMock = vi.fn(async (url: URL) => {
      if (offline && (stage === 'token' || url.pathname !== '/v1/auth/dev-token')) {
        throw new TypeError('fetch failed');
      }
      const payload = url.pathname === '/v1/auth/dev-token'
        ? { access_token: 'local-token', expires_in: 300 }
        : url.pathname === '/v1/users/me'
          ? { user_id: 'dev-user', email: 'dev@cyrenza.com', tenant_id: 'dev-tenant' }
          : [{ workspace_id: 'workspace-1' }];
      return { ok: true, status: 200, json: async () => payload };
    });
    vi.stubGlobal('fetch', fetchMock);
    const { localDevSessionUser, LocalDevSessionError } = await import('@/lib/auth/localDevSession');

    await expect(localDevSessionUser()).rejects.toBeInstanceOf(LocalDevSessionError);
    offline = false;
    await expect(localDevSessionUser()).resolves.toMatchObject({ user_id: 'dev-user', workspace_id: 'workspace-1' });
  });
});
