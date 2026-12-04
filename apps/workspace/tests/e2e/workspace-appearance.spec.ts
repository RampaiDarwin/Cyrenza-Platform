import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test.describe(`Workspace surfaces in ${theme}`, () => {
    test.use({ colorScheme: theme });

    test('controlled UI fixture: clean canvas and no bottom fades', async ({ page, baseURL }, testInfo) => {
      test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
      const mutations: string[] = [];
      await page.route('**/api/backend/**', async route => {
        const request = route.request();
        if (!['GET', 'HEAD'].includes(request.method())) {
          mutations.push(request.url());
          return route.abort();
        }
        const path = new URL(request.url()).pathname;
        if (path.endsWith('/users/me')) {
          // Keep each appearance fixture in its requested theme when settings
          // reads the profile. Do not change the demo account's saved preference.
          const response = await route.fetch();
          const profile = await response.json();
          return route.fulfill({ response, json: {
            ...profile, preferences: { ...profile.preferences, theme },
          } });
        }
        if (path.endsWith('/conversations/appearance-fixture/artifacts')) return route.fulfill({ json: [] });
        if (path.endsWith('/conversations/appearance-fixture')) return route.fulfill({ json: {
          conversation_id: 'appearance-fixture', title: 'CONTROLLED APPEARANCE FIXTURE', total_messages: 2,
          messages: [
            { message_id: 'appearance-user', role: 'user', content: 'CONTROLLED UI FIXTURE — inspect the writing surface.', created_at: '2026-09-27T00:00:00Z' },
            { message_id: 'appearance-answer', role: 'assistant', content: 'CONTROLLED UI FIXTURE ONLY.\n\nThe work remains on one clear canvas. ' + 'The supplied evidence is retained with the response. '.repeat(25), created_at: '2026-09-27T00:00:01Z' },
          ],
        } });
        return route.continue();
      });

      await page.goto('/home');
      await expect(page.getByPlaceholder('Give Cyrenza an instruction…', { exact: true })).toBeVisible();
      const canvas = page.locator('.workspace-canvas');
      await expect(canvas).toHaveCSS('background-color', theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)');
      await expect(canvas).toHaveCSS('box-shadow', 'none');
      await expect(page.locator('.conversation-composer')).toHaveCSS('background-color', theme === 'light' ? 'rgb(245, 245, 245)' : 'rgb(33, 33, 33)');
      await expect(page.locator('.conversation-composer')).toHaveCSS('border-radius', '16px');
      await expect(page.locator('.conversation-composer')).toHaveCSS('box-shadow', 'none');
      await expect(page.locator('[class*="bg-gradient-to-t"]')).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath('new-instruction.png') });

      await page.goto('/home?conversation=appearance-fixture');
      await expect(page.locator('.conversation-bubble')).toBeVisible();
      await expect(page.locator('.conversation-composer')).toHaveCSS('border-radius', '16px');
      await expect(page.locator('.conversation-composer')).toHaveCSS('box-shadow', 'none');
      await expect(page.locator('[class*="bg-gradient-to-t"]')).toHaveCount(0);
      await expect(page.locator('.conversation-bubble')).toHaveCSS('border-width', '0px');
      await page.screenshot({ path: testInfo.outputPath('conversation.png') });

      for (const path of ['/deals', '/vault', '/settings']) {
        await page.goto(path);
        await expect(canvas).toBeVisible();
        await expect(canvas).toHaveCSS('background-color', theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)');
        await expect(page.locator('[class*="bg-gradient-to-t"]')).toHaveCount(0);
        if (path === '/settings') {
          await expect(page.getByRole('region', { name: 'Account settings' })).toBeVisible();
          await expect(page.locator('[data-workspace-screen="settings"] input')).toHaveCount(0);
          await expect(page.locator('.workspace-list-card')).toHaveCSS('border-radius', '0px');
          await expect(page.locator('.workspace-list-card')).toHaveCSS('box-shadow', 'none');
          await expect(page.locator('.workspace-list-card')).toHaveCSS('background-color', theme === 'light' ? 'rgb(245, 245, 245)' : 'rgb(33, 33, 33)');
        }
        else await expect(page.getByRole('button', { name: path === '/deals' ? 'Deals' : 'Vault', exact: true }).last()).toBeVisible();
        await page.screenshot({ path: testInfo.outputPath(`${path.slice(1)}.png`) });
      }
      expect(mutations).toEqual([]);
    });
  });
}
