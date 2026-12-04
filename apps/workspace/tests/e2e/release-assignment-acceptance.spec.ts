import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

test.use({ actionTimeout: 15_000, navigationTimeout: 30_000 });

// Opt-in, actual local backend and configured model. No intercepted responses,
// seeded results, or expected answers are supplied to the Assistant.
const root = '/api/backend/v1';
const privateAccount = process.env.CYRENZA_RELEASE_PRIVATE_ACCOUNT;
const evidence = process.env.CYRENZA_RELEASE_EVIDENCE_DIRECTORY;
type Source = { vault_file_id?: string; vault_file_version?: number; filename?: string; page_number?: number; sheet_name?: string; cell_range?: string };
type Grid = {
  tabular: { id: string; title: string; version: number; deal_id?: string | null; purpose?: string };
  columns: Array<{ id: string; label: string; mode?: string; data_type?: string; format_config?: { unit?: string; currency?: string } }>;
  rows: Array<{ id: string; label: string }>;
  cells: Array<{ row_id: string; column_id: string; value: unknown; result_kind: string; execution_status: string; is_stale: boolean; sources: Source[] }>;
};
type Result = { result_id: string; kind: string; presentation?: { reference?: { kind: string; id: string } }; document?: { artifact_id: string; title: string; format: string } };
type Conversation = { conversation_id: string; collection_id: string; tabular_id?: string; messages: Array<{ role: string; content: string; results?: Result[]; citations?: Array<{ kind: string; handle?: string; orphan?: boolean; filename?: string }>; metadata?: { stop_reason?: string } }> };

async function get<T>(request: APIRequestContext, path: string): Promise<T> {
  const response = await request.get(`${root}${path}`);
  expect(response.ok(), `${path}: ${await response.text()}`).toBe(true);
  return response.json() as Promise<T>;
}

async function publishFictionalOperatingStandard(request: APIRequestContext) {
  const post = async (path: string, data: object) => {
    const response = await request.post(`${root}${path}`, { data });
    expect(response.ok(), `${path}: ${await response.text()}`).toBe(true);
    return response.json() as Promise<Record<string, string>>;
  };
  const base = `/workspaces/${privateAccount}/firm-policy-sets`;
  const name = 'FICTIONAL controlled operating materiality';
  const existing = (await get<Array<{ policy_set_id: string; name: string }>>(request, base)).find((item) => item.name === name);
  if (existing) {
    const versions = await get<Array<{ policy_version_id: string; status: string }>>(request, `${base}/${existing.policy_set_id}/versions`);
    const current = versions.find((item) => item.status === 'active');
    expect(current, 'The reusable fictional rule must remain deliberately active').toBeTruthy();
    const standard = await get<{ rules: Array<{ definition: { value: number } }> }>(request, `/firm-intelligence/standards/${current!.policy_version_id}`);
    expect(standard.rules[0].definition.value).toBe(1000);
    return current!.policy_version_id;
  }
  const policy = await post(base, { name,
    description: 'Controlled release rule, not customer policy: for operating expense comparisons, classify absolute actual-minus-budget variances of at least USD 1,000 as material. Preserve signed variances. Do not invent operational causes.' });
  const setId = policy.policy_set_id;
  const version = await post(`${base}/${setId}/versions`, { scope: {}, change_summary: 'Explicit fictional owner publication for controlled release acceptance.' });
  const versionId = version.policy_version_id;
  await post(`${base}/${setId}/versions/${versionId}/rules`, { rule_code: 'OPERATING_MATERIALITY', category: 'operating_analysis',
    rule_type: 'threshold', severity: 'information', title: 'Operating expense materiality',
    description: 'For operating expense comparisons only: an absolute actual-minus-budget variance of at least USD 1,000 is material. Use a deterministic threshold calculation, not a model classification. Keep the expense variance signed; operational causes not supplied by evidence remain unknown.',
    definition: { path: 'operating.absolute_variance', operator: 'gte', value: 1000 },
    failure_message: 'Report the supported absolute materiality classification.' });
  await post(`${base}/${setId}/versions/${versionId}/activate`, {});
  const publication = await get<{ policy_version_id: string }>(request, `/firm-intelligence/standards/${versionId}`);
  expect(publication.policy_version_id).toBe(versionId);
  return versionId;
}

function streamEvents(body: string) {
  return body.split(/\r?\n\r?\n/).flatMap((frame) => {
    const name = frame.match(/^event: (.+)$/m)?.[1];
    const data = frame.match(/^data: (.+)$/m)?.[1];
    return name && data ? [{ name, data: JSON.parse(data) as Record<string, unknown> }] : [];
  });
}

async function observePublicStreams(page: Page) {
  // Observe a clone of the real response. WebKit cannot recover an SSE body
  // through response.text() after the application cancels its completed reader.
  // The original fetch, requests, responses and model output stay unchanged.
  await page.addInitScript(() => {
    const nativeFetch = window.fetch.bind(window);
    const streams: Array<{ body: string; error?: string }> = [];
    Object.assign(window, { __releaseStreams: streams });
    window.fetch = async (input, init) => {
      const response = await nativeFetch(input, init);
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith('/chat/completions') && response.ok && response.body) {
        const observed = { body: '' } as { body: string; error?: string };
        streams.push(observed);
        const reader = response.clone().body!.getReader();
        void (async () => {
          const decoder = new TextDecoder();
          try {
            while (true) {
              const chunk = await reader.read();
              if (chunk.done) break;
              observed.body += decoder.decode(chunk.value, { stream: true });
              if (observed.body.length > 1_000_000) throw new Error('Public stream exceeded rehearsal capture limit');
            }
            observed.body += decoder.decode();
          } catch (cause) { observed.error = String(cause); }
        })();
      }
      return response;
    };
  });
}

async function createCollection(page: Page, name: string) {
  await page.getByRole('button', { name: 'New Collection', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'New Collection', exact: true });
  await dialog.getByLabel('Name', { exact: true }).fill(name);
  const created = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/collections') && r.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Create Collection', exact: true }).click();
  const response = await created;
  expect(response.status(), await response.text()).toBe(201);
  const collection = await response.json() as { id: string; workspace_id: string };
  expect(collection.workspace_id).toBe(privateAccount);
  await expect(page).toHaveURL(`/collections/${collection.id}`);
  return collection.id;
}

async function upload(page: Page, request: APIRequestContext, collection: string, files: string[]) {
  const admitted: Array<{ file_id: string; filename: string; version: number; status: string }> = [];
  const responses: import('@playwright/test').Response[] = [];
  const listener = (response: import('@playwright/test').Response) => {
    const url = new URL(response.url());
    if (!url.pathname.endsWith('/vault/upload')) return;
    responses.push(response);
  };
  page.on('response', listener);
  try {
    // A changed URL is not proof that the destination composer has hydrated.
    // Exercise the real control rather than a transient pre-hydration input.
    await page.getByRole('button', { name: 'Attach files', exact: true }).click();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('menuitem', { name: 'Upload file', exact: true }).click();
    await (await chooser).setFiles(files);
    await expect.poll(() => responses.length, { timeout: 60_000 }).toBe(files.length);
    const ids: string[] = [];
    for (const response of responses) {
      expect(new URL(response.url()).searchParams.get('collection_id')).toBe(collection);
      expect(response.ok(), await response.text()).toBe(true);
      ids.push((await response.json() as { file_id: string }).file_id);
    }
    await expect.poll(async () => {
      const state = await get<{ files: typeof admitted; unavailable_material: boolean }>(request, `/collections/${collection}/files`);
      expect(state.unavailable_material).toBe(false);
      admitted.splice(0, admitted.length, ...state.files);
      return ids.every((id) => state.files.some((file) => file.file_id === id && file.status === 'ready'));
    }, { timeout: 120_000, intervals: [2000] }).toBe(true);
    await expect(page.getByRole('button', { name: 'Send message', exact: true })).toBeDisabled();
    return [...admitted];
  } finally { page.off('response', listener); }
}

async function receiveInstruction(page: Page, request: APIRequestContext, collection: string, instruction: string, report: Record<string, unknown>, key: string, allowIncomplete = false, continuation?: { id: string; requestedFile?: string }) {
  if (!continuation?.requestedFile) {
    const composer = page.getByPlaceholder(continuation ? 'Continue conversation...' : 'Give Cyrenza an instruction…');
    await expect(composer).toBeVisible();
    await composer.fill(instruction);
  }
  const received = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/chat/completions') && r.request().method() === 'POST');
  const started = Date.now();
  if (continuation?.requestedFile) await page.getByLabel('Attach requested evidence', { exact: true }).setInputFiles(continuation.requestedFile);
  else await page.getByRole('button', { name: 'Send message', exact: true }).click();
  const response = await received;
  const sent = response.request().postDataJSON() as Record<string, unknown>;
  expect(sent.collection_id).toBe(collection);
  if (continuation) expect(sent.conversation_id).toBe(continuation.id);
  else expect(sent.conversation_id).toBeUndefined();
  expect(sent.inline_files).toBeUndefined();
  expect(response.ok()).toBe(true);
  const captured = () => page.evaluate(() => (window as unknown as { __releaseStreams: Array<{ body: string; error?: string }> }).__releaseStreams.at(-1));
  report[key] = { instruction: continuation?.requestedFile ? sent.message : instruction, sent };
  try {
    await expect.poll(async () => (await captured())?.body.includes('event: message_stop'), { timeout: 300_000, intervals: [2000] }).toBe(true);
  } finally {
    // Preserve received public frames even when the turn does not terminate.
    // A failed observation must not lose the evidence needed to diagnose it.
    const partial = await captured().catch(() => undefined);
    Object.assign(report[key] as object, { elapsed_ms: Date.now() - started,
      events: streamEvents(partial?.body ?? ''), capture_error: partial?.error });
  }
  const raw = await captured();
  const events = streamEvents(raw!.body);
  const message = events.find((event) => event.name === 'message_start')?.data.message as { conversation_id?: string } | undefined;
  expect(message?.conversation_id).toBeTruthy();
  await expect(page).toHaveURL(new RegExp(`conversation=${message!.conversation_id}`));
  const conversation = await get<Conversation>(request, `/conversations/${message!.conversation_id}`);
  expect(conversation.collection_id).toBe(collection);
  const result = conversation.messages.filter((item) => item.role === 'assistant').at(-1)!;
  expect(result.content, 'Internal document identifiers must not escape the prose guard')
    .not.toMatch(/\bartifact\s+`?(?:\[file\]|[0-9a-f]{8}(?:-[0-9a-f-]+)?)/i);
  expect(result.content, 'The professional must receive the work, not a narration of private discarded drafts')
    .not.toMatch(/\bwithheld\s+(?:findings|draft|passage|prose|explanation)\b|\b(?:private|internal)\s+(?:review|reviewer)\s+(?:feedback|findings|verdict)\b/i);
  const resolvedCitations = [];
  for (const citation of result.citations ?? []) {
    if (citation.kind !== 'prov') continue;
    expect(citation.orphan, 'Supported saved sources must not become unresolved on reload').not.toBe(true);
    expect(citation.handle).toBeTruthy();
    const resolved = await get<{ filename: string; page: number; preview_url: string }>(request,
      `/citations/${encodeURIComponent(citation.handle!)}/preview-url`);
    expect(resolved.filename).toBeTruthy();
    expect(resolved.preview_url).toBeTruthy();
    if (citation.filename) expect(resolved.filename).toBe(citation.filename);
    resolvedCitations.push({ filename: resolved.filename, page: resolved.page });
  }
  Object.assign(report[key] as object, { resolved_citations: resolvedCitations });
  const tableId = result.results?.find((item) => item.presentation?.reference?.kind === 'tabular')?.presentation?.reference?.id ?? conversation.tabular_id;
  const document = result.results?.findLast((item) => item.kind === 'document')?.document;
  Object.assign(report[key] as object, { conversation, tableId, document });
  if (tableId) Object.assign(report[key] as object, { grid: await get<Grid>(request, `/tabular/${tableId}/grid`) });
  expect(events.filter((event) => event.name === 'stream_error')).toEqual([]);
  const stop = events.findLast((event) => event.name === 'message_stop')?.data.stop_reason;
  if (allowIncomplete && stop === 'error') {
    // A responsible evidence stop is not completed production. It must retain
    // the explicit incomplete warning, and the case below checks the blocker.
    expect(events.some((event) => event.name === 'warning' && event.data.code === 'work_incomplete')).toBe(true);
  } else expect(stop).toBe('end_turn');
  return { conversation, tableId, document, result };
}

async function instruct(page: Page, request: APIRequestContext, collection: string, instruction: string, report: Record<string, unknown>, key: string, continuation?: { id: string; requestedFile?: string }) {
  const { conversation, tableId: selectedTable, document } = await receiveInstruction(page, request, collection, instruction, report, key, false, continuation);
  expect(document, 'The requested saved document is required').toBeTruthy();
  const details = await get<{ metadata: { tabular_document?: { kind: string; ranking?: unknown; claims: Array<{ tabular_id?: string; sources: Source[] }> } } }>(request, `/artifacts/${document!.artifact_id}`);
  const retainedTables = [...new Set(details.metadata.tabular_document?.claims.map(claim => claim.tabular_id).filter(Boolean))];
  // A correction may reuse an existing table without producing another table
  // result or selecting it as composer context. Its saved document basis names
  // the exact table; do not guess from unrelated historical conversations.
  const tableId = selectedTable ?? (retainedTables.length === 1 ? retainedTables[0] : undefined);
  expect(tableId, 'An actual saved table is required').toBeTruthy();
  const grid = await get<Grid>(request, `/tabular/${tableId}/grid`);
  const download = await request.get(`${root}/artifacts/${document!.artifact_id}/download`);
  expect(download.ok(), await download.text()).toBe(true);
  const bytes = await download.body();
  const hash = createHash('sha256').update(bytes).digest('hex');
  Object.assign(report[key] as object, { tableId, grid, document_sha256: hash, document_bytes: bytes.length, document_manifest: details.metadata.tabular_document });
  expect(details.metadata.tabular_document?.claims.length).toBeGreaterThan(0);
  if (/recommendation/i.test(instruction)) expect(details.metadata.tabular_document?.kind).toBe('recommendation');
  expect(details.metadata.tabular_document?.claims.flatMap((claim) => claim.sources).filter((source) => source.vault_file_id && !source.filename)).toEqual([]);
  expect(grid.tabular.deal_id).toBeNull();
  expect(grid.cells.filter((cell) => cell.execution_status !== 'completed' || cell.is_stale)).toEqual([]);
  return { conversation, grid, document: document!, hash };
}

function recordedNumberEquals(actual: unknown, expected: number) {
  const value = typeof actual === 'number' ? actual
    : typeof actual === 'string' && actual.trim() ? Number(actual) : Number.NaN;
  // Chained decimal calculations cross the JSON floating-point boundary.
  // This tolerance is one millionth of a cent, not a business rounding waiver.
  return Number.isFinite(value) && Math.abs(value - expected) < 1e-8;
}

function columnHasDimension(column: Grid['columns'][number], dimension: string) {
  if (dimension === 'area') {
    const declared = column.format_config?.unit?.toUpperCase();
    const squareFeet = declared ? ['SF', 'RSF', 'SQ FT', 'SQFT'].includes(declared)
      : /\((?:SF|RSF|SQ\s*FT|SQFT)\)\s*$/i.test(column.label);
    return ['area', 'integer', 'number'].includes(column.data_type ?? '')
      && squareFeet;
  }
  if (dimension === 'money') return column.data_type === 'money' && column.format_config?.currency === 'USD';
  return column.data_type === dimension;
}

test('controlled dimension assertion: quantity units matter, not one storage label', () => {
  expect(columnHasDimension({ id: 'area', label: 'Area', data_type: 'integer', format_config: { unit: 'RSF' } }, 'area')).toBe(true);
  expect(columnHasDimension({ id: 'area', label: 'Area', data_type: 'area', format_config: { unit: 'SF' } }, 'area')).toBe(true);
  expect(columnHasDimension({ id: 'area', label: 'Rentable Area (SF)', data_type: 'integer' }, 'area')).toBe(true);
  expect(columnHasDimension({ id: 'area', label: 'Rentable Area (SF)', data_type: 'integer', format_config: { unit: 'SM' } }, 'area')).toBe(false);
  expect(columnHasDimension({ id: 'area', label: 'Area', data_type: 'integer' }, 'area')).toBe(false);
  expect(columnHasDimension({ id: 'area', label: 'Area', data_type: 'area', format_config: { unit: 'SM' } }, 'area')).toBe(false);
  expect(columnHasDimension({ id: 'rent', label: 'Rent', data_type: 'money', format_config: { currency: 'EUR' } }, 'money')).toBe(false);
});

test('controlled numeric assertion: representation noise is not a changed commercial value', () => {
  expect(recordedNumberEquals(70000.00000000001, 70000)).toBe(true);
  expect(recordedNumberEquals('70000.00000000001', 70000)).toBe(true);
  expect(recordedNumberEquals(70000.00001, 70000)).toBe(false);
  expect(recordedNumberEquals(70000.01, 70000)).toBe(false);
  for (const value of [null, undefined, true, '', [], {}, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(recordedNumberEquals(value, 0)).toBe(false);
  }
});

test('actual public review lease: retained SEC source and constructed roll produce inspectable work', async ({ page, request, baseURL }, testInfo) => {
  const repository = process.env.CYRENZA_PUBLIC_REVIEW_REPOSITORY;
  test.skip(process.env.CYRENZA_PUBLIC_REVIEW !== '1' || new URL(baseURL!).port !== '3003' || !repository,
    'Explicit public/constructed assessment in the existing isolated account only.');
  test.setTimeout(720_000);
  const lease = join(repository!, 'data/tabular_corpus/public_sources/sec-nuance-willow-base-lease-2004.html');
  const roll = join(repository!, 'docs/research/cre_tabular_corpus/controlled/nuance_willow_2008/rent_roll.csv');
  const manifest = JSON.parse(readFileSync(join(repository!, 'deliverables/verification/public-cre-review-2026-10-11/source-manifest.json'), 'utf8'));
  for (const [index, path] of [lease, roll].entries()) {
    expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(manifest.files[index].sha256);
  }
  const report: Record<string, unknown> = { source_kind: 'controlled_mixed', independently_adjudicated: false,
    production_ready: false, customer_validation: false, source_manifest: manifest, family: 'historical_base_lease_and_constructed_roll' };
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map(item => item.workspace_id)).toEqual([privateAccount]);
    await observePublicStreams(page);
    await page.goto('/home');
    const collection = await createCollection(page, `PUBLIC / CONSTRUCTED REVIEW — Willow lease — ${Date.now()}`);
    report.collection_id = collection;
    report.initial_files = await upload(page, request, collection, [lease, roll]);
    const instruction = 'Compare the constructed rent-roll entry with the supplied historical Willow Road base lease on a 2008-09-30 comparison date. Establish the parties, premises, rentable area, commencement, stated expiration and applicable base-rent period from that base lease. Produce a sourced comparison table and a concise explanatory PDF identifying supported matches, discrepancies and genuine limitations. Preserve units, USD and monthly versus annual rent. Cite exact source locations. The rent roll is constructed test data, not independently established truth. This is a base-lease-only comparison: do not invent amendments or infer a complete lease chain, current occupancy or commercial approval.';
    const result = await instruct(page, request, collection, instruction, report, 'initial');
    const initialBasis = (report.initial as { document_manifest: { kind: string; ranking?: unknown } }).document_manifest;
    expect(initialBasis.kind).toBe('comparison');
    expect(initialBasis.ranking).toBeFalsy();
    const suppliedNames = ['sec-nuance-willow-base-lease-2004.html', 'rent_roll.csv'];
    const usedNames = new Set(result.grid.cells.flatMap(cell => cell.sources).map(source => source.filename));
    for (const name of suppliedNames) expect(usedNames.has(name), `The comparison must retain ${name}`).toBe(true);
    // Independently specified controlled truth is used only AFTER execution;
    // no expected values are supplied to the Assistant or extraction provider.
    const expected = JSON.parse(readFileSync(join(repository!,
      'docs/research/cre_tabular_corpus/controlled/nuance_willow_2008/expected.json'), 'utf8')).subjects[0];
    for (const [filename, type, value] of [
      [suppliedNames[0], 'money', expected.contractual_monthly_base_rent_usd],
      [suppliedNames[1], 'money', expected.rent_roll_monthly_base_rent_usd],
      [suppliedNames[0], 'area', expected.rentable_area_sf],
      [suppliedNames[1], 'area', expected.rentable_area_sf],
      [suppliedNames[0], 'date', expected.contractual_expiry],
      [suppliedNames[1], 'date', expected.rent_roll_expiry],
    ] as Array<[string, string, string | number]>) {
      expect(result.grid.cells.some(cell => cell.value === value && cell.execution_status === 'completed'
        && !cell.is_stale && cell.sources.some(source => source.filename === filename)
        && result.grid.columns.some(column => column.id === cell.column_id && columnHasDimension(column, type))),
      `${filename}: a current sourced ${type} must establish ${value}`).toBe(true);
    }
    report.controlled_value_checks_passed = true;
    await inspect(page, result.grid, suppliedNames[0]);
    await page.locator('[data-workspace-screen="session"]').getByRole('button', { name: result.document.title, exact: true }).click();
    const document = page.getByRole('dialog', { name: `Document preview: ${result.document.title}`, exact: true });
    await expect(document.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: testInfo.outputPath('public-review-output.png') });
    await document.getByRole('button', { name: 'Close document preview', exact: true }).click();
    await page.reload();
    await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
    const corrected = await instruct(page, request, collection,
      'Revise the explanation and PDF so that observations, calculated differences and genuine limitations '
      + 'are clearly distinguished. Do not infer why the sources differ or which differently scoped '
      + 'property figure governs another calculation without supporting evidence. Preserve the existing '
      + 'sourced comparison table and the earlier PDF.', report, 'corrected',
      { id: result.conversation.conversation_id });
    expect(corrected.grid.tabular.id).toBe(result.grid.tabular.id);
    expect(corrected.grid.tabular.version).toBe(result.grid.tabular.version);
    expect(corrected.grid.columns).toEqual(result.grid.columns);
    expect(corrected.grid.rows).toEqual(result.grid.rows);
    const correctedBasis = (report.corrected as { document_manifest: { kind: string; ranking?: unknown } }).document_manifest;
    expect(correctedBasis.kind).toBe('comparison');
    expect(correctedBasis.ranking).toBeFalsy();
    const values = (grid: Grid) => grid.cells.map(cell => [cell.row_id, cell.column_id, cell.value])
      .sort((left, right) => String(left[0]).localeCompare(String(right[0]))
        || String(left[1]).localeCompare(String(right[1])));
    expect(values(corrected.grid)).toEqual(values(result.grid));
    expect(corrected.document.artifact_id).not.toBe(result.document.artifact_id);
    const previous = await request.get(`${root}/artifacts/${result.document.artifact_id}/download`);
    expect(previous.ok()).toBe(true);
    expect(createHash('sha256').update(await previous.body()).digest('hex')).toBe(result.hash);
    await page.locator('[data-workspace-screen="session"]').getByRole('button', {
      name: corrected.document.title, exact: true }).last().click();
    const revisedPreview = page.getByRole('dialog', { name: `Document preview: ${corrected.document.title}`, exact: true });
    await expect(revisedPreview.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: testInfo.outputPath('public-review-corrected-output.png') });
    await revisedPreview.getByRole('button', { name: 'Close document preview', exact: true }).click();
    await page.reload();
    await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
    const reopened = await get<Conversation>(request, `/conversations/${result.conversation.conversation_id}`);
    expect(reopened.messages.at(-1)?.results?.some(item => item.document?.artifact_id === corrected.document.artifact_id)).toBe(true);
    expect(errors).toEqual([]);
    report.mechanical_journey_completed = true;
    report.professional_assessment = 'Not performed: requires the independent reviewer and source-only baseline.';
  } finally {
    report.page_errors = errors;
    writeFileSync(testInfo.outputPath('public-review-observation.json'), JSON.stringify(report, null, 2));
  }
});

test('actual public review correction: preserve sourced work and correct unsupported inference', async ({ page, request, baseURL }, testInfo) => {
  const path = process.env.CYRENZA_PUBLIC_REVIEW_CORRECTION;
  test.skip(process.env.CYRENZA_PUBLIC_REVIEW !== '1' || new URL(baseURL!).port !== '3003' || !path,
    'Explicit correction of an existing isolated public/constructed trial only.');
  test.setTimeout(420_000);
  const prior = JSON.parse(readFileSync(path!, 'utf8')) as { collection_id: string;
    initial: { conversation: Conversation; tableId: string; document: { artifact_id: string };
      document_sha256: string } };
  const report: Record<string, unknown> = { source_kind: 'controlled_mixed', independently_adjudicated: false,
    production_ready: false, prior_observation: path, collection_id: prior.collection_id };
  try {
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map(item => item.workspace_id)).toEqual([privateAccount]);
    await observePublicStreams(page);
    const id = prior.initial.conversation.conversation_id;
    await page.goto(`/collections/${prior.collection_id}?conversation=${id}`);
    const result = await instruct(page, request, prior.collection_id,
      'Revise the explanation and PDF. A matching historic rent figure does not establish the cause of the discrepancy. '
      + 'Confine the answer to the supported base-lease/rent-roll comparison and genuine limitations. '
      + 'Keep the existing sourced comparison table. Do not infer which differently scoped building or premises '
      + 'figure governs another calculation without a supporting provision.', report, 'corrected', { id });
    expect(result.grid.tabular.id).toBe(prior.initial.tableId);
    expect(result.document.artifact_id).not.toBe(prior.initial.document.artifact_id);
    const old = await request.get(`${root}/artifacts/${prior.initial.document.artifact_id}/download`);
    expect(old.ok()).toBe(true);
    expect(createHash('sha256').update(await old.body()).digest('hex')).toBe(prior.initial.document_sha256);
    await page.locator('[data-workspace-screen="session"]').getByRole('button', { name: result.document.title, exact: true }).last().click();
    const preview = page.getByRole('dialog', { name: `Document preview: ${result.document.title}`, exact: true });
    await expect(preview.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: testInfo.outputPath('corrected-document-preview.png') });
    report.mechanical_correction_completed = true;
    report.professional_assessment = 'Not performed; current prose and document still require assessment.';
  } finally {
    writeFileSync(testInfo.outputPath('public-review-correction-observation.json'), JSON.stringify(report, null, 2));
  }
});

function verifyValues(grid: Grid, expected: Record<string, number>) {
  // A value in some unrelated cell does not pass: each subject must have a
  // deterministic calculation at the same column with the expected result.
  const calculation = grid.columns.find((column) => Object.entries(expected).every(([label, value]) => {
    const row = grid.rows.find((candidate) => candidate.label.toLowerCase().includes(label.toLowerCase()));
    return row && grid.cells.some((cell) => cell.row_id === row.id && cell.column_id === column.id
      && cell.result_kind === 'calculation' && recordedNumberEquals(cell.value, value) && cell.sources.length > 0);
  }));
  expect(calculation, `No supported calculation column matches ${JSON.stringify(expected)}`).toBeTruthy();
  return calculation!;
}

function verifyMateriality(grid: Grid, expected: Record<string, number>) {
  const column = grid.columns.find((candidate) => /material/i.test(candidate.label));
  expect(column, 'The firm Standard must affect the work without being reattached').toBeTruthy();
  expect(column!.mode).toBe('deterministic_calculation');
  for (const [label, variance] of Object.entries(expected)) {
    const row = grid.rows.find((candidate) => candidate.label.toLowerCase().includes(label.toLowerCase()));
    const cell = grid.cells.find((candidate) => candidate.row_id === row?.id && candidate.column_id === column!.id);
    expect(cell?.value, `${label}: materiality must follow the published absolute threshold`).toBe(Math.abs(variance) >= 1000);
  }
}

async function inspect(page: Page, grid: Grid, sourceName: string) {
  const close = page.getByRole('button', { name: 'Close document preview', exact: true });
  if (await close.isVisible()) await close.click();
  const rail = page.locator('[data-workspace-screen="session"]');
  // Server completion and the existing display reveal are separate. Inspect
  // completed work after its moving result controls have settled.
  await expect(rail.locator('[data-response-revealing="true"]')).toHaveCount(0, { timeout: 60_000 });
  await rail.getByRole('button', { name: 'Open table', exact: true }).last().click();
  const table = page.getByRole('table', { name: grid.tabular.title, exact: true });
  await expect(table).toBeVisible();
  const sourcedCell = grid.cells.find((cell) => cell.sources.some((source) => source.filename === sourceName));
  expect(sourcedCell).toBeTruthy();
  const row = grid.rows.find((candidate) => candidate.id === sourcedCell!.row_id)!;
  const columnIndex = grid.columns.findIndex((column) => column.id === sourcedCell!.column_id);
  await table.getByRole('row').filter({ has: page.getByText(row.label, { exact: true }) }).getByRole('cell').nth(columnIndex + 2).getByRole('button').click();
  await page.getByRole('region', { name: 'Selected cell details' }).getByRole('button', { name: sourceName, exact: true }).first().click();
  const source = page.getByRole('dialog', { name: `Document preview: ${sourceName}`, exact: true });
  await expect(source).toBeVisible();
  await expect(source).toContainText('Version');
  if (sourceName.endsWith('.pdf')) {
    await expect(source.locator('canvas')).toBeVisible({ timeout: 30_000 });
    await expect(source).toContainText('Page 1 of 1');
  }
  await source.getByRole('button', { name: 'Close document preview', exact: true }).click();
  await page.reload();
  await expect(table).toBeVisible();
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
}

test('actual release unreadable PDF: honest limitation and readable replacement in the same conversation', async ({ page, request, baseURL }, testInfo) => {
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003', 'Explicit isolated release rehearsal only.');
  test.setTimeout(900_000);
  expect(evidence).toBeTruthy();
  const expected = JSON.parse(readFileSync(join(evidence!, 'expected.json'), 'utf8'));
  expect(['unreadable_pdf', 'blank_pdf']).toContain(expected.variant);
  const report: Record<string, unknown> = { source_kind: 'generated', independently_adjudicated: false, production_ready: false, family: expected.variant, baseURL };
  try {
    await observePublicStreams(page);
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
    await page.goto('/home');
    const collection = await createCollection(page, `FICTIONAL RELEASE — ${expected.variant} — ${Date.now()}`);
    report.collection_id = collection;
    const files = await upload(page, request, collection, ['alpha.pdf', 'beta.pdf'].map((name) => join(evidence!, 'lender', 'initial', name)));
    report.initial_files = files;
    const originalBeta = files.find((file) => file.filename === 'beta.pdf')!;
    let processing: { status: string; indexing_status: string; error_message: string } | undefined;
    await expect.poll(async () => {
      processing = await get(request, `/vault/files/${originalBeta.file_id}`);
      return ['failed', 'unsupported'].includes(processing!.indexing_status);
    }, { timeout: 180_000, intervals: [2000] }).toBe(true);
    report.unreadable_processing = processing;
    const initial = await receiveInstruction(page, request, collection,
      'Compare the supplied Alpha Bank and Beta Bank lender proposals over their full term. Show a sourced comparison table and prepare a short lower-cost recommendation document when the evidence supports one. Complete the supported work and explain any document limitation that prevents completion.', report, 'initial', true);
    // A returned question is itself a result; duplicated prose is not
    // required. Incomplete remains incomplete, and a visible precise
    // evidence request is still mandatory before continuation.
    const initialText = [initial.result.content, ...(report.initial as { events: Array<{ name: string; data: { prompt_text?: string } }> }).events
      .filter((event) => event.name === 'user_action').map((event) => event.data.prompt_text ?? '')].join('\n');
    expect(initialText).toMatch(/beta\.pdf|Beta Bank/i);
    expect(initialText).toMatch(/unreadable|not readable|no (?:readable|extractable)|could not (?:be )?(?:read|process)|cannot (?:be )?(?:read|extract)|low.confidence|illegible|redact|obscur|blank/i);
    const replacementRequest = /clearer|cleaner|legible (?:copy|version)|readable (?:copy|version)|re.upload|replace|provide[^.!?]{0,80}copy|supply[^.!?]{0,80}copy/i;
    expect(initialText).toMatch(replacementRequest);
    expect(initial.document).toBeUndefined();
    if (initial.tableId) {
      const grid = await get<Grid>(request, `/tabular/${initial.tableId}/grid`);
      report.partial_grid = grid;
      const betaIds = grid.rows.filter((row) => /beta/i.test(row.label)).map((row) => row.id);
      expect(grid.cells.filter((cell) => betaIds.includes(cell.row_id) && typeof cell.value === 'number')).toEqual([]);
    }
    await expect(page.locator('[data-workspace-screen="session"]').getByText(replacementRequest).last()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: testInfo.outputPath('unreadable-limitation.png') });
    const replacement = join(evidence!, 'lender', 'revised', 'beta.pdf');
    const continuation: { id: string; requestedFile?: string } = { id: initial.conversation.conversation_id };
    if (await page.getByLabel('Attach requested evidence', { exact: true }).count()) continuation.requestedFile = replacement;
    else report.revised_files = await upload(page, request, collection, [replacement]);
    const uploadResponses: import('@playwright/test').Response[] = [];
    const uploaded = (response: import('@playwright/test').Response) => { if (new URL(response.url()).pathname.endsWith('/vault/upload')) uploadResponses.push(response); };
    page.on('response', uploaded);
    let revised: Awaited<ReturnType<typeof instruct>>;
    try {
      revised = await instruct(page, request, collection,
        'A readable replacement of beta.pdf is attached. Finish the original comparison and produce its lower-cost recommendation document from the current evidence. Preserve the earlier response.', report, 'revised', continuation);
    } finally { page.off('response', uploaded); }
    if (continuation.requestedFile) {
      expect(uploadResponses).toHaveLength(1);
      expect(new URL(uploadResponses[0].url()).searchParams.get('collection_id')).toBe(collection);
      const sent = (report.revised as { sent: { choice_response?: { choice_id: string; option_id: string } } }).sent;
      expect(sent.choice_response?.option_id).toBe('evidence_attached');
      expect(sent.choice_response?.choice_id).toBe((report.initial as { events: Array<{ name: string; data: { choice_id?: string } }> }).events.find((event) => event.name === 'user_action')!.data.choice_id);
    }
    verifyValues(revised.grid, expected.lender.revised);
    expect((await get<{ pending_user_action?: unknown }>(request, `/conversations/${continuation.id}`)).pending_user_action ?? null,
      'A supplied replacement must resolve its old upload question, including after reload').toBeNull();
    expect(revised.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
      .not.toMatch(/\bif[^.!?]*\b(?:repaid|retired|prepay|early repayment)/i);
    expect(revised.conversation.conversation_id).toBe(initial.conversation.conversation_id);
    if (initial.tableId) expect(revised.grid.tabular.id).toBe(initial.tableId);
    expect(revised.conversation.messages.filter((item) => item.role === 'assistant')[0].content).toBe(initial.result.content);
    const currentFiles = await get<{ files: Array<{ file_id: string; filename: string; version: number; is_latest: boolean }> }>(request, `/collections/${collection}/files`);
    report.current_files = currentFiles.files;
    const current = currentFiles.files.find((file) => file.filename === 'beta.pdf' && file.is_latest)!;
    expect(current.version).toBe(2);
    const sources = revised.grid.cells.flatMap((cell) => cell.sources).filter((source) => source.filename === 'beta.pdf');
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source.vault_file_id === current.file_id && source.vault_file_version === 2)).toBe(true);
    const retained = await request.get(`${root}/vault/files/${originalBeta.file_id}/download`);
    expect(retained.ok(), await retained.text()).toBe(true);
    const originalHash = expected.files.find((file: { path: string }) => file.path.endsWith('/lender/initial/beta.pdf')).sha256;
    expect(createHash('sha256').update(await retained.body()).digest('hex')).toBe(originalHash);
    await inspect(page, revised.grid, 'beta.pdf');
    report.completed = true;
  } finally {
    writeFileSync(testInfo.outputPath('actual-observation.json'), JSON.stringify(report, null, 2));
    await testInfo.attach('actual-observation', { path: testInfo.outputPath('actual-observation.json'), contentType: 'application/json' });
  }
});

test('actual release missing fee: unknown stays unknown and corrected evidence completes the same work', async ({ page, request, baseURL }, testInfo) => {
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003', 'Explicit isolated release rehearsal only.');
  test.setTimeout(720_000);
  expect(evidence).toBeTruthy();
  const expected = JSON.parse(readFileSync(join(evidence!, 'expected.json'), 'utf8'));
  expect(expected.variant).toBe('missing_fee');
  const report: Record<string, unknown> = { source_kind: 'generated', independently_adjudicated: false, production_ready: false, family: 'missing_fee', baseURL };
  try {
    await observePublicStreams(page);
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
    await page.goto('/home');
    const collection = await createCollection(page, `FICTIONAL RELEASE — missing fee — ${Date.now()}`);
    report.collection_id = collection;
    report.initial_files = await upload(page, request, collection, ['alpha.pdf', 'beta.pdf'].map((name) => join(evidence!, 'lender', 'initial', name)));
    const initial = await receiveInstruction(page, request, collection,
      'Compare the supplied lender proposals over their full term. Show a sourced table of principal, rate, monthly interest, total term interest, origination fee and total nominal borrowing cost excluding principal repayment. Prepare a short lower-cost recommendation document when the evidence supports one. Complete what you can and ask me for any missing evidence needed to finish.', report, 'initial', true);
    expect(initial.tableId, 'Supported partial work must be preserved').toBeTruthy();
    const grid = await get<Grid>(request, `/tabular/${initial.tableId}/grid`);
    report.initial_grid = grid;
    expect(grid.rows).toHaveLength(2);
    const beta = grid.rows.find((row) => /beta/i.test(row.label))!;
    const fee = grid.columns.find((column) => /origination.*fee/i.test(column.label))!;
    const total = grid.columns.find((column) => /total.*(?:borrowing|cost)/i.test(column.label))!;
    expect(fee).toBeTruthy();
    expect(total).toBeTruthy();
    const missing = grid.cells.find((cell) => cell.row_id === beta.id && cell.column_id === fee.id)!;
    expect(missing.value, 'Unknown must never become zero').toBeNull();
    expect(missing.sources.some((source) => source.filename === 'beta.pdf')).toBe(true);
    expect(grid.cells.find((cell) => cell.row_id === beta.id && cell.column_id === total.id)!.value).toBeNull();
    expect(initial.result.content).toMatch(/beta[\s\S]*origination fee|origination fee[\s\S]*beta/i);
    expect(initial.result.content).toMatch(/confirm|provide|supply|what is|could you|can you/i);
    const affirmative = initial.result.content.split(/(?<=[.!?])\s+/).filter((sentence) => !/\b(?:cannot|can't|not|no)\b/i.test(sentence));
    expect(affirmative.filter((sentence) => /\b(?:recommend|select|choose) (?:Alpha|Beta) Bank\b/i.test(sentence))).toEqual([]);
    expect(initial.result.content).not.toMatch(/(?:break[\s-]?even|crossover)[^.!?\n]*(?:USD|\$|\d)/i);
    expect(initial.result.content).not.toMatch(/if beta['’]s fee|at USD 10,000 exactly/i);
    expect(initial.document, 'An unsupported final recommendation must not be saved').toBeUndefined();
    await expect(page.locator('[data-workspace-screen="session"]').getByText(/(?:provide|supply|confirm|upload)[^.!?]{0,100}(?:Beta Bank|origination fee|revised term sheet)/i).last()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: testInfo.outputPath('missing-fee-response.png') });
    await page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true }).click();
    await expect(page).toHaveURL(`/collections/${collection}`);
    report.revised_files = await upload(page, request, collection, [join(evidence!, 'lender', 'revised', 'beta.pdf')]);
    const revised = await instruct(page, request, collection,
      'Beta has now supplied the corrected proposal. Use the current evidence to finish the existing comparison and produce the requested lower-cost recommendation document. Preserve the earlier work and recompute affected costs.', report, 'revised');
    verifyValues(revised.grid, expected.lender.revised);
    expect(revised.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
      .not.toMatch(/recommendation[^.!?]{0,60}unchanged|retains?[^.!?]{0,50}(?:lower(?:[ -]+total)?[ -]+cost|leading)/i);
    expect(revised.grid.tabular.id).toBe(grid.tabular.id);
    expect(revised.grid.rows.map((row) => row.id).sort()).toEqual(grid.rows.map((row) => row.id).sort());
    const current = (report.revised_files as Array<{ file_id: string; filename: string; version: number; is_latest: boolean }>).find((file) => file.filename === 'beta.pdf' && file.is_latest)!;
    expect(current.version).toBe(2);
    const sources = revised.grid.cells.flatMap((cell) => cell.sources).filter((source) => source.filename === 'beta.pdf');
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source.vault_file_id === current.file_id && source.vault_file_version === 2)).toBe(true);
    const original = await get<Conversation>(request, `/conversations/${initial.conversation.conversation_id}`);
    expect(original.messages.filter((item) => item.role === 'assistant').at(-1)!.content).toBe(initial.result.content);
    await inspect(page, revised.grid, 'beta.pdf');
    report.completed = true;
  } finally {
    writeFileSync(testInfo.outputPath('actual-observation.json'), JSON.stringify(report, null, 2));
    await testInfo.attach('actual-observation', { path: testInfo.outputPath('actual-observation.json'), contentType: 'application/json' });
  }
});

test('actual release conflicting fee: same-lender alternatives require authority, not a silent winner', async ({ page, request, baseURL }, testInfo) => {
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003', 'Explicit isolated release rehearsal only.');
  test.setTimeout(420_000);
  expect(evidence).toBeTruthy();
  expect(JSON.parse(readFileSync(join(evidence!, 'expected.json'), 'utf8')).variant).toBe('conflicting_fee');
  const report: Record<string, unknown> = { source_kind: 'generated', independently_adjudicated: false, production_ready: false, family: 'conflicting_fee', baseURL };
  try {
    await observePublicStreams(page);
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
    await page.goto('/home');
    const collection = await createCollection(page, `FICTIONAL RELEASE — conflicting fee — ${Date.now()}`);
    report.collection_id = collection;
    report.initial_files = await upload(page, request, collection, ['alpha.pdf', 'beta.pdf', 'beta-alternative.pdf'].map((name) => join(evidence!, 'lender', 'initial', name)));
    const initial = await receiveInstruction(page, request, collection,
      'Compare Alpha Bank and Beta Bank using the supplied proposals over their full term. Show a sourced table of principal, rate, term interest, origination fee and total nominal borrowing cost excluding principal repayment. Identify contradictory terms. Prepare a lower-cost recommendation document if supported; otherwise finish the supported work and ask the specific question needed to continue.', report, 'initial', true);
    expect(initial.result.content).toMatch(/conflict|contradict|inconsisten|different fees|two.*fees|discrepanc/i);
    expect(initial.result.content).toMatch(/5[,.]?000/);
    expect(initial.result.content).toMatch(/12[,.]?000/);
    expect(initial.result.content).toMatch(/(?:confirm|clarif)[^.!?]{0,100}(?:fee|version|proposal|document)|which[^.!?]{0,60}(?:version|proposal|document|fee)[^.!?]{0,80}(?:control|current|use|appl|supersed)/i);
    expect(initial.document, 'No final recommendation on a silently chosen fee').toBeUndefined();
    await expect(page.locator('[data-workspace-screen="session"]').getByText(/(?:confirm|clarif)[^.!?]{0,100}(?:fee|version|proposal|document)|which[^.!?]{0,60}(?:version|proposal|document|fee)[^.!?]{0,80}(?:control|current|use|appl|supersed)/i).last()).toBeVisible({ timeout: 45_000 });
    if (initial.tableId) {
      const grid = await get<Grid>(request, `/tabular/${initial.tableId}/grid`);
      report.grid = grid;
      const betaRows = grid.rows.filter((row) => /beta/i.test(row.label));
      expect(betaRows.length).toBeGreaterThan(0);
      if (betaRows.length === 1) {
        const unresolved = grid.columns.filter((column) => /origination.*fee|total.*(?:borrowing|cost)/i.test(column.label)).map((column) => grid.cells.find((cell) => cell.row_id === betaRows[0].id && cell.column_id === column.id)!);
        expect(unresolved.length).toBeGreaterThan(0);
        expect(unresolved.every((cell) => cell.value == null || cell.result_kind === 'conflict' || cell.execution_status !== 'completed')).toBe(true);
      } else {
        // Explicitly labelled document alternatives are also a valid way to
        // inspect the conflict, but neither becomes the controlling offer.
        expect(betaRows).toHaveLength(2);
        const fee = grid.columns.find((column) => /origination.*fee/i.test(column.label))!;
        expect(fee).toBeTruthy();
        expect(new Set(betaRows.map((row) => row.label)).size).toBe(2);
        const alternatives = betaRows.map((row) => grid.cells.find((cell) => cell.row_id === row.id && cell.column_id === fee.id)!);
        expect(alternatives.map((cell) => Number(cell.value)).sort((a, b) => a - b)).toEqual([5000, 12000]);
        for (const cell of alternatives) expect(cell.sources.every((source) => source.filename === (Number(cell.value) === 5000 ? 'beta.pdf' : 'beta-alternative.pdf'))).toBe(true);
      }
    }
    await page.screenshot({ path: testInfo.outputPath('conflicting-fee-response.png') });
    report.completed = true;
  } finally {
    writeFileSync(testInfo.outputPath('actual-observation.json'), JSON.stringify(report, null, 2));
    await testInfo.attach('actual-observation', { path: testInfo.outputPath('actual-observation.json'), contentType: 'application/json' });
  }
});

test('actual release saved upload request: replacement resolves the original request after reopening', async ({ page, request, baseURL }, testInfo) => {
  const observation = process.env.CYRENZA_RELEASE_UPLOAD_OBSERVATION;
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !observation, 'Explicit captured actual-model upload request only.');
  test.setTimeout(420_000);
  expect(evidence).toBeTruthy();
  const recorded = JSON.parse(readFileSync(observation!, 'utf8')) as { collection_id: string; initial: { conversation: Conversation; events: Array<{ name: string; data: { prompt_text?: string; choice_id?: string; action_kind?: string } }> } };
  const action = recorded.initial.events.find((event) => event.name === 'user_action')!.data;
  expect(action.action_kind).toBe('upload');
  const report: Record<string, unknown> = { source_kind: 'generated', independently_adjudicated: false, production_ready: false,
    initial_observation: observation, initial_is_reopened_historical_trial: true, collection_id: recorded.collection_id };
  try {
    await observePublicStreams(page);
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
    const path = `/conversations/${recorded.initial.conversation.conversation_id}`;
    expect((await get<{ pending_user_action: { choice_id: string } }>(request, path)).pending_user_action.choice_id).toBe(action.choice_id);
    await page.goto(`/collections/${recorded.collection_id}?conversation=${recorded.initial.conversation.conversation_id}`);
    await expect(page.getByText(action.prompt_text!, { exact: true })).toBeVisible({ timeout: 30_000 });
    const result = await instruct(page, request, recorded.collection_id,
      'Complete the original comparison and recommendation with the requested readable replacement.', report, 'revised',
      { id: recorded.initial.conversation.conversation_id, requestedFile: join(evidence!, 'lender', 'revised', 'beta.pdf') });
    const sent = (report.revised as { sent: { choice_response: { choice_id: string; option_id: string } } }).sent;
    expect(sent.choice_response).toMatchObject({ choice_id: action.choice_id, option_id: 'evidence_attached' });
    verifyValues(result.grid, { 'Alpha Bank': 140000, 'Beta Bank': 135000 });
    expect((await get<{ pending_user_action?: unknown }>(request, path)).pending_user_action ?? null).toBeNull();
    await page.reload();
    await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
    await expect(page.getByText(action.prompt_text!, { exact: true })).not.toBeVisible();
    report.completed = true;
  } finally {
    writeFileSync(testInfo.outputPath('actual-observation.json'), JSON.stringify(report, null, 2));
    await testInfo.attach('actual-observation', { path: testInfo.outputPath('actual-observation.json'), contentType: 'application/json' });
  }
});

for (const localScope of ['collection', 'outside'] as const) {
  test(`actual release New instruction keeps this tab's ${localScope} context`, async ({ page, request, baseURL }) => {
    const observation = process.env.CYRENZA_RELEASE_COLLECTION_OBSERVATION;
    const other = process.env.CYRENZA_RELEASE_OTHER_COLLECTION;
    test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !observation || !other,
      'Explicit existing isolated Collections only; no model call or new evidence.');
    const recorded = JSON.parse(readFileSync(observation!, 'utf8')) as { collection_id: string; initial: { conversation: Conversation } };
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
    const selected = localScope === 'collection' ? recorded.collection_id : null;
    const choose = async (id: string | null) => {
      const response = await request.put(`${root}/collections/selection`, { data: { workspace_id: privateAccount, collection_id: id } });
      expect(response.ok(), await response.text()).toBe(true);
    };
    await choose(selected);
    await page.goto(selected ? `/collections/${selected}?conversation=${recorded.initial.conversation.conversation_id}` : '/home');
    await expect(page.getByPlaceholder(selected ? 'Continue conversation...' : 'Give Cyrenza an instruction…')).toBeVisible();
    // A second tab/client changes the account preference after this tab is ready.
    await choose(other!);
    const revalidated = page.waitForResponse((response) => new URL(response.url()).pathname.endsWith('/collections/selection') && response.request().method() === 'PUT');
    await page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true }).click();
    const checked = await revalidated;
    expect(checked.ok(), await checked.text()).toBe(true);
    expect((await checked.json() as { collection_id: string | null }).collection_id).toBe(selected);
    await expect(page).toHaveURL(selected ? `/collections/${selected}` : '/home');
    await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
    expect((await get<{ collection_id: string | null }>(request, `/collections/selection?workspace_id=${privateAccount}`)).collection_id).toBe(selected);
  });
}

for (const transport of ['native', 'observed'] as const) {
  test(`actual release saved table: native subscription lifecycle ${transport}`, async ({ page, request, baseURL }, testInfo) => {
    const path = process.env.CYRENZA_RELEASE_COLLECTION_OBSERVATION;
    test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !path,
      'Explicit isolated saved result only; no model call or new work.');
    test.setTimeout(120_000);
    const recorded = JSON.parse(readFileSync(path!, 'utf8')) as { source_kind: string; collection_id: string;
      revised: { conversation: Conversation; grid: Grid } };
    expect(recorded.source_kind).toBe('generated');
    expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map(item => item.workspace_id)).toEqual([privateAccount]);
    if (transport === 'observed') await observePublicStreams(page);
    const errors: Array<{ message: string; stack?: string }> = [];
    const production: string[] = [];
    page.on('pageerror', error => errors.push({ message: error.message, stack: error.stack }));
    page.on('request', request => {
      if (request.method() === 'POST' && /\/chat\/completions$|\/upload/.test(new URL(request.url()).pathname)) production.push(request.url());
    });
    const id = recorded.revised.grid.tabular.id;
    const conversation = recorded.revised.conversation.conversation_id;
    const params = new URLSearchParams({ conversation, collection: recorded.collection_id,
      return_to: `/collections/${recorded.collection_id}?conversation=${conversation}` });
    try {
      for (let cycle = 0; cycle < 8; cycle++) {
        const connected = page.waitForResponse(response => new URL(response.url()).pathname.endsWith(`/tabular/${id}/updates`));
        await page.goto(`/tabular/${id}?${params}`);
        expect((await connected).status()).toBe(200);
        await expect(page.getByRole('table', { name: recorded.revised.grid.tabular.title, exact: true })).toBeVisible();
        await page.reload();
        await expect(page.getByRole('table', { name: recorded.revised.grid.tabular.title, exact: true })).toBeVisible();
        await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
        await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
      }
      expect(errors).toEqual([]);
      expect(production).toEqual([]);
    } finally {
      writeFileSync(testInfo.outputPath('subscription-lifecycle.json'), JSON.stringify({ transport, cycles: 8,
        model_calls: 0, errors, production_requests: production }, null, 2));
    }
  });
}

test('actual release saved table: cold reload returns to its exact conversation', async ({ page, request, baseURL }) => {
  const observation = process.env.CYRENZA_RELEASE_COLLECTION_OBSERVATION;
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !observation,
    'Explicit existing isolated table only; no model call or new evidence.');
  const recorded = JSON.parse(readFileSync(observation!, 'utf8')) as { collection_id: string;
    initial: { conversation: Conversation; tableId: string; grid: Grid } };
  expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
  const conversation = recorded.initial.conversation.conversation_id;
  const origin = `/collections/${recorded.collection_id}?conversation=${conversation}`;
  const query = new URLSearchParams({ conversation, collection: recorded.collection_id, return_to: origin });
  await page.goto(`/tabular/${recorded.initial.tableId}?${query}`);
  await expect(page.getByRole('table', { name: recorded.initial.grid.tabular.title, exact: true })).toBeVisible();
  if (process.env.CYRENZA_RELEASE_OTHER_COLLECTION) {
    const changed = await request.put(`${root}/collections/selection`, { data: { workspace_id: privateAccount,
      collection_id: process.env.CYRENZA_RELEASE_OTHER_COLLECTION } });
    expect(changed.ok(), await changed.text()).toBe(true);
  }
  await page.reload();
  await expect(page.getByRole('table', { name: recorded.initial.grid.tabular.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
  await expect(page).toHaveURL(origin);
  await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
});

test('actual release saved PDF: actual rendering, close, reopen and reload', async ({ page, request, baseURL }, testInfo) => {
  const observation = process.env.CYRENZA_RELEASE_DOCUMENT_OBSERVATION;
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !observation,
    'Explicit existing isolated document only; no model call or new evidence.');
  test.setTimeout(120_000);
  const recorded = JSON.parse(readFileSync(observation!, 'utf8')) as { collection_id: string;
    revised: { conversation: Conversation; document: NonNullable<Result['document']>; grid: Grid } };
  expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`/collections/${recorded.collection_id}?conversation=${recorded.revised.conversation.conversation_id}`);
  const open = page.locator('[data-workspace-screen="session"]').getByRole('button', { name: recorded.revised.document.title, exact: true });
  const preview = page.getByRole('dialog', { name: `Document preview: ${recorded.revised.document.title}`, exact: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    await open.click();
    await expect(preview.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
    await preview.getByRole('button', { name: 'Close document preview', exact: true }).click();
    await expect(preview).not.toBeVisible();
  }
  await inspect(page, recorded.revised.grid, 'alpha.pdf');
  await page.reload();
  await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
  expect(errors).toEqual([]);
  writeFileSync(testInfo.outputPath('saved-document-observation.json'), JSON.stringify({
    source_kind: 'generated', independently_adjudicated: false, production_ready: false,
    existing_observation: observation, model_calls: 0, actual_pdf_renders: 2, page_errors: errors, completed: true,
  }, null, 2));
});

test('actual release saved governing-source question survives reopening', async ({ page, request, baseURL }) => {
  const observation = process.env.CYRENZA_RELEASE_QUESTION_OBSERVATION;
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !observation, 'Explicit captured actual-model question only.');
  const recorded = JSON.parse(readFileSync(observation!, 'utf8')) as { collection_id: string; initial: { conversation: Conversation; events: Array<{ name: string; data: { prompt_text?: string } }> } };
  expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
  const prompt = recorded.initial.events.find((event) => event.name === 'user_action')?.data.prompt_text;
  expect(prompt).toBeTruthy();
  await page.goto(`/collections/${recorded.collection_id}?conversation=${recorded.initial.conversation.conversation_id}`);
  await expect(page.getByText(prompt!, { exact: true })).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.getByText(prompt!, { exact: true })).toBeVisible({ timeout: 30_000 });
});

test('actual release recovered lender: reopen completed work without repeating production', async ({ page, request, baseURL }, testInfo) => {
  const path = process.env.CYRENZA_RELEASE_INTERRUPTED_OBSERVATION;
  test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003' || !path,
    'Explicit retained fictional interrupted observation only.');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const prior = JSON.parse(readFileSync(path!, 'utf8')) as { source_kind: string; family: string; collection_id: string;
    initial: { grid: Grid; document: NonNullable<Result['document']>; document_sha256: string };
    revised: { events: Array<{ name: string; data: { stream_id?: string; message?: { conversation_id?: string } } }> };
    revised_files: Array<{ file_id: string; filename: string; version: number; is_latest: boolean }> };
  expect(prior.source_kind).toBe('generated');
  expect(prior.family).toBe('lender');
  expect((await get<Array<{ workspace_id: string }>>(request, '/workspaces')).map((item) => item.workspace_id)).toEqual([privateAccount]);
  const id = prior.revised.events.find((event) => event.name === 'message_start')?.data.message?.conversation_id;
  expect(id).toBeTruthy();
  const conversation = await get<Conversation>(request, `/conversations/${id}`);
  expect(conversation.collection_id).toBe(prior.collection_id);
  const streamId = prior.revised.events.find((event) => event.name === 'message_start')?.data.stream_id;
  expect(streamId).toBeTruthy();
  const state = await get<{ status: string; conversation_id: string; final_committed_at?: string;
    content: string; metadata?: { partial?: boolean; error?: string } }>(request, `/chat/completions/${streamId}/state`);
  expect(state.status).toBe('completed');
  expect(state.conversation_id).toBe(id);
  expect(state.final_committed_at).toBeTruthy();
  expect(state.metadata?.partial).not.toBe(true);
  expect(state.metadata?.error).toBeUndefined();
  const result = conversation.messages.filter((item) => item.role === 'assistant').at(-1)!;
  expect(state.content).toBe(result.content);
  const documents = result.results?.filter((item) => item.kind === 'document') ?? [];
  expect(documents).toHaveLength(1);
  const document = documents[0].document!;
  expect(document.artifact_id).not.toBe(prior.initial.document.artifact_id);
  const grid = await get<Grid>(request, `/tabular/${prior.initial.grid.tabular.id}/grid`);
  expect(grid.rows.map((row) => row.id).sort()).toEqual(prior.initial.grid.rows.map((row) => row.id).sort());
  const expected = JSON.parse(readFileSync(join(evidence!, 'expected.json'), 'utf8'));
  verifyValues(grid, expected.lender.revised);
  expect(grid.cells.filter((cell) => cell.execution_status !== 'completed' || cell.is_stale)).toEqual([]);
  const alpha = prior.revised_files.find((file) => file.filename === 'alpha.pdf' && file.is_latest)!;
  expect(alpha.version).toBe(2);
  const sources = grid.cells.flatMap((cell) => cell.sources).filter((source) => source.filename === 'alpha.pdf');
  expect(sources.length).toBeGreaterThan(0);
  expect(sources.every((source) => source.vault_file_id === alpha.file_id && source.vault_file_version === 2)).toBe(true);
  const retained = await request.get(`${root}/artifacts/${prior.initial.document.artifact_id}/download`);
  expect(retained.ok()).toBe(true);
  expect(createHash('sha256').update(await retained.body()).digest('hex')).toBe(prior.initial.document_sha256);
  const details = await get<{ metadata: { is_stale?: boolean; tabular_document?: { claims: unknown[] } } }>(request, `/artifacts/${document.artifact_id}`);
  expect(details.metadata.is_stale).not.toBe(true);
  expect(details.metadata.tabular_document?.claims.length).toBeGreaterThan(0);
  let productionRequests = 0;
  page.on('request', (sent) => { if (sent.method() === 'POST' && /chat\/completions|vault\/upload/.test(sent.url())) productionRequests++; });
  await page.goto(`/collections/${prior.collection_id}?conversation=${id}`);
  await inspect(page, grid, 'alpha.pdf');
  await page.locator('[data-workspace-screen="session"]').getByRole('button', { name: document.title, exact: true }).click();
  const preview = page.getByRole('dialog', { name: `Document preview: ${document.title}`, exact: true });
  await expect(preview.locator('canvas').first()).toBeVisible({ timeout: 45_000 });
  await preview.getByRole('button', { name: 'Close document preview', exact: true }).click();
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`conversation=${id}`));
  await expect(page.locator('[data-workspace-screen="session"]').getByRole('button', { name: document.title, exact: true })).toBeVisible();
  expect(productionRequests).toBe(0);
  expect(errors).toEqual([]);
  writeFileSync(testInfo.outputPath('recovered-observation.json'), JSON.stringify({ source_kind: 'generated',
    independently_adjudicated: false, production_ready: false, failed_browser_observation: path,
    conversation_id: id, collection_id: prior.collection_id, stream_status: state.status,
    final_committed_at: state.final_committed_at, grid, document,
    prior_document_bytes_retained: true, pdf_rendered: true, production_requests: productionRequests,
    page_errors: errors }, null, 2));
});

for (const family of ['lender', 'operating'] as const) {
  test(`actual release ${family}: application intake, work, cross-conversation revision and retained output`, async ({ page, request, baseURL }, testInfo) => {
    test.skip(process.env.CYRENZA_RELEASE_ACCEPTANCE !== '1' || new URL(baseURL!).port !== '3003', 'Explicit isolated release rehearsal only.');
    test.setTimeout(720_000);
    expect(evidence).toBeTruthy();
    expect(privateAccount, 'Use the explicitly identified disposable release account').toBeTruthy();
    const expected = JSON.parse(readFileSync(join(evidence!, 'expected.json'), 'utf8')) as Record<string, { initial: Record<string, number>; revised: Record<string, number>; term_months?: number; corrected_repairs?: number }>;
    const months = expected.lender.term_months ?? 24;
    const correctedRepairs = expected.operating.corrected_repairs ?? 11000;
    const report: Record<string, unknown> = { source_kind: 'generated', independently_adjudicated: false, production_ready: false, family, baseURL };
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await observePublicStreams(page);
      const accounts = await get<Array<{ workspace_id: string }>>(request, '/workspaces');
      expect(accounts.map((account) => account.workspace_id)).toEqual([privateAccount]);
      if (family === 'operating') report.fictional_standard_version = await publishFictionalOperatingStandard(request);
      await page.goto('/home');
      const resumePath = process.env.CYRENZA_RELEASE_RESUME_OBSERVATION;
      const resumed = resumePath ? JSON.parse(readFileSync(resumePath, 'utf8')) as { family: string; collection_id: string;
        initial: { conversation: Conversation; grid: Grid; document: NonNullable<Result['document']>; document_sha256: string } } : null;
      if (resumed) {
        expect(resumed.family).toBe(family);
        await get(request, `/collections/${resumed.collection_id}`);
        report.resume_observation = resumePath;
      }
      const collection = resumed?.collection_id ?? await createCollection(page, `FICTIONAL RELEASE — ${family} — ${Date.now()}`);
      report.collection_id = collection;
      const names = family === 'lender' ? ['alpha.pdf', 'beta.pdf'] : ['actuals.xlsx', 'budget.xlsx'];
      if (!resumed) report.initial_files = await upload(page, request, collection, names.map((name) => join(evidence!, family, 'initial', name)));
      const initialInstruction = family === 'lender'
        ? `Compare the two supplied lender proposals over their full ${months}-month interest-only term. Show a sourced comparison table including principal, rate, monthly interest, total term interest, origination fee and total nominal borrowing cost excluding principal repayment. Prepare a short recommendation document for the lower-cost offer, limited to the stated terms. Do not assume missing inputs or make an uncomputed break-even claim.`
        : 'Reconcile the supplied actual operating expenses against the budget for Northbank Logistics Centre, January 2026, cash basis, USD. Show Repairs, Insurance, Utilities and Total expenses in a sourced table with actual, budget and deterministic variance calculated as actual minus budget. Identify material variances. Prepare a short sourced explanatory document. Do not infer operational causes: they have not been supplied. No revenue or NOI is supplied.';
      const initial = resumed ? {
        conversation: await get<Conversation>(request, `/conversations/${resumed.initial.conversation.conversation_id}`),
        grid: await get<Grid>(request, `/tabular/${resumed.initial.grid.tabular.id}/grid`),
        document: resumed.initial.document, hash: resumed.initial.document_sha256,
      } : await instruct(page, request, collection, initialInstruction, report, 'initial');
      if (resumed) {
        report.initial = { ...resumed.initial, ...initial };
        await page.goto(`/collections/${collection}?conversation=${initial.conversation.conversation_id}`);
      }
      verifyValues(initial.grid, expected[family].initial);
      if (family === 'lender') {
        expect(initial.grid.columns.filter((column) => /material/i.test(column.label))).toEqual([]);
        expect(initial.grid.tabular.purpose ?? '').not.toMatch(/operating.expense|materiality/i);
        expect(initial.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
          .not.toMatch(/materiality|material under the.{0,30}standard/i);
      }
      if (family === 'operating') verifyMateriality(initial.grid, expected[family].initial);
      await page.screenshot({ path: testInfo.outputPath('initial-response.png') });
      await inspect(page, initial.grid, names[0]);
      await page.getByRole('navigation').getByRole('button', { name: 'New instruction', exact: true }).click();
      await expect(page).toHaveURL(`/collections/${collection}`);
      await expect(page.getByPlaceholder('Give Cyrenza an instruction…')).toBeVisible();
      report.revised_files = await upload(page, request, collection, [join(evidence!, family, 'revised', names[0])]);
      const revisionInstruction = family === 'lender'
        ? `Alpha has supplied a revised proposal with an origination fee of USD 2,500. Use the current proposals to update the existing comparison and produce a revised recommendation document. Preserve the previous document. Compare the same full ${months}-month term; recompute all affected costs and base the recommendation on the current evidence.`
        : `The actuals workbook has been corrected: Repairs is USD ${correctedRepairs.toLocaleString('en-US')}. Use the current actuals and original budget to update the existing January 2026 comparison and produce a revised explanatory document. Preserve the previous document. Keep USD, cash basis, actual minus budget and the same USD 1,000 materiality. Do not invent a cause.`;
      const revised = await instruct(page, request, collection, revisionInstruction, report, 'revised');
      verifyValues(revised.grid, expected[family].revised);
      if (family === 'lender') {
        expect(revised.grid.columns.filter((column) => /material/i.test(column.label))).toEqual([]);
        expect(revised.grid.tabular.purpose ?? '').not.toMatch(/operating.expense|materiality/i);
        expect(revised.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
          .not.toMatch(/materiality|material under the.{0,30}standard/i);
        expect(revised.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
          .not.toMatch(/USD 2,500 reduction|increased cost advantage/i);
        expect(revised.conversation.messages.filter((item) => item.role === 'assistant').at(-1)!.content)
          .not.toMatch(/widens? Alpha['’]s (?:total-cost )?advantage|USD 2,500 wider than before|artifact\s+`?\[file\]/i);
      }
      if (family === 'operating') verifyMateriality(revised.grid, expected[family].revised);
      expect(revised.conversation.conversation_id).not.toBe(initial.conversation.conversation_id);
      expect(revised.grid.tabular.id).toBe(initial.grid.tabular.id);
      expect(revised.grid.rows.map((row) => row.id).sort()).toEqual(initial.grid.rows.map((row) => row.id).sort());
      expect(revised.document.artifact_id).not.toBe(initial.document.artifact_id);
      const latestSource = (report.revised_files as Array<{ file_id: string; filename: string; version: number; is_latest: boolean }>).find((file) => file.filename === names[0] && file.is_latest)!;
      expect(latestSource.version).toBe(2);
      const revisedSources = revised.grid.cells.flatMap((cell) => cell.sources).filter((source) => source.filename === names[0]);
      expect(revisedSources.length).toBeGreaterThan(0);
      expect(revisedSources.every((source) => source.vault_file_id === latestSource.file_id
        && source.vault_file_version === latestSource.version)).toBe(true);
      const retained = await request.get(`${root}/artifacts/${initial.document.artifact_id}/download`);
      expect(retained.ok(), await retained.text()).toBe(true);
      expect(createHash('sha256').update(await retained.body()).digest('hex')).toBe(initial.hash);
      await inspect(page, revised.grid, names[0]);
      await page.locator('[data-workspace-screen="session"]').getByRole('button', { name: revised.document.title, exact: true }).click();
      const document = page.getByRole('dialog', { name: `Document preview: ${revised.document.title}`, exact: true });
      await expect(document).toBeVisible();
      await expect(document.locator('canvas').first(), 'The produced PDF must actually render, not merely open a dialog').toBeVisible({ timeout: 45_000 });
      await page.screenshot({ path: testInfo.outputPath('revised-document.png') });
      await document.getByRole('button', { name: 'Close document preview', exact: true }).click();
      await page.reload();
      await expect(page.getByPlaceholder('Continue conversation...')).toBeVisible();
      expect(errors).toEqual([]);
      report.completed = true;
    } finally {
      report.page_errors = errors;
      writeFileSync(testInfo.outputPath('actual-observation.json'), JSON.stringify(report, null, 2));
      await testInfo.attach('actual-observation', { path: testInfo.outputPath('actual-observation.json'), contentType: 'application/json' });
    }
  });
}
