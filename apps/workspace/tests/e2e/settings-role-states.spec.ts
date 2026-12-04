import { expect, test } from '@playwright/test';

test.beforeEach(async ({ baseURL }) => {
  test.skip(new URL(baseURL!).port !== '3003', 'Use the isolated release frontend.');
});

for (const role of ['member', 'admin', 'owner']) {
  test(`controlled ${role} firm access and pending deletion controls`, async ({ page }, testInfo) => {
    let reads = 0;
    const writes: string[] = [];
    await page.route('**/api/backend/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (route.request().method() !== 'GET') { writes.push(path); return route.abort(); }
      if (path.endsWith('/org/users')) { reads++; return route.fulfill({ json: [
        { user_id: 'maya', email: 'maya@example.test', profile: { first_name: 'Maya', last_name: 'Fixture' }, role: 'member', status: 'active' },
        { user_id: 'departing', email: 'departing@example.test', profile: { first_name: 'Departing', last_name: 'Fixture' }, role: 'member', status: 'deletion_pending' },
      ] }); }
      if (path.endsWith('/org/invitations')) { reads++; return route.fulfill({ json: [] }); }
      return route.abort();
    });
    await page.goto(`/dev-ui-fixture?surface=settings&role=${role}&section=access`);
    await expect(page.getByText(/Controlled settings fixture/)).toBeVisible();
    if (role === 'member') {
      await expect(page.getByRole('region', { name: 'Firm access', exact: true }).getByRole('alert')).toContainText('Only your firm’s administrators');
      await expect(page.getByRole('button', { name: 'Invite colleague' })).toHaveCount(0);
      expect(reads).toBe(0);
    } else {
      await expect(page.getByText('Account deletion requested', { exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Edit access for Departing Fixture' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Edit access for Maya Fixture', exact: true }).click();
      const edit = page.getByRole('dialog', { name: 'Edit firm access', exact: true });
      await expect(edit.getByRole('button', { name: 'Suspend access', exact: true })).toBeVisible();
      for (const label of ['Make administrator', 'Transfer ownership']) {
        if (role === 'owner') await expect(edit.getByRole('button', { name: label, exact: true })).toBeVisible();
        else await expect(edit.getByRole('button', { name: label, exact: true })).toHaveCount(0);
      }
      await page.screenshot({ path: testInfo.outputPath('role-access.png') });
    }
    expect(writes).toEqual([]);
  });
}

test('controlled invitation is not sent before confirmation or after failure', async ({ page }) => {
  let allow = false;
  let release!: () => void;
  let requests = 0;
  await page.route('**/api/backend/**', async (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (path.endsWith('/org/users')) return route.fulfill({ json: [] });
    if (path.endsWith('/org/invitations') && request.method() === 'GET') return route.fulfill({ json: [] });
    if (path.endsWith('/org/invitations') && request.method() === 'POST') {
      requests++;
      expect(request.postDataJSON()).toEqual({ email: 'invite@example.test', role: 'member' });
      await new Promise<void>((resolve) => { release = resolve; });
      return route.fulfill(allow ? { json: { invitation_id: 'controlled-invitation', status: 'pending' } }
        : { status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled invitation failure' } } });
    }
    return route.abort();
  });
  await page.goto('/dev-ui-fixture?surface=settings&role=admin&section=access');
  await page.getByRole('button', { name: 'Invite colleague', exact: true }).click();
  await page.getByLabel('Work email', { exact: true }).fill('invite@example.test');
  await page.getByRole('button', { name: 'Send invitation', exact: true }).click();
  await expect.poll(() => requests).toBe(1);
  await expect(page.getByRole('button', { name: 'Sending…', exact: true })).toBeDisabled();
  await expect(page.getByText('Invitation sent to invite@example.test.', { exact: true })).toHaveCount(0);
  release();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Controlled invitation failure');
  await expect(page.getByText('Invitation sent to invite@example.test.', { exact: true })).toHaveCount(0);
  allow = true;
  await page.getByRole('button', { name: 'Send invitation', exact: true }).click();
  await expect.poll(() => requests).toBe(2);
  release();
  await expect(page.getByText('Invitation sent to invite@example.test.', { exact: true })).toBeVisible();
});

test('controlled account retention remains a pending request with no deletion success', async ({ page }, testInfo) => {
  let pending = false;
  await page.route('**/api/backend/**', (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (path.endsWith('/users/me/deletion-status')) return route.fulfill({ json: { status: pending ? 'deletion_pending' : 'active' } });
    if (path.endsWith('/users/me') && request.method() === 'GET') return route.fulfill({ json: { user_id: 'controlled-actor', email: 'fixture@example.test', role: 'member', status: 'active',
      profile: { first_name: 'Controlled', last_name: 'Professional' }, preferences: {} } });
    if (path.endsWith('/users/me/request-deletion') && request.method() === 'POST') {
      pending = true;
      return route.fulfill({ json: { status: 'already_pending', message: 'Deletion remains deferred while required firm records are retained.', purge_date: null } });
    }
    return route.abort();
  });
  await page.goto('/dev-ui-fixture?surface=settings&role=member&section=account');
  await page.getByRole('button', { name: 'Edit privacy and data', exact: true }).click();
  await page.getByRole('button', { name: 'Delete my account', exact: true }).click();
  await page.getByRole('button', { name: 'Schedule deletion', exact: true }).click();
  await expect(page.getByText('Deletion remains deferred while required firm records are retained.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Edit privacy and data', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Privacy and data', exact: true })).toContainText('Deletion pending');
  await expect(page.getByText('Account deleted', { exact: true })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('retention-deferred.png') });
});

test('controlled connector disconnect and OAuth error retain truthful state', async ({ page }, testInfo) => {
  let configured = true;
  let allow = false;
  let calls = 0;
  let release!: () => void;
  await page.route('**/api/backend/**', async (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    if (path.endsWith('/connectors/available')) return route.fulfill({ json: { connectors: [{ connector_type: 'google_drive', display_name: 'Google Drive', auth_method: 'oauth2', capability: 'files' }] } });
    if (path.endsWith('/connectors') && request.method() === 'GET') return route.fulfill({ json: { connectors: configured
      ? [{ id: 'controlled-drive', connector_type: 'google_drive', display_name: 'Google Drive', is_active: true, workspace_id: 'controlled-settings-account' }] : [] } });
    if (path.endsWith('/connectors/controlled-drive') && request.method() === 'DELETE') {
      calls++;
      await new Promise<void>((resolve) => { release = resolve; });
      if (!allow) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled disconnect failure' } } });
      configured = false; return route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  await page.goto('/dev-ui-fixture?surface=settings&role=member&section=connections');
  await page.getByRole('button', { name: 'Disconnect', exact: true }).click();
  await expect.poll(() => calls).toBe(1);
  await expect(page.getByRole('button', { name: 'Disconnecting…', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Connect', exact: true })).toHaveCount(0);
  release();
  await expect(page.getByText('Controlled disconnect failure', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Disconnect', exact: true })).toBeVisible();
  allow = true;
  await page.getByRole('button', { name: 'Disconnect', exact: true }).click();
  await expect.poll(() => calls).toBe(2); release();
  await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new MessageEvent('message', { origin: window.location.origin,
    data: { type: 'cyrenza:connector_error', error: 'Controlled provider denied authorization' } })));
  await expect(page.getByText('Controlled provider denied authorization', { exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('connector-failure.png') });
});

for (const role of ['member', 'admin']) {
  test(`controlled ${role} Standard review preserves its authority boundary`, async ({ page }, testInfo) => {
    let decisions = 0;
    let allow = false;
    let approved = false;
    const unexpected: string[] = [];
    await page.route('**/api/backend/**', (route) => {
      const request = route.request(); const path = new URL(request.url()).pathname;
      if (path.endsWith('/firm-intelligence/standard-candidates') && request.method() === 'GET') return route.fulfill({ json: {
        candidates: [{ candidate_id: 'controlled-standard', title: 'CONTROLLED proposed operating rule', status: approved ? 'approved' : 'proposed',
          rationale: 'Synthetic proposal for testing review only.', proposed_rule: { description: 'Controlled proposed requirement.' } }], has_more: false,
      } });
      if (path.endsWith('/standard-candidates/controlled-standard/decision') && request.method() === 'POST') {
        decisions++; expect(request.postDataJSON()).toEqual({ decision: 'approved', note: 'Controlled review note' });
        if (!allow) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled review failure' } } });
        approved = true; return route.fulfill({ json: {} });
      }
      unexpected.push(path); return route.abort();
    });
    await page.goto(`/dev-ui-fixture?surface=settings&role=${role}&section=standards`);
    if (role === 'member') {
      await expect(page.getByText(/An authorized firm administrator/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Approve proposal', exact: true })).toHaveCount(0);
    } else {
      await page.getByRole('button', { name: /CONTROLLED proposed operating rule/ }).click();
      await page.getByLabel('Review note', { exact: true }).fill('Controlled review note');
      await page.getByRole('button', { name: 'Approve proposal', exact: true }).click();
      expect(decisions).toBe(0);
      const confirmation = page.getByRole('dialog', { name: 'Approve this proposal?', exact: true });
      await expect(confirmation).toContainText('does not activate firm policy');
      await confirmation.getByRole('button', { name: 'Record review', exact: true }).click();
      await expect(confirmation.getByRole('alert')).toContainText('Controlled review failure');
      allow = true;
      await confirmation.getByRole('button', { name: 'Record review', exact: true }).click();
      await expect(confirmation).toHaveCount(0);
      await expect(page.getByText('Reviewed — not yet published', { exact: true })).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath('review-recorded.png') });
      expect(decisions).toBe(2);
    }
    expect(unexpected).toEqual([]);
  });
}
