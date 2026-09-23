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
});
