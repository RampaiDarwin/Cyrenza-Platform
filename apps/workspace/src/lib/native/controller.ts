import { nativeApi } from '@/lib/api/native';
import type { ApiSchema } from '@/lib/api/contract';
import { requireUnchanged, sameTarget, validateOperation, type NativeActor, type NativeContext, type NativeEdit, type NativeHostAdapter, type NativeResult, type NativeSnapshot } from './protocol';

export type NativeBinding = { contextId: string; connectorId: string; objectId: string; targetId: string; host: NativeSnapshot['host'] };
export type PendingNativeEdit = { id: string; baseRevision: number; contextId: string; actor: NativeActor; target: NativeBinding };
export interface NativeReceiptStore {
  loadBinding(snapshot: NativeSnapshot): NativeBinding | null;
  saveBinding(binding: NativeBinding): void;
  pending(contextId: string): PendingNativeEdit | null;
  savePending(edit: PendingNativeEdit): void;
  clearPending(contextId: string): void;
  applied(contextId: string): string | null;
  saveApplied(contextId: string, editId: string): void;
}

export class NativeController {
  context: NativeContext | null = null;
  snapshot: NativeSnapshot | null = null;
  private busy = false;
  constructor(private host: NativeHostAdapter, private connectorId: string, private receipts: NativeReceiptStore, private api: typeof nativeApi = nativeApi) {}
  get hasPendingEdit() { return Boolean(this.context && this.receipts.pending(this.context.id)); }
  get canCorrect() { return Boolean(this.context && this.receipts.applied(this.context.id)); }

  private actor(snapshot: NativeSnapshot): NativeActor {
    return { connector_id: this.connectorId, object_id: snapshot.objectId, target_id: snapshot.targetId };
  }
  private async exclusive<T>(action: () => Promise<T>): Promise<T> {
    if (this.busy) throw new Error('A change is already being checked.');
    this.busy = true;
    try { return await action(); } finally { this.busy = false; }
  }
  private binding(context: NativeContext, snapshot: NativeSnapshot): NativeBinding {
    return { contextId: context.id, connectorId: this.connectorId, objectId: snapshot.objectId, targetId: snapshot.targetId, host: snapshot.host };
  }
  /** Reopen uses a lookup hint only; every resolve/capture reauthorizes remotely. */
  async capture(): Promise<NativeContext> {
    return this.exclusive(async () => {
      const snapshot = await this.host.read();
      const saved = this.receipts.loadBinding(snapshot);
      const actor = this.actor(snapshot);
      const context = saved && saved.connectorId === this.connectorId
        ? await this.api.resolve(saved.contextId, actor)
        : await this.api.bind({ ...actor, host: snapshot.host });
      // Store references before any further network call; never store source bytes.
      this.receipts.saveBinding(this.binding(context, snapshot));
      this.context = context;
      this.snapshot = snapshot;
      if (this.receipts.pending(context.id)) throw new Error('A prior change needs read-back before this selection can be captured again.');
      const captured = await this.api.capture(context.id, { ...actor, expected_revision: context.revision, external_version: snapshot.externalVersion, content: snapshot.content });
      this.context = captured;
      requireUnchanged(snapshot, await this.host.read());
      return captured;
    });
  }
  async refresh(): Promise<NativeContext> {
    if (!this.context || !this.snapshot) throw new Error('Capture the current selection first.');
    const snapshot = await this.host.read();
    requireUnchanged(this.snapshot, snapshot);
    const context = await this.api.resolve(this.context.id, this.actor(snapshot));
    this.context = context;
    return context;
  }
  async instruction(message: string): Promise<ApiSchema<'ChatRequest'>> {
    const context = await this.refresh();
    if (context.state !== 'ready' || !this.snapshot || context.external_version !== this.snapshot.externalVersion) throw new Error('The selected material is not ready. It must finish screening before an instruction can use it.');
    return {
      message, conversation_id: context.conversation_id, workspace_id: context.workspace_id,
      collection_id: null, stream: true,
      native_contexts: [{ ...this.actor(this.snapshot), context_id: context.id, expected_revision: context.revision }],
    };
  }
  /** Only an explicit professional instruction promotes edits to evidence. */
  async correct(reason: string) {
    if (!reason.trim() || !this.context || !this.snapshot) throw new Error('Describe the correction first.');
    const applied = this.receipts.applied(this.context.id);
    if (!applied) throw new Error('There is no verified applied table to correct.');
    const original = this.snapshot;
    const current = await this.host.read();
    if (!sameTarget(original, current)) throw new Error('Return to the managed table before correcting it.');
    const context = await this.capture();
    if (context.state !== 'ready') throw new Error('The corrected cells must finish screening first.');
    return this.api.correct(context.id, { ...this.actor(current), expected_revision: context.revision, applied_edit_id: applied, reason: reason.trim() });
  }
  async apply(result: NativeResult): Promise<NativeEdit> {
    return this.exclusive(async () => {
      const context = await this.refresh();
      if (!this.snapshot || context.state !== 'ready') throw new Error('Capture clean current material before applying this result.');
      if (this.receipts.pending(context.id)) throw new Error('Read back the previous change before applying another result.');
      const before = await this.host.read();
      requireUnchanged(this.snapshot, before);
      const actor = this.actor(before);
      const edit = await this.api.plan(context.id, { ...actor, expected_revision: context.revision, idempotency_key: crypto.randomUUID(), result });
      if (edit.state !== 'planned' || edit.operation || edit.context_id !== context.id || edit.base_revision !== context.revision) throw new Error('This result cannot be applied as a new change.');
      const pending = { id: edit.id, contextId: context.id, baseRevision: edit.base_revision, actor, target: this.binding(context, before) };
      // Persist BEFORE begin, including when begin's response is lost. Storage
      // failure here stops the write rather than losing recovery ownership.
      const fresh = await this.host.read();
      requireUnchanged(before, fresh);
      this.receipts.savePending(pending);
      const issued = await this.api.begin(context.id, edit.id, { ...actor, expected_revision: edit.base_revision, content: fresh.content, external_version: fresh.externalVersion });
      if (issued.id !== edit.id || issued.context_id !== context.id || issued.base_revision !== edit.base_revision) throw new Error('The change receipt does not match the issued request. No host write was made.');
      if (['conflict', 'outdated', 'applied'].includes(issued.state)) this.receipts.clearPending(context.id);
      if (issued.state !== 'applying' || !issued.operation) throw new Error('The change was not issued. Read back this target to reconcile its receipt.');
      const operation = validateOperation(issued.operation, context, fresh);
      await this.host.replace(operation, fresh);
      return this.observe(pending);
    });
  }
  /** Never reissues a begin or repeats host writes, even after a lost response. */
  async reconcile(): Promise<NativeEdit> {
    return this.exclusive(async () => {
      if (!this.context) throw new Error('Reopen the original selection first.');
      const pending = this.receipts.pending(this.context.id);
      if (!pending) throw new Error('There is no unverified change for this selection.');
      return this.observe(pending);
    });
  }
  private async observe(pending: PendingNativeEdit): Promise<NativeEdit> {
    const actual = await this.host.read();
    if (actual.objectId !== pending.target.objectId || actual.targetId !== pending.target.targetId || actual.host !== pending.target.host) throw new Error('Return to the original object and target before reading back the change.');
    const receipt = await this.api.readback(pending.contextId, pending.id, { ...pending.actor, expected_revision: pending.baseRevision, external_version: actual.externalVersion, content: actual.content });
    if (['applied', 'conflict', 'outdated'].includes(receipt.state)) {
      this.receipts.clearPending(pending.contextId);
      if (receipt.verification === 'client_readback_matched') this.receipts.saveApplied(pending.contextId, pending.id);
    }
    this.snapshot = actual;
    this.context = await this.api.resolve(pending.contextId, pending.actor);
    return receipt;
  }
}
