import { expect, test } from '@playwright/test';

test('production nonce protects scripts without breaking server rendering and hydration', async ({ page, request }) => {
  test.skip(process.env.CYRENZA_E2E_PRODUCTION_CSP !== '1', 'Requires a local production build; never a hosted deployment.');
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  // Simulate an untrusted parser-inserted script in returned HTML. Using
  // page.evaluate to insert it would inherit trusted-script execution under
  // strict-dynamic and would not represent this injection boundary.
  await page.route('**/auth/error?code=access_denied', async (route) => {
    const original = await route.fetch();
    const html = await original.text();
    await route.fulfill({ response: original, body: html.replace('</head>',
      '<script id="unapproved-test-script">document.documentElement.dataset.unapprovedScript = "executed";</script></head>') });
  });
  const response = await page.goto('/auth/error?code=access_denied');
  expect(response?.status()).toBe(200);
  const policy = response?.headers()['content-security-policy'] ?? '';
  expect(policy).not.toMatch(/localhost|127\.0\.0\.1|devtunnels|unsafe-eval/);
  const scriptPolicy = policy.split(';').find((part) => part.trim().startsWith('script-src')) ?? '';
  expect(scriptPolicy).not.toContain('unsafe-inline');
  const nonce = scriptPolicy.match(/'nonce-([^']+)'/)?.[1];
  expect(nonce).toBeTruthy();
  await expect(page.getByRole('heading', { name: 'Access not granted' })).toBeVisible();
  await page.waitForFunction(() => document.documentElement.classList.contains('light') || document.documentElement.classList.contains('dark'));
  const scriptNonces = await page.locator('script:not([src]):not(#unapproved-test-script)').evaluateAll((scripts) => scripts.map((script) => (script as HTMLScriptElement).nonce));
  expect(scriptNonces.length).toBeGreaterThan(0);
  expect(scriptNonces.every((value) => value === nonce)).toBe(true);
  expect(await page.getAttribute('html', 'data-unapproved-script')).toBeNull();
  expect(failures).toEqual([]);
  const second = await request.get('/auth/error?code=access_denied');
  expect(second.headers()['content-security-policy']).not.toEqual(policy);
  await expect(page.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', /^\/auth\/login/);
  if (process.env.CYRENZA_E2E_CHECK_IDENTITY_REDIRECT === '1') {
    const login = await request.get('/auth/login', { maxRedirects: 0 });
    expect([302, 303, 307]).toContain(login.status());
    expect(login.headers()['location']).toMatch(/^https:\/\//);
  }
});
