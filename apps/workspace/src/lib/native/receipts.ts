import type { NativeBinding, NativeReceiptStore, PendingNativeEdit } from './controller';
import type { NativeSnapshot } from './protocol';

/** References only, account scoped. No tokens, source content or write payloads. */
export function nativeReceipts(storage: Storage, accountId: string): NativeReceiptStore {
  const prefix = `cyrenza:native:v1:${accountId}:`;
  const bindingKey = (value: Pick<NativeSnapshot, 'host' | 'objectId' | 'targetId'>) => prefix + 'binding:' + JSON.stringify([value.host, value.objectId, value.targetId]);
  function read<T>(key: string): T | null {
    const value = storage.getItem(key);
    if (!value) return null;
    try { return JSON.parse(value) as T; } catch { return null; }
  }
  return {
    loadBinding: snapshot => {
      const hint = read<NativeBinding>(bindingKey(snapshot));
      return hint?.host === snapshot.host && hint.objectId === snapshot.objectId && hint.targetId === snapshot.targetId && typeof hint.contextId === 'string' && typeof hint.connectorId === 'string' ? hint : null;
    },
    saveBinding: binding => storage.setItem(bindingKey({ host: binding.host, objectId: binding.objectId, targetId: binding.targetId }), JSON.stringify(binding)),
    pending: contextId => read<PendingNativeEdit>(prefix + 'pending:' + contextId),
    savePending: edit => storage.setItem(prefix + 'pending:' + edit.contextId, JSON.stringify(edit)),
    clearPending: contextId => storage.removeItem(prefix + 'pending:' + contextId),
    applied: contextId => storage.getItem(prefix + 'applied:' + contextId),
    saveApplied: (contextId, editId) => storage.setItem(prefix + 'applied:' + contextId, editId),
  };
}
