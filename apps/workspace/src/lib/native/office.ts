import { makeSnapshot, requireUnchanged, type NativeHostAdapter, type NativeOperation, type NativeSnapshot } from './protocol';

function officeResult<T>(register: (done: (result: Office.AsyncResult<T>) => void) => void): Promise<T> {
  return new Promise((resolve, reject) => register(result => result.status === Office.AsyncResultStatus.Succeeded
    ? resolve(result.value) : reject(new Error(result.error?.message || 'Office could not read the current item.'))));
}

async function fileIdentity(): Promise<string> {
  const properties = await officeResult<Office.FileProperties>(done => Office.context.document.getFilePropertiesAsync(done));
  if (!properties.url) throw new Error('Save this file before using Cyrenza. Unsaved or copied files cannot reuse another file’s conversation.');
  // This is an exact location hint, not a Graph drive-item ID or an access grant.
  // Save As/move changes it and therefore never inherits the old association.
  return properties.url;
}

function bounded(rows: number, columns: number) {
  if (rows < 1 || columns < 1 || rows > 1000 || columns > 100 || rows * columns > 20_000) throw new Error('Select one rectangular range, not a whole sheet (maximum 20,000 cells).');
}

export class ExcelHostAdapter implements NativeHostAdapter {
  readonly host = 'excel';
  private disposed = false;
  private cleanup: (() => void) | null = null;
  async read(): Promise<NativeSnapshot> {
    if (this.disposed) throw new Error('The Office pane has closed.');
    const objectId = await fileIdentity();
    return Excel.run(async context => {
      const range = context.workbook.getSelectedRange();
      range.load('address,rowCount,columnCount');
      range.worksheet.load('id,name');
      await context.sync();
      bounded(range.rowCount, range.columnCount);
      range.load('values,formulas');
      await context.sync();
      if (objectId !== await fileIdentity()) throw new Error('The open workbook changed during capture.');
      const address = range.address.slice(range.address.lastIndexOf('!') + 1).replace(/\$/g, '');
      // Worksheet ID survives worksheet rename/reordering; address stays bounded.
      const targetId = `${range.worksheet.id}:${address}`;
      const formulas = range.formulas.map(row => row.map(cell => typeof cell === 'string' && cell.startsWith('=') ? cell : ''));
      return makeSnapshot('excel', objectId, targetId, `${range.worksheet.name} · ${address}`, { kind: 'grid', values: range.values, formulas });
    });
  }
  async replace(operation: NativeOperation, before: NativeSnapshot): Promise<void> {
    if (operation.kind !== 'replace_table_values' || operation.after.kind !== 'grid') throw new Error('Only bounded table values can be inserted in Excel.');
    requireUnchanged(before, await this.read());
    await Excel.run(async context => {
      const range = context.workbook.getSelectedRange();
      range.load('address,rowCount,columnCount');
      range.worksheet.load('id');
      await context.sync();
      bounded(range.rowCount, range.columnCount);
      range.load('values,formulas');
      await context.sync();
      const address = range.address.slice(range.address.lastIndexOf('!') + 1).replace(/\$/g, '');
      const actual = await makeSnapshot('excel', await fileIdentity(), `${range.worksheet.id}:${address}`, before.label, {
        kind: 'grid', values: range.values,
        formulas: range.formulas.map(row => row.map(cell => typeof cell === 'string' && cell.startsWith('=') ? cell : '')),
      });
      requireUnchanged(before, actual);
      if (this.disposed || operation.after.kind !== 'grid') throw new Error('The Office pane has closed.');
      if (range.rowCount !== operation.after.values.length || range.columnCount !== operation.after.values[0].length) throw new Error('The result does not fit the bound range.');
      // No resize, formulas, formatting, eval, HTML, macros or neighbouring cells.
      range.values = operation.after.values;
      await context.sync();
    });
  }
  async watch(onChange: () => void): Promise<() => void> {
    const cleanups: Array<() => Promise<void>> = [];
    await Excel.run(async context => {
      const selection = context.workbook.onSelectionChanged.add(async () => onChange());
      cleanups.push(async () => { await Excel.run(selection.context, async ctx => { selection.remove(); await ctx.sync(); }); });
      // Workbook-level changes include edits on the currently managed sheet;
      // callbacks are session scoped and are never treated as correction intent.
      const change = context.workbook.worksheets.onChanged.add(async () => onChange());
      cleanups.push(async () => { await Excel.run(change.context, async ctx => { change.remove(); await ctx.sync(); }); });
      await context.sync();
    });
    const cleanup = () => { for (const remove of cleanups) void remove().catch(() => {}); };
    this.cleanup = cleanup;
    return cleanup;
  }
  dispose() { this.disposed = true; this.cleanup?.(); this.cleanup = null; }
}

export class WordHostAdapter implements NativeHostAdapter {
  readonly host = 'word';
  private target: number | null = null;
  private disposed = false;
  private cleanup: (() => void) | null = null;
  /** First capture wraps only the explicitly selected section, never the body. */
  async read(): Promise<NativeSnapshot> {
    if (this.disposed) throw new Error('The Office pane has closed.');
    const objectId = await fileIdentity();
    return Word.run(async context => {
      const selection = context.document.getSelection();
      selection.load('text');
      const parent = selection.parentContentControlOrNullObject;
      parent.load('id,isNullObject');
      await context.sync();
      if (this.target === null) {
        if (parent.isNullObject) {
          if (!selection.text.trim()) throw new Error('Select the section Cyrenza should use first.');
          if (selection.text.length > 100_000) throw new Error('Select a smaller section (up to 100,000 characters).');
          const managed = selection.insertContentControl();
          managed.title = 'Cyrenza managed section';
          managed.tag = 'cyrenza-section'; // A lookup label, never authority.
          managed.load('id');
          await context.sync();
          this.target = managed.id;
        } else this.target = parent.id;
      } else if (parent.isNullObject || parent.id !== this.target) {
        throw new Error('Return to the selected managed section, or close and reopen the pane to use a different section.');
      }
      const managed = context.document.contentControls.getById(this.target);
      managed.load('id,text');
      await context.sync();
      if (objectId !== await fileIdentity()) throw new Error('The open document changed during capture.');
      return makeSnapshot('word', objectId, `content-control:${this.target}`, 'Selected document section', { kind: 'text', text: managed.text });
    });
  }
  async replace(operation: NativeOperation, before: NativeSnapshot): Promise<void> {
    if (operation.kind !== 'replace_target_text' || operation.after.kind !== 'text' || this.target === null) throw new Error('Only the bound Word section can be updated.');
    requireUnchanged(before, await this.read());
    await Word.run(async context => {
      const managed = context.document.contentControls.getById(this.target!);
      managed.load('id,text');
      await context.sync();
      requireUnchanged(before, await makeSnapshot('word', await fileIdentity(), `content-control:${managed.id}`, before.label, { kind: 'text', text: managed.text }));
      if (this.disposed || operation.after.kind !== 'text') throw new Error('The Office pane has closed.');
      managed.getRange('Content').insertText(operation.after.text, Word.InsertLocation.replace);
      await context.sync();
    });
  }
  async watch(onChange: () => void): Promise<() => void> {
    await officeResult<void>(done => Office.context.document.addHandlerAsync(Office.EventType.DocumentSelectionChanged, onChange, done));
    const cleanup = () => Office.context.document.removeHandlerAsync(Office.EventType.DocumentSelectionChanged, { handler: onChange });
    this.cleanup = cleanup;
    return cleanup;
  }
  dispose() { this.disposed = true; this.cleanup?.(); this.cleanup = null; }
}

export class OutlookHostAdapter implements NativeHostAdapter {
  readonly host = 'outlook';
  private disposed = false;
  private cleanup: (() => void) | null = null;
  async read(): Promise<NativeSnapshot> {
    if (this.disposed) throw new Error('The Office pane has closed.');
    const item = Office.context.mailbox.item;
    // This contract captures the selected existing message, not an unsaved draft,
    // a conversation subject, an attachment copy or the whole mailbox.
    if (!item || !item.itemId) throw new Error('Open a saved message first. Unsaved drafts are not supported.');
    const id = item.itemId;
    const text = await officeResult<string>(done => item.body.getAsync(Office.CoercionType.Text, done));
    if (Office.context.mailbox.item?.itemId !== id) throw new Error('The selected message changed. Capture the new message first.');
    return makeSnapshot('outlook', id, 'message-body', 'Current message', { kind: 'text', text });
  }
  async replace(): Promise<void> { throw new Error('Outlook messages are read-only. Cyrenza does not rewrite or send mail from this pane.'); }
  async watch(onChange: () => void): Promise<() => void> {
    await officeResult<void>(done => Office.context.mailbox.addHandlerAsync(Office.EventType.ItemChanged, onChange, done));
    const cleanup = () => Office.context.mailbox.removeHandlerAsync(Office.EventType.ItemChanged);
    this.cleanup = cleanup;
    return cleanup;
  }
  dispose() { this.disposed = true; this.cleanup?.(); this.cleanup = null; }
}

export async function createOfficeAdapter(): Promise<NativeHostAdapter> {
  const info = await Office.onReady();
  if (info.host === Office.HostType.Excel) {
    if (!Office.context.requirements.isSetSupported('ExcelApi', '1.9')) throw new Error('This Excel version does not support the required selection and change events.');
    return new ExcelHostAdapter();
  }
  if (info.host === Office.HostType.Word) {
    if (!Office.context.requirements.isSetSupported('WordApi', '1.3')) throw new Error('This Word version does not support managed sections.');
    return new WordHostAdapter();
  }
  if (info.host === Office.HostType.Outlook) return new OutlookHostAdapter();
  throw new Error('Open this pane from Cyrenza in Outlook, Excel or Word. This is not a browser workspace.');
}
