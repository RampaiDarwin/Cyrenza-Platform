import { expect, test } from '@playwright/test';

test('a reopened document shows source changes and withholds revoked content', async ({ page }) => {
  // Browser-only fixtures: intercept reads, never create a conversation, file
  // or workspace in the founder's empty development database.
  let state: 'current' | 'stale' | 'denied' = 'current';
  let viewReads = 0;
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  const document = { artifact_id: 'browser-controlled-draft', title: 'Controlled financing note', format: 'txt',
    filename: 'Controlled financing note.txt', size_bytes: 80, actions: [] };
  await page.route('**/api/backend/v1/conversations/browser-controlled-conversation**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/artifacts')) {
      return route.fulfill({ json: [] });
    }
    return route.fulfill({ json: {
      conversation_id: 'browser-controlled-conversation', title: 'Controlled document inspection',
      messages: [{ message_id: 'browser-controlled-answer', role: 'assistant', content: 'The comparison is available for review.',
        results: [{ result_id: document.artifact_id, kind: 'document', document }], created_at: '2026-09-13T06:00:00Z' }],
      total_messages: 1, pending_user_action: null,
    } });
  });
  await page.route('**/api/backend/v1/artifacts/browser-controlled-draft**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/view')) {
      viewReads++;
      return route.fulfill({ contentType: 'text/plain', body: 'Preserved financing note: annual interest before fees is USD 60,000.' });
    }
    if (state === 'denied') return route.fulfill({ status: 404, json: { detail: 'Document is no longer available.' } });
    return route.fulfill({ json: { ...document, metadata: { is_stale: state === 'stale' } } });
  });
  await page.goto('/home?conversation=browser-controlled-conversation');
  await page.getByTitle('Full view', { exact: true }).click();
  const viewer = page.getByRole('dialog');
  await expect(viewer.getByText('Preserved financing note:', { exact: false })).toBeVisible();
  await expect(viewer.getByRole('status')).toHaveCount(0);
  await page.keyboard.press('Escape');

  state = 'stale';
  await page.getByTitle('Full view', { exact: true }).click();
  await expect(viewer.getByRole('status')).toContainText('Out of date.');
  await expect(viewer.getByText('Preserved financing note:', { exact: false })).toBeVisible();
  await page.keyboard.press('Escape');

  state = 'denied';
  const before = viewReads;
  await page.getByTitle('Full view', { exact: true }).click();
  await expect(viewer.getByText('This document is no longer available to you.', { exact: true })).toBeVisible();
  await expect(viewer.getByRole('button', { name: 'Download', exact: true })).toHaveCount(0);
  await expect(viewer.getByText('Preserved financing note:', { exact: false })).toHaveCount(0);
  expect(viewReads).toBe(before);
  expect(failures).toEqual([]);
});
