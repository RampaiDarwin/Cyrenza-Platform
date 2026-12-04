import { expect, test } from '@playwright/test';

for (const outcome of ['older', 'changed', 'denied'] as const) {
  test(`controlled older-work menu: ${outcome}`, async ({ page, request, baseURL }, testInfo) => {
    test.skip(new URL(baseURL!).port !== '3003', 'Use the isolated release frontend.');
    const accounts = await (await request.get('/api/backend/v1/workspaces')).json();
    const workspace = accounts[0].workspace_id;
    expect(workspace).toBe('647f944e-4ad4-4c9b-8992-252ed15a2987');
    const collection = 'controlled-older-work';
    const cursors: Array<string | null> = [];
    let fail = outcome !== 'older';
    let release!: () => void;
    const table = { conversation_id: 'origin', conversation_title: 'Original instruction', message_id: 'table-message', result: {
      result_id: 'table-result', kind: 'presentation', presentation: { kind: 'table', title: 'Same current comparison', reference: { kind: 'tabular', id: 'same-table', title: 'Same current comparison' } },
    } };
    const document = (version: number) => ({ conversation_id: 'origin', conversation_title: 'Original instruction', message_id: `message-${version}`, result: {
      result_id: `document-v${version}`, kind: 'document', document: { artifact_id: `document-v${version}`, title: `Saved recommendation ${version}`, format: 'txt', download_url: `/v1/artifacts/document-v${version}/download`, actions: [] },
    } });
    await page.route('**/api/backend/**', async (route) => {
      const req = route.request(); const url = new URL(req.url()); const path = url.pathname;
      if (!['GET', 'HEAD'].includes(req.method())) throw new Error('Controlled paging must not mutate the release account.');
      if (path.endsWith('/collections/selection')) return route.fulfill({ json: { collection_id: null, source: 'explicit_none' } });
      if (path.endsWith('/collections')) return route.fulfill({ json: [{ id: collection, name: 'CONTROLLED OLDER WORK', workspace_id: workspace, deal_id: null }] });
      if (path.endsWith(`/collections/${collection}`)) return route.fulfill({ json: { id: collection, name: 'CONTROLLED OLDER WORK', workspace_id: workspace, deal_id: null } });
      if (path.endsWith(`/collections/${collection}/files`)) return route.fulfill({ json: { files: [], unavailable_material: false } });
      if (path.endsWith('/conversations')) return route.fulfill({ json: [] });
      if (path.endsWith(`/collections/${collection}/results`)) {
        const cursor = url.searchParams.get('cursor'); cursors.push(cursor);
        if (!cursor) return route.fulfill({ json: { items: [table, document(2)], next_cursor: 'opaque:older+position' } });
        expect(cursor).toBe('opaque:older+position');
        await new Promise<void>((resolve) => { release = resolve; });
        if (fail) return route.fulfill({ status: outcome === 'changed' ? 409 : 403, json: { detail: 'Controlled page failure' } });
        return route.fulfill({ json: { items: [{ ...table, message_id: 'older-reference' }, document(1)], next_cursor: null } });
      }
      return route.continue();
    });
    await page.goto('/home');
    await page.getByRole('button', { name: 'Manage CONTROLLED OLDER WORK', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Files and results', exact: true }).click();
    const menu = page.getByRole('dialog', { name: 'Files and results', exact: true });
    await expect(menu.getByRole('button', { name: 'Open Saved recommendation 2', exact: true })).toBeVisible();
    expect(cursors).toEqual([null]);
    await menu.getByRole('button', { name: 'Load older work', exact: true }).click();
    await expect.poll(() => cursors.length).toBe(2);
    await expect(menu.getByRole('button', { name: 'Loading older work…', exact: true })).toBeDisabled();
    release();
    if (outcome === 'older') {
      await expect(menu.getByRole('button', { name: 'Open Saved recommendation 1', exact: true })).toBeVisible();
      await expect(menu.getByRole('button', { name: 'Open Saved recommendation 2', exact: true })).toBeVisible();
      await expect(menu.getByRole('button', { name: 'Open Same current comparison', exact: true })).toHaveCount(1);
      await expect(menu.getByRole('button', { name: 'Load older work', exact: true })).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath('older-work.png') });
    } else {
      await expect(menu.getByRole('alert')).toContainText(outcome === 'changed' ? 'Saved work has changed' : 'no longer available');
      await expect(menu.getByRole('button', { name: /Open Saved|Open Same/ })).toHaveCount(0);
      await expect(menu).not.toContainText('Saved Assistant results will appear here.');
      if (outcome === 'changed') {
        fail = false;
        await menu.getByRole('button', { name: 'Refresh list', exact: true }).click();
        await expect(menu.getByRole('button', { name: 'Open Saved recommendation 2', exact: true })).toBeVisible();
        expect(cursors).toEqual([null, 'opaque:older+position', null]);
        await expect(menu.getByRole('button', { name: 'Load older work', exact: true })).toBeVisible();
      }
    }
  });
}
