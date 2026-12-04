import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { ExcelHostAdapter, OutlookHostAdapter, WordHostAdapter } from '@/lib/native/office';
import { validateOperation, type NativeContext } from '@/lib/native/protocol';

let file = 'https://fixture.invalid/original.xlsx';
let values: (string | number)[][];
let formula: string[][];
let selection = 'Sheet!A1:B2';
let syncCount: number;
let mutateOnSync: number;
let written: unknown;
const removals = vi.fn();
let onItemChanged: () => void;
let itemId: string;
let selectionText: string;
let parentId: number | null;
let wordReplaced: string | null;
let wrappers: number;
const wordContext = {
  sync: async () => {},
  document: {
    getSelection: () => ({ text: selectionText, load() {}, parentContentControlOrNullObject: { isNullObject: parentId === null, id: parentId, load() {} }, insertContentControl: () => { wrappers++; parentId = 42; return { id: 42, title: '', tag: '', load() {} }; } }),
    contentControls: { getById: (id: number) => ({ id, text: selectionText, load() {}, getRange: (scope: string) => {
      expect(scope).toBe('Content'); return { insertText: (text: string, where: string) => { expect(where).toBe('replace'); wordReplaced = text; selectionText = text; } };
    } }) },
  },
};
beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
  file = 'https://fixture.invalid/original.xlsx'; values = [['Subject', 'Rent'], ['Fictional property', 125000]]; formula = [['', ''], ['', '']];
  selection = 'Sheet!A1:B2'; syncCount = 0; mutateOnSync = -1; written = undefined; itemId = 'exact-message';
  selectionText = 'Selected fictional section'; parentId = null; wrappers = 0; wordReplaced = null; vi.clearAllMocks();
  const ctx = {
    sync: async () => { if (++syncCount === mutateOnSync) values[1][1] = 7; },
    workbook: {
      getSelectedRange: () => ({ worksheet: { id: 'sheet', name: 'Sheet', load() {} }, get address() { return selection; }, rowCount: 2, columnCount: 2, load() {},
        get values() { return values; }, set values(next: (string | number)[][]) { written = next; values = next; }, get formulas() { return formula; } }),
      onSelectionChanged: { add: () => ({ context: ctx, remove: removals }) }, worksheets: { onChanged: { add: () => ({ context: ctx, remove: removals }) } },
    },
  };
  vi.stubGlobal('Excel', { run: async (first: unknown, second?: (context: unknown) => Promise<unknown>) => second ? second(ctx) : (first as (context: unknown) => Promise<unknown>)(ctx) });
  vi.stubGlobal('Word', { run: async (action: (context: typeof wordContext) => Promise<unknown>) => action(wordContext), InsertLocation: { replace: 'replace' } });
  vi.stubGlobal('Office', {
    AsyncResultStatus: { Succeeded: 'succeeded' }, CoercionType: { Text: 'text' }, EventType: { ItemChanged: 'ItemChanged', DocumentSelectionChanged: 'DocumentSelectionChanged' },
    context: {
      document: { getFilePropertiesAsync: (done: (result: unknown) => void) => done({ status: 'succeeded', value: { url: file } }), addHandlerAsync: (_event: string, _fn: () => void, done: (result: unknown) => void) => done({ status: 'succeeded' }), removeHandlerAsync: removals },
      mailbox: {
        get item() { return { itemId, body: { getAsync: (_coercion: string, done: (result: unknown) => void) => done({ status: 'succeeded', value: 'Current fictional message body' }) } }; },
        addHandlerAsync: (_event: string, fn: () => void, done: (result: unknown) => void) => { onItemChanged = fn; done({ status: 'succeeded' }); }, removeHandlerAsync: removals,
      },
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

async function excelOperation(adapter: ExcelHostAdapter) {
  const before = await adapter.read();
  const context = { content_hash: 'backend-hash', external_version: before.externalVersion } as NativeContext;
  const operation = validateOperation({ kind: 'replace_table_values', target_id: before.targetId, before_hash: context.content_hash, external_version: before.externalVersion, scope: 'bound_target_only', strings_are_literal: true, after: { kind: 'grid', values: [['Subject', 'Rent'], ['Fictional property', 115000]] } }, context, before);
  return { before, operation };
}
it('Excel observes actual values/formulas and writes only the exact bound range', async () => {
  const adapter = new ExcelHostAdapter();
  formula[1][1] = '=100000+25000';
  const { before, operation } = await excelOperation(adapter);
  expect(before.content).toMatchObject({ formulas: [['', ''], ['', '=100000+25000']] });
  await adapter.replace(operation, before);
  expect(written).toEqual([['Subject', 'Rent'], ['Fictional property', 115000]]);
});
it('Excel checks again inside the write batch and catches a concurrent unsaved edit', async () => {
  const adapter = new ExcelHostAdapter(); const { before, operation } = await excelOperation(adapter);
  mutateOnSync = syncCount + 4;
  await expect(adapter.replace(operation, before)).rejects.toThrow(/changed/); expect(written).toBeUndefined();
});
it('Excel refuses changed selection, Save As, and disposal before writing', async () => {
  const adapter = new ExcelHostAdapter(); const { before, operation } = await excelOperation(adapter);
  selection = 'Sheet!C1:D2'; await expect(adapter.replace(operation, before)).rejects.toThrow(/changed/);
  selection = 'Sheet!A1:B2'; file = 'https://fixture.invalid/copied.xlsx'; await expect(adapter.replace(operation, before)).rejects.toThrow(/changed/);
  adapter.dispose(); await expect(adapter.replace(operation, before)).rejects.toThrow(/closed/); expect(written).toBeUndefined();
});
it('Excel removes both session-scoped event handlers when the pane closes', async () => {
  const adapter = new ExcelHostAdapter(); await adapter.watch(() => {}); adapter.dispose();
  await Promise.resolve(); expect(removals).toHaveBeenCalledTimes(2);
});
it('unsaved documents cannot borrow an old association', async () => {
  file = ''; await expect(new ExcelHostAdapter().read()).rejects.toThrow(/Save/);
});
it('Word wraps only an explicit nonempty selection and inserts plain text into that control', async () => {
  const adapter = new WordHostAdapter(); const before = await adapter.read(); expect(wrappers).toBe(1);
  const operation = validateOperation({ kind: 'replace_target_text', target_id: before.targetId, before_hash: 'hash', external_version: before.externalVersion, scope: 'bound_target_only', strings_are_literal: true, after: { kind: 'text', text: '<script>this stays plain text</script>' } }, { content_hash: 'hash', external_version: before.externalVersion } as NativeContext, before);
  await adapter.replace(operation, before); expect(wordReplaced).toBe('<script>this stays plain text</script>'); expect(wrappers).toBe(1);
});
it('Word refuses empty/oversized selection before adding a content control', async () => {
  selectionText = ''; await expect(new WordHostAdapter().read()).rejects.toThrow(/Select/);
  selectionText = 'x'.repeat(100001); await expect(new WordHostAdapter().read()).rejects.toThrow(/smaller/); expect(wrappers).toBe(0);
});
it('Word never silently changes its managed section after cursor movement', async () => {
  const adapter = new WordHostAdapter(); await adapter.read(); parentId = 99;
  await expect(adapter.read()).rejects.toThrow(/managed section/); expect(wrappers).toBe(1);
});
it('Outlook captures only the current saved message and never writes or sends mail', async () => {
  const adapter = new OutlookHostAdapter(); const snapshot = await adapter.read();
  expect(snapshot).toMatchObject({ objectId: 'exact-message', targetId: 'message-body', content: { kind: 'text', text: 'Current fictional message body' } });
  await expect(adapter.replace()).rejects.toThrow(/read-only/);
  itemId = ''; await expect(adapter.read()).rejects.toThrow(/saved message/);
});
it('Outlook observes current-item changes and removes its handler on close', async () => {
  const adapter = new OutlookHostAdapter(); const changed = vi.fn(); await adapter.watch(changed); onItemChanged(); expect(changed).toHaveBeenCalledOnce(); adapter.dispose(); expect(removals).toHaveBeenCalledWith('ItemChanged');
});
