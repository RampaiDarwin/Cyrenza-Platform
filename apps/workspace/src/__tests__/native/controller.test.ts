import { webcrypto } from 'node:crypto';
import { beforeEach, afterEach, vi, it, expect } from 'vitest';
import { NativeController } from '@/lib/native/controller';
import { nativeReceipts } from '@/lib/native/receipts';
import { nativeApi } from '@/lib/api/native';
import { makeSnapshot, type NativeContext, type NativeEdit, type NativeHostAdapter, type NativeSnapshot } from '@/lib/native/protocol';

vi.mock('@/lib/api/native', () => ({ nativeApi: { bind: vi.fn(), resolve: vi.fn(), capture: vi.fn(), correct: vi.fn(), plan: vi.fn(), begin: vi.fn(), readback: vi.fn() } }));
const api = vi.mocked(nativeApi);
let snapshot: NativeSnapshot;
let context: NativeContext;
let host: NativeHostAdapter;
let client: NativeController;
let receipts: ReturnType<typeof nativeReceipts>;
const edit: NativeEdit = { id: 'edit', context_id: 'context', state: 'planned', base_revision: 1, after_hash: 'after-hash', operation: null, verification: 'not_observed' };

beforeEach(async () => {
  vi.stubGlobal('crypto', webcrypto); vi.clearAllMocks(); localStorage.clear();
  snapshot = await makeSnapshot('excel', 'https://files.test/original.xlsx', 'sheet:A1:B2', 'Fictional range', { kind: 'grid', values: [['Subject', 'Actual'], ['Fictional property', 125000]] });
  context = { id: 'context', host: 'excel', conversation_id: 'conversation', workspace_id: 'private', revision: 1, state: 'ready', capture_file_id: 'capture', content_hash: 'backend-hash', external_version: snapshot.externalVersion, result: null, capture_authority: 'authenticated_client_snapshot' };
  host = { host: 'excel', read: vi.fn(async () => snapshot), replace: vi.fn(async operation => { snapshot = await makeSnapshot('excel', snapshot.objectId, snapshot.targetId, snapshot.label, operation.after); }), watch: vi.fn(async () => () => {}), dispose: vi.fn() };
  receipts = nativeReceipts(localStorage, 'controlled-fixture-professional');
  api.bind.mockResolvedValue(context); api.resolve.mockResolvedValue(context); api.capture.mockResolvedValue(context);
  api.plan.mockResolvedValue(edit);
  api.begin.mockImplementation(async () => ({ ...edit, state: 'applying', operation: { kind: 'replace_table_values', target_id: snapshot.targetId, before_hash: context.content_hash, external_version: snapshot.externalVersion, scope: 'bound_target_only', strings_are_literal: true, after: { kind: 'grid', values: [['Subject', 'Actual'], ['Fictional property', 115000]] } } }));
  api.readback.mockResolvedValue({ ...edit, state: 'applied', verification: 'client_readback_matched' });
  client = new NativeController(host, 'personal-outlook', receipts, api);
});
afterEach(() => vi.unstubAllGlobals());

it('uses exact current capture and returned private conversation, never browser defaults', async () => {
  await client.capture();
  expect(api.bind).toHaveBeenCalledWith({ connector_id: 'personal-outlook', object_id: snapshot.objectId, target_id: snapshot.targetId, host: 'excel' });
  expect(await client.instruction('Reconcile the operating results')).toEqual({ message: 'Reconcile the operating results', conversation_id: 'conversation', workspace_id: 'private', collection_id: null, stream: true, native_contexts: [{ connector_id: 'personal-outlook', object_id: snapshot.objectId, target_id: snapshot.targetId, context_id: 'context', expected_revision: 1 }] });
});
it.each(['processing', 'failed', 'rejected', 'empty'] as const)('never admits %s material', async state => {
  context.state = state; await client.capture();
  await expect(client.instruction('Use it')).rejects.toThrow(/not ready/);
});
it('freshly reauthorizes a saved binding and does not fall back after denial', async () => {
  await client.capture(); api.bind.mockClear(); api.resolve.mockRejectedValue(new Error('Access revoked'));
  const reopened = new NativeController(host, 'personal-outlook', receipts, api);
  await expect(reopened.capture()).rejects.toThrow(/revoked/); expect(api.bind).not.toHaveBeenCalled();
});
it('a copy gets no inherited conversation or result', async () => {
  await client.capture(); api.bind.mockClear();
  snapshot = await makeSnapshot('excel', 'https://files.test/copy.xlsx', snapshot.targetId, snapshot.label, snapshot.content);
  await new NativeController(host, 'personal-outlook', receipts, api).capture();
  expect(api.bind.mock.calls[0][0]).not.toHaveProperty('conversation_id');
  expect(api.bind.mock.calls[0][0]).not.toHaveProperty('result');
});
it('plans, issues once, inserts bounded values and reports actual read-back at the issued base revision', async () => {
  await client.capture();
  const receipt = await client.apply({ kind: 'tabular', id: 'table' });
  expect(receipt.verification).toBe('client_readback_matched');
  expect(host.replace).toHaveBeenCalledTimes(1); expect(api.begin).toHaveBeenCalledTimes(1);
  expect(api.readback.mock.calls[0][2]).toMatchObject({ expected_revision: 1, content: { values: [['Subject', 'Actual'], ['Fictional property', 115000]] } });
  expect(client.hasPendingEdit).toBe(false); expect(client.canCorrect).toBe(true);
});
it('does not overwrite unsaved changes', async () => {
  await client.capture();
  snapshot = await makeSnapshot('excel', snapshot.objectId, snapshot.targetId, snapshot.label, { kind: 'grid', values: [['Subject', 'Actual'], ['Fictional property', 7]] });
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow(/changed/);
  expect(api.begin).not.toHaveBeenCalled(); expect(host.replace).not.toHaveBeenCalled();
});
it('a lost begin response leaves a recoverable receipt, never a second host write', async () => {
  await client.capture(); api.begin.mockRejectedValue(new Error('Response lost'));
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow(/lost/);
  expect(client.hasPendingEdit).toBe(true);
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow(/previous/);
  api.readback.mockResolvedValue({ ...edit, state: 'conflict', verification: 'client_readback_conflict' });
  await client.reconcile();
  expect(api.begin).toHaveBeenCalledTimes(1); expect(host.replace).not.toHaveBeenCalled(); expect(client.hasPendingEdit).toBe(false);
});
it('recovers an uncertain change after the pane reopens without reissuing it', async () => {
  await client.capture(); api.begin.mockRejectedValue(new Error('Response lost'));
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow();
  const reopened = new NativeController(host, 'personal-outlook', receipts, api);
  await expect(reopened.capture()).rejects.toThrow(/read-back/);
  await reopened.reconcile(); expect(api.begin).toHaveBeenCalledTimes(1); expect(host.replace).not.toHaveBeenCalled();
});
it('halts before begin when durable receipt storage fails', async () => {
  await client.capture(); vi.spyOn(receipts, 'savePending').mockImplementation(() => { throw new Error('Storage full'); });
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow(/Storage/);
  expect(api.begin).not.toHaveBeenCalled(); expect(host.replace).not.toHaveBeenCalled();
});
it('rejects hostile operation payloads before touching Office', async () => {
  await client.capture(); api.begin.mockResolvedValue({ ...edit, state: 'applying', operation: { kind: 'run_javascript', code: 'danger' } });
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow(/proposed change/);
  expect(host.replace).not.toHaveBeenCalled(); expect(client.hasPendingEdit).toBe(true);
});
it('does not promote cell changes without explicit correction intent', async () => {
  await client.capture(); await client.apply({ kind: 'tabular', id: 'table' });
  expect(api.correct).not.toHaveBeenCalled();
  await expect(client.correct('  ')).rejects.toThrow(/Describe/);
  await client.correct('The actual rent is 115000, not 125000');
  expect(api.correct.mock.calls[0][1]).toMatchObject({ applied_edit_id: 'edit', reason: 'The actual rent is 115000, not 125000' });
  expect(api.correct.mock.calls[0][1]).not.toHaveProperty('values');
});
it('refuses reconciliation under another selected target', async () => {
  await client.capture(); api.begin.mockRejectedValue(new Error('lost'));
  await expect(client.apply({ kind: 'tabular', id: 'table' })).rejects.toThrow();
  snapshot = await makeSnapshot('excel', 'https://files.test/other.xlsx', snapshot.targetId, snapshot.label, snapshot.content);
  await expect(client.reconcile()).rejects.toThrow(/original/); expect(api.readback).not.toHaveBeenCalled();
});
it('stores references, never source bytes or executable write payloads', async () => {
  await client.capture(); await client.apply({ kind: 'tabular', id: 'table' });
  expect(JSON.stringify({ ...localStorage })).not.toMatch(/Fictional property|115000|125000|replace_table_values|access_token/);
});
