import { expect, test, type APIRequestContext } from '@playwright/test';

const createdDealName = `Cyrenza Acceptance ${Date.now()}`;
const seededDealName = `Cyrenza Full Flow ${Date.now()}`;

type ApiRequest = APIRequestContext;

async function independentApproverRequest(
  playwright: typeof import('playwright-core'),
): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: process.env.CYRENZA_E2E_BASE_URL ?? 'http://localhost:3001',
    storageState: '.auth/cyrenza-approver.json',
  });
}

async function api<T>(request: ApiRequest, method: string, path: string, data?: unknown): Promise<T> {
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

test.beforeEach(async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/deals`);
  if (!page.url().startsWith(baseURL!)) {
    throw new Error(
      'The saved Auth0 session is missing or expired. Run `CYRENZA_E2E_CAPTURE_AUTH=1 pnpm test:e2e:auth:setup`, complete Auth0 in the WebKit window, then rerun this suite.',
    );
  }
});

test('authenticated user can reach the four durable Cyrenza cores', async ({ page, baseURL }) => {
  const cores = [
    ['/home', 'New instruction'],
    ['/deals', 'Deals'],
    ['/vault', 'Vault'],
    ['/firm-intelligence', 'Firm Intelligence'],
  ] as const;

  for (const [path, label] of cores) {
    await page.goto(`${baseURL}${path}`);
    await expect(page).toHaveURL(new RegExp(`${path.replace('/', '\\/')}(?:[?#]|$)`));
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
});

test('manual CRE Deal intake confirms atomically into the backend-owned Deal Brief', async ({ page }) => {
  await page.goto('/deals/new');
  await expect(page.getByText('Start with a Deal package')).toBeVisible();
  await page.getByRole('button', { name: 'Enter manually' }).click();

  await page.getByLabel('Deal type').click();
  await page.getByRole('option', { name: 'Acquisition' }).click();
  await page.getByLabel('Subject').click();
  await page.getByRole('option', { name: 'New Property' }).click();
  await page.getByLabel('Deal name').fill(createdDealName);
  await page.getByLabel('Property name').fill('Atlantic Quarter Acceptance');
  await page.getByLabel('Asset class').click();
  await page.getByRole('option', { name: 'Retail' }).click();
  await page.getByLabel('City or market').fill('Cape Town');
  await page.getByLabel('Currency').fill('ZAR');
  await page.getByLabel('Amount').fill('480000000');
  await page.getByRole('button', { name: 'Create Deal' }).click();

  await expect(page).toHaveURL(/\/deals\/[^/?]+$/);
  await expect(page.getByText('Investment case')).toBeVisible();
  await expect(page.getByText('Evidence readiness')).toBeVisible();
  await expect(page.getByText('Next actions')).toBeVisible();
});

test('authenticated CRE transaction runs evidence review through decision and Firm Intelligence', async ({ page, request, playwright }) => {
  const workspaces = await api<Array<{ workspace_id: string }>>(request, 'GET', '/workspaces');
  expect(workspaces.length).toBeGreaterThan(0);
  const workspaceId = workspaces[0].workspace_id;
  const user = await api<{ user_id: string }>(request, 'GET', '/users/me');
  const members = await api<Array<{ user_id: string; role: string }>>(
    request,
    'GET',
    `/workspaces/${workspaceId}/members`,
  );
  const approverRequest = await independentApproverRequest(playwright);
  const approver = await api<{ user_id: string }>(approverRequest, 'GET', '/users/me');
  const independentApprover = members.find((member) => (
    member.user_id === approver.user_id
    && member.user_id !== user.user_id
    && ['owner', 'admin', 'editor'].includes(member.role)
  ));
  expect(
    independentApprover,
    'Authenticated acceptance requires a second workspace member for independent approval.',
  ).toBeTruthy();
  const created = await api<{
    deal: { deal_id: string };
    property: { property_id: string };
  }>(request, 'POST', '/deals', {
    workspace_id: workspaceId,
    name: seededDealName,
    deal_type: 'acquisition',
    currency: 'ZAR',
    target_price: 30_000_000,
    property: {
      name: `${seededDealName} Property`,
      asset_class: 'retail',
      city: 'Cape Town',
      country_code: 'ZA',
      gross_leasable_area: 8_500,
      area_unit: 'sqm',
    },
  });
  const dealId = created.deal.deal_id;

  const rentRollFile = await uploadDealEvidence(
    request, workspaceId, dealId, 'rent_roll', `${seededDealName}-rent-roll.csv`,
    [
      'Suite,Tenant Name,Occupancy Status,Rentable Area,Base Rent Monthly,Base Rent Annual,Market Rent Monthly,Lease Expiration Date',
      '100,Anchor Retail,occupied,4500,150000,1800000,155000,2031-06-30',
      '200,Local Services,occupied,2500,75000,900000,80000,2030-06-30',
      '300,,vacant,1500,0,0,50000,',
    ].join('\n'),
  );
  const statementFile = await uploadDealEvidence(
    request, workspaceId, dealId, 'operating_statement', `${seededDealName}-t12.csv`,
    [
      'Line Item,Annual Total',
      'Rental Income,2700000',
      'Property Tax,500000',
      'Insurance,100000',
      'Utilities,150000',
      'Repairs and Maintenance,200000',
      'Property Management,100000',
      'Other Income,200000',
    ].join('\n'),
  );
  await waitForDocumentExtraction(request, dealId, rentRollFile.deal_document_id);
  await waitForDocumentExtraction(request, dealId, statementFile.deal_document_id);

  const reviewWork = await api<{
    professional_work: { professional_work_id: string };
  }>(request, 'POST', `/deals/${dealId}/professional-work`, {
    assignment_type: 'structured_evidence_review',
    subject_type: 'deal',
    title: `${seededDealName} evidence review`,
    purpose: 'Reconcile the acquisition evidence before running the analysis.',
    expected_outputs: ['reviewed_source_tables'],
  });
  const reviewWorkId = reviewWork.professional_work.professional_work_id;
  const tabularTitle = `${seededDealName} Lease Economics`;
  const tabularReview = await api<{ id: string }>(request, 'POST', `/deals/${dealId}/tabular-reviews`, {
    workspace_id: workspaceId,
    title: tabularTitle,
    purpose: 'Verify source-backed acquisition economics before Analysis.',
    row_subject_type: 'document_group',
    instructions: 'Treat the selected Deal evidence as one controlled source group.',
    source_strategy: 'row_grouped',
  });
  const noiColumn = await api<{ id: string }>(request, 'POST', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/columns`, {
    key: 'rebuilt_noi', label: 'Rebuilt NOI', data_type: 'money', mode: 'manual',
  });
  const priceColumn = await api<{ id: string }>(request, 'POST', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/columns`, {
    key: 'purchase_price', label: 'Purchase price', data_type: 'money', mode: 'manual',
  });
  const capRateColumn = await api<{ id: string }>(request, 'POST', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/columns`, {
    key: 'going_in_cap_rate',
    label: 'Going-in cap rate',
    data_type: 'cap_rate',
    mode: 'deterministic_calculation',
    dependency_column_ids: [noiColumn.id, priceColumn.id],
    calculation: {
      operation: 'cap_rate',
      operands: [{ column_id: noiColumn.id }, { column_id: priceColumn.id }],
    },
  });
  await api(request, 'POST', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/rows`, {
    record_key: 'acquisition-case',
    label: 'Acquisition case',
    subject_type: 'document_group',
    source_document_ids: [rentRollFile.deal_document_id, statementFile.deal_document_id],
  });
  const tabularGrid = await api<{
    cells: Array<{ id: string; column_id: string; revision: number }>;
  }>(request, 'GET', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/grid`);
  for (const [columnId, value, displayValue] of [
    [noiColumn.id, 2_000_000, 'R2.0m'],
    [priceColumn.id, 30_000_000, 'R30.0m'],
  ] as const) {
    const cell = tabularGrid.cells.find((item) => item.column_id === columnId)!;
    await api(request, 'PATCH', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/cells/${cell.id}`, {
      value,
      display_value: displayValue,
      reason: 'Controlled professional input for authenticated acceptance.',
      expected_revision: cell.revision,
    });
  }
  const tabularRun = await api<{ id: string }>(request, 'POST', `/deals/${dealId}/tabular-reviews/${tabularReview.id}/runs`, {
    idempotency_key: `acceptance-cap-rate-${Date.now()}`,
    column_ids: [capRateColumn.id],
  });
  await waitForTabularRun(request, dealId, tabularReview.id, tabularRun.id);
  await api(request, 'POST', `/deals/${dealId}/professional-work/${reviewWorkId}/components`, {
    component_type: 'tabular_review',
    component_id: tabularReview.id,
    role: 'primary',
  });

  await page.goto(`/deals/${dealId}/work/${reviewWorkId}`);
  await expect(page.getByText(seededDealName)).toBeVisible();
  await expect(page.getByRole('combobox').first()).toHaveText(/Sources/);
  await page.getByRole('combobox').first().click();
  await page.getByRole('option', { name: 'Rent roll' }).click();
  await expect(page.getByText('Anchor Retail')).toBeVisible();
  await page.getByLabel('Select visible rows').check();
  await page.getByRole('button', { name: /Approve \d+/ }).click();
  await expect(page.getByText('approved', { exact: true }).first()).toBeVisible();

  await page.getByRole('combobox').first().click();
  await page.getByRole('option', { name: 'Tabular' }).click();
  await expect(page.getByText(tabularTitle)).toBeVisible();

  await page.getByRole('combobox').first().click();
  await page.getByRole('option', { name: 'Operating statement' }).click();
  await expect(page.getByText('Property Tax')).toBeVisible();
  await page.getByLabel('Select visible rows').check();
  await page.getByRole('button', { name: /Approve \d+/ }).click();
  await expect(page.getByText('approved', { exact: true }).first()).toBeVisible();

  const analysisWork = await api<{
    professional_work: { professional_work_id: string };
  }>(request, 'POST', `/deals/${dealId}/professional-work`, {
    assignment_type: 'acquisition_analysis',
    subject_type: 'deal',
    title: `${seededDealName} acquisition analysis`,
    purpose: 'Underwrite the acquisition from reviewed Deal evidence.',
    expected_outputs: ['underwriting_model', 'underwriting_memo'],
  });
  const analysisWorkId = analysisWork.professional_work.professional_work_id;
  const underwriting = await api<{
    run: { run_id: string };
  }>(request, 'POST', `/deals/${dealId}/analysis/runs`, {
    professional_work_id: analysisWorkId,
    cap_rate: 0.08,
    annual_rate: 0.09,
    max_ltv: 0.60,
  });
  await page.goto(`/deals/${dealId}/work/${analysisWorkId}`);
  await expect(page.getByText('Acquisition underwriting')).toBeVisible();
  await expect(page.getByText('Open XLSX model')).toBeVisible();
  await page.getByPlaceholder('Review note').fill('Approved against reviewed rent roll and operating statement evidence.');
  await page.getByRole('button', { name: 'Approve underwriting' }).click();
  await expect(page.getByText('Approved review')).toBeVisible();

  const analysisDeliverables = await api<{
    deliverables: Array<{
      deliverable_id: string;
      professional_work_id?: string | null;
    }>;
  }>(request, 'GET', `/deals/${dealId}/production-deliverables`);
  const analysisDeliverable = analysisDeliverables.deliverables.find(
    (item) => item.professional_work_id === analysisWorkId,
  );
  expect(analysisDeliverable, 'Analysis must produce a work product bound to its assignment.').toBeTruthy();
  const analysisVersions = await api<{
    versions: Array<{ deliverable_version_id: string; version: number }>;
  }>(request, 'GET', `/deals/${dealId}/production-deliverables/${analysisDeliverable!.deliverable_id}/versions`);
  const analysisVersion = [...analysisVersions.versions].sort((left, right) => right.version - left.version)[0];
  await api(
    request,
    'POST',
    `/deals/${dealId}/production-deliverables/${analysisDeliverable!.deliverable_id}/versions/${analysisVersion.deliverable_version_id}/acceptance`,
    {
      decision: 'accepted',
      note: 'Accepted after review of the source-backed analysis and assumptions.',
      accepted_by_role: 'Acquisitions Director',
    },
  );

  const policySet = await api<{ policy_set_id: string }>(
    request,
    'POST',
    `/workspaces/${workspaceId}/firm-policy-sets`,
    {
      name: `${seededDealName} Acquisition Policy`,
      description: 'Controlled evidence requirements for the authenticated CRE journey.',
    },
  );
  const policyVersion = await api<{ policy_version_id: string }>(
    request,
    'POST',
    `/workspaces/${workspaceId}/firm-policy-sets/${policySet.policy_set_id}/versions`,
    {
      scope: {
        deal_types: ['acquisition'],
        asset_classes: ['retail'],
        countries: ['ZA'],
      },
      change_summary: 'Initial authenticated acceptance policy.',
    },
  );
  await api(
    request,
    'POST',
    `/workspaces/${workspaceId}/firm-policy-sets/${policySet.policy_set_id}/versions/${policyVersion.policy_version_id}/rules`,
    {
      rule_code: `E2E-EVID-${Date.now()}`,
      category: 'evidence',
      rule_type: 'required_evidence',
      severity: 'blocking',
      title: 'Current rent roll required',
      description: 'Acquisition Analysis requires current rent-roll evidence.',
      definition: { document_kinds: ['rent_roll'], minimum_each: 1 },
      failure_message: 'Add and review the current rent roll.',
      position: 1,
    },
  );
  await api(
    request,
    'POST',
    `/workspaces/${workspaceId}/firm-policy-sets/${policySet.policy_set_id}/versions/${policyVersion.policy_version_id}/activate`,
    {},
  );
  const policyEvaluations = await api<Array<{ status: string }>>(
    request,
    'POST',
    `/deals/${dealId}/policy-evaluations`,
    { underwriting_run_id: underwriting.run.run_id },
  );
  expect(policyEvaluations.some((evaluation) => evaluation.status === 'passed')).toBeTruthy();

  const decisionWork = await api<{
    professional_work: { professional_work_id: string };
  }>(request, 'POST', `/deals/${dealId}/professional-work`, {
    assignment_type: 'decision_materials',
    subject_type: 'deal',
    title: `${seededDealName} investment decision materials`,
    purpose: 'Prepare the governed acquisition package for human authority.',
    expected_outputs: ['investment_committee_memo', 'decision_package'],
  });
  const decisionPackage = await api<{
    package: { package_id: string };
    checkpoints: Array<{ checkpoint_id: string }>;
  }>(request, 'POST', `/deals/${dealId}/decision-packages`, {
    professional_work_id: decisionWork.professional_work.professional_work_id,
    underwriting_run_id: underwriting.run.run_id,
    supporting_deal_document_ids: [
      rentRollFile.deal_document_id,
      statementFile.deal_document_id,
    ],
    supporting_deliverable_ids: [analysisDeliverable!.deliverable_id],
    recommendation: 'approve',
    executive_summary: 'Acquire the property based on the reviewed rent roll, rebuilt operating case, and verified downside underwriting.',
    investment_thesis: ['Durable in-place income with measurable vacant-space upside.'],
    key_risks: [{
      risk: 'Lease rollover and vacant-space execution.',
      severity: 'moderate',
      mitigant: 'Retain the reviewed downtime and leasing-cost assumptions.',
    }],
    checkpoints: [{
      name: 'Investment Committee',
      required_role: 'Committee Member',
      assigned_user_id: independentApprover!.user_id,
    }],
  });
  try {
    await api(approverRequest, 'PATCH', `/deals/${dealId}/decision-packages/${decisionPackage.package.package_id}/checkpoints/${decisionPackage.checkpoints[0].checkpoint_id}`, {
      decision: 'approved',
      note: 'Approved against the verified base and downside cases.',
    });
  } finally {
    await approverRequest.dispose();
  }
  const final = await api<{ decision: { decision_id: string } }>(request, 'POST', `/deals/${dealId}/decision-packages/${decisionPackage.package.package_id}/finalize`, {
    decision: 'approved',
    rationale: 'The reviewed evidence and deterministic underwriting support the acquisition.',
  });
  expect(final.decision.decision_id).toBeTruthy();
  await api(request, 'POST', `/deals/${dealId}/outcomes`, {
    summary: 'Acceptance outcome recorded against the approved underwriting case.',
    status: 'on_plan',
    actual_metrics: { net_operating_income: 2_000_000 },
  });

  await page.goto(`/deals/${dealId}/decisions/${decisionPackage.package.package_id}`);
  await expect(page.getByText('Approved', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Actual outcome')).toBeVisible();
  await expect(page.getByText('Work product')).toBeVisible();
  await expect(page.getByText('Accepted responsibility')).toBeVisible();
  await page.goto(`/deals/${dealId}`);
  await expect(page.getByText('Investment case')).toBeVisible();
  await expect(page.getByText('Evidence readiness')).toBeVisible();
  await page.goto('/settings/firm-intelligence');
  await expect(page.getByText('Executable Firm Policy')).toBeVisible();
  await page.goto('/firm-intelligence');
  await page.getByLabel('Find firm intelligence').fill(seededDealName);
  await expect(page.getByText(`${seededDealName}: actual outcome`)).toBeVisible();

  const trashFile = await uploadDealEvidence(
    request, workspaceId, dealId, 'other', `${seededDealName}-restore.txt`,
    'Recoverable CRE evidence for the authenticated acceptance flow.',
  );
  const deleted = await request.delete(`/api/backend/v1/vault/files/${trashFile.file_id}`);
  expect(deleted.ok()).toBeTruthy();
  await page.goto('/vault');
  await page.getByRole('button', { name: 'Trash', exact: true }).click();
  await expect(page.getByText(`${seededDealName}-restore.txt`)).toBeVisible();
  await page.getByRole('button', { name: 'Restore' }).click();
  await expect(page.getByText(`${seededDealName}-restore.txt`)).not.toBeVisible();
});

async function uploadDealEvidence(
  request: ApiRequest,
  workspaceId: string,
  dealId: string,
  documentKind: string,
  filename: string,
  content: string,
) {
  const response = await request.post(
    `/api/backend/v1/vault/upload?workspace_id=${workspaceId}&deal_id=${dealId}&document_kind=${documentKind}`,
    { multipart: { file: { name: filename, mimeType: filename.endsWith('.csv') ? 'text/csv' : 'text/plain', buffer: Buffer.from(content) } } },
  );
  if (!response.ok()) {
    throw new Error(`upload ${filename}: ${await response.text()}`);
  }
  return response.json() as Promise<{ file_id: string; deal_document_id: string }>;
}

async function waitForDocumentExtraction(request: ApiRequest, dealId: string, documentId: string) {
  await expect.poll(async () => {
    const response = await api<{
      documents: Array<{ document_id: string; extraction_status: string }>;
    }>(request, 'GET', `/deals/${dealId}/documents`);
    return response.documents.find((item) => item.document_id === documentId)?.extraction_status;
  }, { timeout: 30_000 }).toBe('extracted');
}

async function waitForTabularRun(
  request: ApiRequest,
  dealId: string,
  reviewId: string,
  runId: string,
) {
  await expect.poll(async () => {
    const run = await api<{ status: string }>(
      request,
      'GET',
      `/deals/${dealId}/tabular-reviews/${reviewId}/runs/${runId}`,
    );
    return run.status;
  }, { timeout: 30_000 }).toBe('completed');
}
