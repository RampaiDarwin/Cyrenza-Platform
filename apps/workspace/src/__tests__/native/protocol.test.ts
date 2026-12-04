import { webcrypto } from 'node:crypto';
import { beforeAll, afterAll, vi, it, expect } from 'vitest';
import { makeSnapshot, normalizeContent, contentKey, requireUnchanged, validateOperation, type NativeContext } from '@/lib/native/protocol';

beforeAll(() => vi.stubGlobal('crypto', webcrypto));
afterAll(() => vi.unstubAllGlobals());

const grid = { kind: 'grid' as const, values: [['Subject', 'Actual'], ['Fictional property', 125000]] };
const context = { id: 'context', host: 'excel', conversation_id: 'conversation', workspace_id: 'private', revision: 1, state: 'ready', content_hash: 'backend-hash', capture_file_id: 'capture', external_version: '', result: null, capture_authority: 'authenticated_client_snapshot' } satisfies NativeContext;

it('normalizes text and observed formulas without executing anything', () => {
  expect(normalizeContent({ kind: 'text', text: 'a\r\nb\rc' })).toEqual({ kind: 'text', text: 'a\nb\nc' });
  expect(normalizeContent(grid)).toEqual({ ...grid, formulas: [['', ''], ['', '']] });
  expect(normalizeContent({ ...grid, formulas: [['', ''], ['', '=100000+25000']] })).toMatchObject({ formulas: [['', ''], ['', '=100000+25000']] });
});
it.each([
  { kind: 'grid', values: [] }, { kind: 'grid', values: [[1], [1, 2]] },
  { kind: 'grid', values: [[Number.POSITIVE_INFINITY]] }, { kind: 'grid', values: [[Number.MAX_SAFE_INTEGER + 1]] },
  { kind: 'grid', values: [[{ script: 'x' }]] }, { kind: 'grid', values: [[1]], formulas: [['', '']] },
  { kind: 'grid', values: [[1]], execute: 'script' }, { kind: 'text', text: 'x'.repeat(100001) },
  { kind: 'grid', values: [Array(101).fill('x')] }, { kind: 'grid', values: Array.from({ length: 1001 }, () => [1]) },
  { kind: 'grid', values: Array.from({ length: 201 }, () => Array(100).fill(1)) },
])('rejects unbounded or malformed content %#', value => expect(() => normalizeContent(value)).toThrow());
it('enforces the UTF-8 budget, not only character count', () => {
  expect(() => contentKey({ kind: 'text', text: '界'.repeat(90000) })).toThrow(/250 KB/);
});
it('fingerprints unsaved values, formulas, object and target independently', async () => {
  const a = await makeSnapshot('excel', 'file-a', 'sheet:A1:B2', 'Range', grid);
  const identical = await makeSnapshot('excel', 'file-a', 'sheet:A1:B2', 'Renamed label', grid);
  expect(a.externalVersion).toBe(identical.externalVersion);
  for (const b of [await makeSnapshot('excel', 'copied-file', 'sheet:A1:B2', 'Range', grid), await makeSnapshot('excel', 'file-a', 'sheet:C1:D2', 'Range', grid), await makeSnapshot('excel', 'file-a', 'sheet:A1:B2', 'Range', { ...grid, formulas: [['', ''], ['', '=125000']] })]) expect(() => requireUnchanged(a, b)).toThrow(/changed/);
});
it('validates exact typed operations and literal dimensions before host insertion', async () => {
  const before = await makeSnapshot('excel', 'file-a', 'sheet:A1:B2', 'Range', grid);
  const current = { ...context, external_version: before.externalVersion };
  const operation = { kind: 'replace_table_values', target_id: before.targetId, before_hash: current.content_hash, external_version: before.externalVersion, scope: 'bound_target_only', strings_are_literal: true, after: grid };
  expect(validateOperation(operation, current, before).after).toEqual(normalizeContent(grid));
  for (const change of [{ target_id: 'other' }, { scope: 'workbook' }, { strings_are_literal: false }, { before_hash: 'old' }, { external_version: 'old' }, { kind: 'run_script' }, { code: 'danger' }, { after: { kind: 'grid', values: [[1]] } }]) expect(() => validateOperation({ ...operation, ...change }, current, before)).toThrow();
  for (const text of ['=HYPERLINK("https://evil")', ' +SUM(A1)', '-1', '@SUM(A1)', "'formula"]) expect(() => validateOperation({ ...operation, after: { ...grid, values: [['Subject', 'Actual'], ['Fictional property', text]] } }, current, before)).toThrow(/Formula/);
});
