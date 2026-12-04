import { it, expect, vi } from 'vitest';
import { buildContentSecurityPolicy } from '../../../security-policy.mjs';
import { officeManifests } from '../../../scripts/office-manifests.mjs';
import { openNativeDialog } from '@/lib/native/dialog';

it('keeps the workspace unframeable; grants only the native route Microsoft framing and the SDK', () => {
  const base = buildContentSecurityPolicy({ nonce: '12345678901234567890123456789012' });
  const native = buildContentSecurityPolicy({ nonce: '12345678901234567890123456789012', native: true });
  expect(base).toContain("frame-ancestors 'none'"); expect(base).not.toContain('appsforoffice');
  expect(native).toContain('https://*.officeapps.live.com'); expect(native).toContain('https://appsforoffice.microsoft.com');
  expect(native).not.toContain('unsafe-eval'); expect(native).toContain("object-src 'none'");
});
it('produces three HTTPS-only, least-purpose manifests without SSO fiction or mailbox sending permission', () => {
  const manifests = officeManifests('https://office.example.test');
  for (const [name, source] of Object.entries(manifests)) {
    const parsed = new DOMParser().parseFromString(source, 'application/xml');
    expect(parsed.querySelector('parsererror'), name).toBeNull();
    expect(source).toContain('https://office.example.test/native');
    expect(source).not.toMatch(/WebApplicationInfo|ReadWriteMailbox|ExecuteFunction|Secret|AccessToken/);
  }
  expect(manifests['outlook.xml']).toContain('<Permissions>ReadItem</Permissions>');
  expect(manifests['excel.xml']).toContain('Workbook'); expect(manifests['word.xml']).toContain('Document');
  for (const origin of ['http://localhost:3001', 'https://example.test/path', 'https://user:pass@example.test', 'https://example.test?token=x']) expect(() => officeManifests(origin)).toThrow();
});
it('auth dialog requires matching origin AND unpredictable state; it never passes tokens', async () => {
  const handlers = new Map<string, (event: Record<string, unknown>) => void>();
  const complete = vi.fn(); const close = vi.fn();
  let opened = '';
  vi.stubGlobal('Office', {
    AsyncResultStatus: { Succeeded: 'succeeded' }, EventType: { DialogMessageReceived: 'message', DialogEventReceived: 'closed' },
    context: { ui: { displayDialogAsync: (url: string, options: unknown, callback: (value: unknown) => void) => {
      opened = url; expect(options).toMatchObject({ displayInIframe: false });
      callback({ status: 'succeeded', value: { close, addEventHandler: (name: string, fn: (event: Record<string, unknown>) => void) => handlers.set(name, fn) } });
    } } },
  });
  await openNativeDialog('/native/auth', complete);
  const state = new URL(opened).searchParams.get('state');
  handlers.get('message')!({ origin: 'https://evil.test', message: JSON.stringify({ state, type: 'cyrenza-session-ready' }) });
  handlers.get('message')!({ origin: window.location.origin, message: JSON.stringify({ state: 'wrong', type: 'cyrenza-session-ready' }) });
  expect(complete).not.toHaveBeenCalled();
  handlers.get('message')!({ origin: window.location.origin, message: JSON.stringify({ state, type: 'cyrenza-session-ready' }) });
  expect(complete).toHaveBeenCalledOnce(); expect(close).toHaveBeenCalledOnce(); expect(opened).not.toMatch(/token|workspace|connector/);
  vi.unstubAllGlobals();
});
