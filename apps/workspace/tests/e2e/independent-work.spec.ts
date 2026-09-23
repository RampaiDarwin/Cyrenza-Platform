import { expect, test, type APIRequestContext } from '@playwright/test';

type ApiRequest = APIRequestContext;

async function api<T>(
  request: ApiRequest,
  method: string,
  path: string,
  data?: unknown,
): Promise<T> {
  const response = await request.fetch(`/api/backend/v1${path}`, {
    method,
    data,
    headers: data === undefined ? undefined : { 'content-type': 'application/json' },
  });
  if (!response.ok()) {
    throw new Error(`${method} ${path}: ${await response.text()}`);
  }
  return response.json() as Promise<T>;
}

test('Vault evidence becomes independent Work without fabricating a Deal', async ({ page, request }) => {
  test.setTimeout(120_000);
  const stamp = Date.now();
  const title = `Independent lender comparison ${stamp}`;
  const filename = `lender-proposal-${stamp}.txt`;
  const workspaces = await api<Array<{ workspace_id: string }>>(request, 'GET', '/workspaces');
  expect(workspaces.length).toBeGreaterThan(0);
  const workspaceId = workspaces[0].workspace_id;
  const user = await api<{ user_id: string }>(request, 'GET', '/users/me');

  const uploadResponse = await request.post(
    `/api/backend/v1/vault/upload?workspace_id=${encodeURIComponent(workspaceId)}`,
    {
      multipart: {
        file: {
          name: filename,
          mimeType: 'text/plain',
          buffer: Buffer.from([
            'Lender: Meridian Credit',
            'Loan amount: USD 24,000,000',
            'Interest rate: 7.15%',
            'Term: 60 months',
          ].join('\n')),
        },
      },
    },
  );
  expect(uploadResponse.ok(), await uploadResponse.text()).toBeTruthy();
  const vaultFile = await uploadResponse.json() as { file_id: string };

  await expect.poll(async () => {
    const file = await api<{ status: string; indexing_status: string }>(
      request,
      'GET',
      `/vault/files/${vaultFile.file_id}`,
    );
    return `${file.status}:${file.indexing_status}`;
  }, { timeout: 30_000 }).toBe('ready:indexed');

  const created = await api<{
    professional_work: {
      professional_work_id: string;
      deal_context_id: string | null;
    };
  }>(request, 'POST', '/professional-work', {
    workspace_id: workspaceId,
    assignment_type: 'structured_evidence_review',
    title,
    purpose: 'Compare the admitted lender evidence and preserve exact sources.',
    instructions: 'Establish the material financing terms in a source-connected schedule.',
    subjects: [{ subject_type: 'document', subject_id: vaultFile.file_id, role: 'primary' }],
    evidence: [{
      vault_file_id: vaultFile.file_id,
      role: 'primary',
      declared_document_kind: 'term_sheet',
    }],
    expected_outputs: ['Lender comparison'],
    responsibility_manifest: {
      cyrenza_produces: ['Source-connected reviewable work from admitted evidence'],
      client_provides: ['Complete evidence and approved assumptions'],
      client_retains: ['Professional judgment and final authority'],
    },
    scope: { lenders: 'Admitted proposals' },
    exclusions: ['Credit approval and lender selection'],
    deal_context_id: null,
    owner_user_id: user.user_id,
  });
  expect(created.professional_work.deal_context_id).toBeNull();
  const workId = created.professional_work.professional_work_id;

  const scheduleTitle = `Lender terms ${stamp}`;
  const schedule = await api<{ id: string }>(
    request,
    'POST',
    `/professional-work/${workId}/tabular-reviews`,
    {
    title: scheduleTitle,
    columns: [{
      key: 'lender_name',
      label: 'Lender name',
      data_type: 'text',
      mode: 'extraction',
      instruction: 'Establish the name of the lender stated in this proposal.',
      is_required: true,
    }],
    },
  );
  const run = await api<{ id: string }>(
    request,
    'POST',
    `/professional-work/${workId}/tabular-reviews/${schedule.id}/runs`,
    { idempotency_key: `independent-work-${stamp}` },
  );
  await expect.poll(async () => {
    const current = await api<{ status: string }>(
      request,
      'GET',
      `/professional-work/${workId}/tabular-reviews/${schedule.id}/runs/${run.id}`,
    );
    return current.status;
  }, { timeout: 60_000 }).toBe('completed');
  await api(
    request,
    'POST',
    `/professional-work/${workId}/tabular-reviews/${schedule.id}/acceptance`,
    {
      decision: 'accepted',
      note: 'Reviewed against the admitted lender proposal.',
    },
  );

  const workpaper = await api<{
    deal_id: string | null;
    assistant_context: { professional_work_id: string };
    sections: Array<{ title: string }>;
  }>(request, 'GET', `/professional-work/${workId}/workpaper`);
  expect(workpaper.deal_id).toBeNull();
  expect(workpaper.assistant_context.professional_work_id).toBe(workId);
  expect(workpaper.sections.some((section) => section.title === scheduleTitle)).toBeTruthy();

  await page.goto(`/work/${workId}`);
  await expect(page).toHaveURL(new RegExp(`/work/${workId}(?:[?#]|$)`));
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(scheduleTitle, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: filename })).toBeVisible();
  await expect(page.getByText('Deal not found')).not.toBeVisible();

  await page.getByRole('button', { name: 'Open Cyrenza' }).click();
  await expect(page.getByLabel('Close Cyrenza')).toBeVisible();
  await page.getByLabel('Close Cyrenza').click();

  await page.getByRole('button', { name: 'Submit for review' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Review note' }).fill(
    'Ready for professional review after confirming the admitted lender source.',
  );
  await dialog.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page.getByText('In review', { exact: true }).first()).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/work/${workId}(?:[?#]|$)`));
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
  await expect(page.getByText('In review', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(scheduleTitle, { exact: true })).toBeVisible();
});
