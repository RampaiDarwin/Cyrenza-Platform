import { expect, test } from '@playwright/test';

for (const scenario of [{ theme: 'light', width: 1280 }, { theme: 'dark', width: 1280 }, { theme: 'light', width: 390 }] as const) {
  test.describe(`Listing menus ${scenario.theme} ${scenario.width}`, () => {
    test.use({ colorScheme: scenario.theme, viewport: { width: scenario.width, height: 950 } });

    test('controlled fixtures: listing cards, cancellable edits and confirmed access changes', async ({ page, baseURL }, testInfo) => {
      test.skip(new URL(baseURL!).port !== '3002', 'Use only the isolated demo frontend.');
      // All changes below are fulfilled in the browser. They never rename the
      // demo user, send an invitation, or alter real permissions.
      let firstName = 'Fixture';
      let status = 'active';
      let failSave = true;
      let failAccess = true;
      let invitationPending = true;
      const profileWrites: unknown[] = [];
      const accessWrites: unknown[] = [];
      const invitations: unknown[] = [];
      const unexpected: string[] = [];
      await page.route('**/api/backend/**', async route => {
        const request = route.request();
        const path = new URL(request.url()).pathname;
        if (path.endsWith('/users/me')) {
          if (request.method() === 'PUT') {
            const payload = request.postDataJSON();
            profileWrites.push(payload);
            if (failSave) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled save failure' } } });
            firstName = payload.profile.first_name;
          }
          return route.fulfill({ json: {
            user_id: 'dev-user', tenant_id: 'dev-tenant', role: 'owner', status: 'active', email: 'fixture@example.test',
            profile: { first_name: firstName, last_name: 'Professional' }, preferences: { theme: scenario.theme },
          } });
        }
        if (path.endsWith('/users/me/deletion-status')) return route.fulfill({ json: { status: 'active' } });
        if (path.endsWith('/org/users/fixture-colleague/status')) {
          expect(request.method()).toBe('PATCH');
          accessWrites.push(request.postDataJSON());
          if (failAccess) return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Controlled access failure' } } });
          status = request.postDataJSON().status;
          return route.fulfill({ json: { status } });
        }
        if (path.endsWith('/org/users')) return route.fulfill({ json: [
          { user_id: 'dev-user', email: 'fixture@example.test', profile: { first_name: 'Fixture', last_name: 'Professional' }, role: 'owner', status: 'active' },
          { user_id: 'fixture-colleague', email: 'maya@example.test', profile: { first_name: 'Maya', last_name: 'Fixture' }, role: 'member', status },
        ] });
        if (path.endsWith('/org/invitations/fixture-invitation')) {
          expect(request.method()).toBe('DELETE');
          invitationPending = false;
          return route.fulfill({ status: 204 });
        }
        if (path.endsWith('/org/invitations')) {
          if (request.method() === 'POST') {
            invitations.push(request.postDataJSON());
            return route.fulfill({ json: { invitation_id: 'new-fixture', status: 'pending' } });
          }
          return route.fulfill({ json: invitationPending ? [{ invitation_id: 'fixture-invitation', email: 'pending@example.test', role: 'member', status: 'pending' }] : [] });
        }
        if (!['GET', 'HEAD'].includes(request.method())) { unexpected.push(request.url()); return route.abort(); }
        return route.continue();
      });

      // Use the actual empty-state card as the layout/style reference, rather
      // than accepting a newly invented card treatment.
      await page.goto('/firm-intelligence');
      const empty = page.getByRole('heading', { name: 'No published Standards', exact: true });
      await expect(empty).toBeVisible();
      const reference = await empty.evaluate(element => {
        const card = element.parentElement!;
        const rect = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        return { x: rect.x, width: rect.width, background: style.backgroundColor,
          border: style.borderColor, radius: style.borderRadius, shadow: style.boxShadow };
      });
      await page.screenshot({ path: testInfo.outputPath('reference-empty-state.png') });
      await page.goto('/settings');
      const card = page.getByRole('region', { name: 'Account settings', exact: true });
      await expect(card).toBeVisible();
      await expect(card.getByRole('textbox')).toHaveCount(0);
      await expect(card).toHaveCSS('border-radius', '0px');
      await expect(card).toHaveCSS('box-shadow', 'none');
      await expect(card).toHaveCSS('background-color', scenario.theme === 'light' ? 'rgb(245, 245, 245)' : 'rgb(33, 33, 33)');
      const dividerColor = await card.locator('.workspace-list-row').nth(1).evaluate(element => getComputedStyle(element).borderTopColor);
      expect(await card.evaluate(element => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { x: rect.x, width: rect.width, background: style.backgroundColor,
          border: style.borderColor, radius: style.borderRadius, shadow: style.boxShadow };
      })).toEqual(reference);
      const settingLayout = await card.locator('.workspace-list-row').first().evaluate(row => {
        const label = row.querySelector('.workspace-list-label')!.getBoundingClientRect();
        const value = row.querySelector('.workspace-list-value')!.getBoundingClientRect();
        const action = row.querySelector('.workspace-list-action')!.getBoundingClientRect();
        return { labelRight: label.right, labelBottom: label.bottom, valueLeft: value.left, valueTop: value.top, valueRight: value.right, actionLeft: action.left };
      });
      if (scenario.width >= 1280) {
        expect(settingLayout.valueLeft - settingLayout.labelRight).toBeGreaterThanOrEqual(24);
        expect(settingLayout.actionLeft - settingLayout.valueRight).toBeGreaterThanOrEqual(24);
      } else expect(settingLayout.valueTop - settingLayout.labelBottom).toBeGreaterThanOrEqual(8);
      await page.screenshot({ path: testInfo.outputPath('settings-list.png') });

      await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
      const profileMenu = page.getByRole('dialog', { name: 'Edit profile', exact: true });
      await expect(profileMenu).toBeVisible();
      await expect(profileMenu.getByLabel('Email', { exact: true })).toHaveAttribute('readonly');
      const box = await profileMenu.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(scenario.width);
      const firstField = await profileMenu.getByLabel('First name', { exact: true }).boundingBox();
      const lastField = await profileMenu.getByLabel('Last name', { exact: true }).boundingBox();
      expect(lastField!.x).toBe(firstField!.x);
      expect(lastField!.y - firstField!.y - firstField!.height).toBeGreaterThanOrEqual(24);
      await page.screenshot({ path: testInfo.outputPath('edit-profile.png') });
      await profileMenu.getByLabel('First name', { exact: true }).fill('Discarded');
      await profileMenu.getByRole('button', { name: 'Cancel', exact: true }).click();
      expect(profileWrites).toEqual([]);
      await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
      await expect(profileMenu.getByLabel('First name', { exact: true })).toHaveValue('Fixture');
      await profileMenu.getByLabel('First name', { exact: true }).fill('Revised fixture');
      await profileMenu.getByRole('button', { name: 'Save Profile', exact: true }).click();
      await expect(profileMenu.getByRole('alert')).toContainText('Controlled save failure');
      await expect(profileMenu.getByLabel('First name', { exact: true })).toHaveValue('Revised fixture');
      failSave = false;
      await profileMenu.getByRole('button', { name: 'Save Profile', exact: true }).click();
      await expect(profileMenu).toHaveCount(0);
      await expect(card).toContainText('Revised fixture Professional');

      await page.getByRole('button', { name: 'Edit appearance', exact: true }).click();
      const appearance = page.getByRole('dialog', { name: 'Edit appearance', exact: true });
      await appearance.getByRole('button', { name: scenario.theme === 'light' ? 'dark' : 'light', exact: true }).click();
      await appearance.getByRole('button', { name: 'Cancel', exact: true }).click();
      expect(profileWrites).toHaveLength(2);
      await page.getByRole('button', { name: 'Edit privacy and data', exact: true }).click();
      await expect(page.getByRole('dialog', { name: 'Privacy and data', exact: true }).getByText(/Firm ownership must be transferred/)).toBeVisible();
      await page.keyboard.press('Escape');

      await page.goto('/settings/people');
      const people = page.getByRole('region', { name: 'Firm access', exact: true });
      await expect(people).toContainText('Maya Fixture');
      await expect(people.getByRole('textbox')).toHaveCount(0);
      await expect(people.getByRole('button', { name: 'Suspend access', exact: true })).toHaveCount(0);
      await expect(people).toHaveCSS('border-radius', '0px');
      await expect(people.locator('.workspace-list-divided').first()).toHaveCSS('border-top-width', '1px');
      await expect(people.locator('.workspace-list-divided').first()).toHaveCSS('border-top-color', dividerColor);
      await expect(people.getByRole('button', { name: 'Edit access for Maya Fixture', exact: true })).toBeVisible();
      const member = people.locator('.workspace-person-row').first();
      await expect(member.locator('.workspace-person-identity')).toContainText('fixture@example.test');
      await expect(member.locator('.workspace-person-identity')).not.toContainText('Firm owner');
      await expect(member.locator('dl')).toContainText('Role');
      await expect(member.locator('dl')).toContainText('Access');
      const personLayout = await member.evaluate(row => {
        const identity = row.querySelector('.workspace-person-identity')!.getBoundingClientRect();
        const details = row.querySelector('.workspace-person-details')!.getBoundingClientRect();
        return { identityRight: identity.right, identityBottom: identity.bottom, detailsLeft: details.left, detailsTop: details.top };
      });
      if (scenario.width >= 1280) expect(personLayout.detailsLeft - personLayout.identityRight).toBeGreaterThanOrEqual(24);
      else expect(personLayout.detailsTop - personLayout.identityBottom).toBeGreaterThanOrEqual(16);
      expect(await people.evaluate(element => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { x: rect.x, width: rect.width, background: style.backgroundColor,
          border: style.borderColor, radius: style.borderRadius, shadow: style.boxShadow };
      })).toEqual(reference);
      await page.screenshot({ path: testInfo.outputPath('firm-access-list.png'), animations: 'disabled' });
      await page.getByRole('button', { name: 'Edit access for Maya Fixture', exact: true }).click();
      const editAccess = page.getByRole('dialog', { name: 'Edit firm access', exact: true });
      await expect(editAccess).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath('edit-firm-access.png') });
      await editAccess.getByRole('button', { name: 'Suspend access', exact: true }).click();
      const confirm = page.getByRole('dialog', { name: 'Change firm access?', exact: true });
      await expect(confirm).toContainText('retained work is not deleted');
      expect(accessWrites).toEqual([]);
      await confirm.getByRole('button', { name: 'Confirm change', exact: true }).click();
      await expect(confirm.getByRole('alert')).toContainText('Controlled access failure');
      failAccess = false;
      await confirm.getByRole('button', { name: 'Confirm change', exact: true }).click();
      await expect(confirm).toHaveCount(0);
      await expect(people).toContainText('Suspended');
      expect(accessWrites).toEqual([{ status: 'suspended' }, { status: 'suspended' }]);

      await page.getByRole('button', { name: 'Invite colleague', exact: true }).click();
      const invite = page.getByRole('dialog', { name: 'Invite colleague', exact: true });
      await invite.getByLabel('Work email', { exact: true }).fill('new@example.test');
      await invite.getByRole('button', { name: 'Send invitation', exact: true }).click();
      await expect(invite).toHaveCount(0);
      expect(invitations).toEqual([{ email: 'new@example.test', role: 'member' }]);
      await page.getByRole('button', { name: 'Edit invitation for pending@example.test', exact: true }).click();
      await page.getByRole('dialog', { name: 'Edit invitation', exact: true }).getByRole('button', { name: 'Cancel invitation', exact: true }).click();
      await expect(people).not.toContainText('pending@example.test');
      expect(unexpected).toEqual([]);
    });
  });
}
