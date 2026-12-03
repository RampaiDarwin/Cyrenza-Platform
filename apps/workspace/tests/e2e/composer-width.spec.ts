import { expect, test, type Page } from '@playwright/test';

async function expectComposerWidth(page: Page, placeholder: string) {
  const input = page.getByPlaceholder(placeholder, { exact: true });
  await expect(input).toBeVisible();
  await expect.poll(async () => input.evaluate((element) => {
    const box = element.closest('.border')!.getBoundingClientRect();
    const canvas = element.closest('[data-workspace-screen="session"]')!.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return {
      widthError: Math.round(Math.abs(box.width - Math.min(42 * rem, canvas.width - 32))),
      centerError: Math.round(Math.abs(box.x + box.width / 2 - canvas.x - canvas.width / 2)),
    };
  })).toEqual({ widthError: 0, centerError: 0 });
}

for (const width of [1600, 1280, 390]) {
  test(`composer stays centered at 42rem or available width (${width}px viewport)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    // Browser-only conversation fixture: never send an instruction or seed data.
    await page.route('**/api/backend/v1/conversations/composer-width-check?*', (route) => route.fulfill({ json: {
      conversation_id: 'composer-width-check', title: 'Composer width check', total_messages: 1,
      messages: [{ message_id: 'width-message', role: 'user', content: 'A browser-only layout check.', created_at: '2026-09-21T00:00:00Z' }],
    } }));
    await page.goto('/home');
    await expect(page.getByPlaceholder('Give Cyrenza an instruction…', { exact: true })).toBeVisible();
    if (await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).isVisible()) {
      await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
    }
    await expectComposerWidth(page, 'Give Cyrenza an instruction…');
    if (width >= 1280) {
      await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click();
      await expectComposerWidth(page, 'Give Cyrenza an instruction…');
    }
    await page.goto('/home?conversation=composer-width-check');
    await expectComposerWidth(page, 'Continue conversation...');
    if (width >= 1280) {
      await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
      await expectComposerWidth(page, 'Continue conversation...');
    }
  });
}
