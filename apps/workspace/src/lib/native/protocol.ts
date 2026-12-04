import type { ApiSchema } from '@/lib/api/contract';

export type NativeHost = 'excel' | 'word' | 'outlook';
export type NativeContent = ApiSchema<'NativeGrid'> | ApiSchema<'NativeText'>;
export type NativeContext = ApiSchema<'NativeContextOut'>;
export type NativeActor = ApiSchema<'NativeActorIn'>;
export type NativeEdit = ApiSchema<'NativeEditOut'>;
export type NativeResult = ApiSchema<'NativeResultRef'>;
export type NativeSnapshot = {
  host: NativeHost;
  objectId: string;
  targetId: string;
  label: string;
  content: NativeContent;
  externalVersion: string;
};
export type NativeOperation = {
  kind: 'replace_table_values' | 'replace_target_text';
  target_id: string;
  before_hash: string;
  external_version: string;
  scope: 'bound_target_only';
  strings_are_literal: true;
  after: NativeContent;
};

/** A host adapter is deliberately not a general purpose Office command runner. */
export interface NativeHostAdapter {
  readonly host: NativeHost;
  read(): Promise<NativeSnapshot>;
  /** Re-read identity and bytes immediately before touching this exact target. */
  replace(operation: NativeOperation, before: NativeSnapshot): Promise<void>;
  watch(onChange: () => void): Promise<() => void>;
  dispose(): void;
}

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeContent(value: unknown): NativeContent {
  if (!record(value)) throw new Error('The host returned unreadable content.');
  if (value.kind === 'text') {
    if (Object.keys(value).some(key => !['kind', 'text'].includes(key)) || typeof value.text !== 'string' || value.text.length > 100_000) {
      throw new Error('Select a smaller section (up to 100,000 characters).');
    }
    return { kind: 'text', text: value.text.replace(/\r\n?/g, '\n') };
  }
  if (value.kind !== 'grid' || Object.keys(value).some(key => !['kind', 'values', 'formulas'].includes(key)) || !Array.isArray(value.values)) {
    throw new Error('The host returned an unsupported selection.');
  }
  const rows = value.values;
  const width = Array.isArray(rows[0]) ? rows[0].length : 0;
  if (!rows.length || rows.length > 1000 || !width || width > 100 || rows.length * width > 20_000 || rows.some(row => !Array.isArray(row) || row.length !== width)) {
    throw new Error('Select one rectangular range: at most 1,000 rows, 100 columns and 20,000 cells.');
  }
  const values = rows.map(row => (row as unknown[]).map(cell => {
    if (cell === null || typeof cell === 'boolean') return cell;
    if (typeof cell === 'string' && cell.length <= 10_000) return cell;
    if (typeof cell === 'number' && Number.isFinite(cell) && Math.abs(cell) <= Number.MAX_SAFE_INTEGER) return Object.is(cell, -0) ? 0 : cell;
    throw new Error('The range contains an unsupported cell value.');
  }));
  const formulas = value.formulas ?? values.map(row => row.map(() => ''));
  if (!Array.isArray(formulas) || formulas.length !== values.length || formulas.some(row => !Array.isArray(row) || row.length !== width || row.some(cell => typeof cell !== 'string' || cell.length > 10_000))) {
    throw new Error('Formula observations do not match the selected range.');
  }
  return { kind: 'grid', values, formulas };
}

export function contentKey(content: NativeContent): string {
  const normalized = normalizeContent(content);
  const serialized = JSON.stringify(normalized);
  if (new TextEncoder().encode(serialized).length > 250_000) throw new Error('The selected material exceeds the 250 KB capture limit.');
  return serialized;
}

/** An observation fingerprint, NOT a Microsoft ETag, save receipt or attestation. */
export async function makeSnapshot(host: NativeHost, objectId: string, targetId: string, label: string, content: NativeContent): Promise<NativeSnapshot> {
  if (!objectId || objectId.length > 1500 || !targetId || targetId.length > 255 || [objectId, targetId].some(id => id !== id.trim() || /[\u0000-\u001f]/.test(id))) {
    throw new Error('This object cannot be identified safely. Save it before using Cyrenza.');
  }
  const normalized = normalizeContent(content);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([host, objectId, targetId, contentKey(normalized)])));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return { host, objectId, targetId, label, content: normalized, externalVersion: `snapshot:${hash}` };
}

export function sameTarget(a: NativeSnapshot, b: NativeSnapshot): boolean {
  return a.host === b.host && a.objectId === b.objectId && a.targetId === b.targetId;
}

export function requireUnchanged(before: NativeSnapshot, now: NativeSnapshot): void {
  if (!sameTarget(before, now) || before.externalVersion !== now.externalVersion || contentKey(before.content) !== contentKey(now.content)) {
    throw new Error('The open item or selection changed. Nothing was overwritten. Capture it again.');
  }
}

/** Validate the only two data operations; never execute model code or formulas. */
export function validateOperation(value: unknown, context: NativeContext, before: NativeSnapshot): NativeOperation {
  if (!record(value) || Object.keys(value).some(key => !['kind', 'target_id', 'before_hash', 'external_version', 'scope', 'strings_are_literal', 'after'].includes(key)) ||
      value.scope !== 'bound_target_only' || value.strings_are_literal !== true || value.target_id !== before.targetId ||
      value.before_hash !== context.content_hash || value.external_version !== before.externalVersion || value.external_version !== context.external_version) {
    throw new Error('The proposed change does not match this exact captured target. Nothing was overwritten.');
  }
  const after = normalizeContent(value.after);
  contentKey(after);
  if (before.host === 'excel' && value.kind === 'replace_table_values' && before.content.kind === 'grid' && after.kind === 'grid') {
    if (after.values.length !== before.content.values.length || after.values[0].length !== before.content.values[0].length) {
      throw new Error('The result does not fit the bound range. Cyrenza will not expand the selection.');
    }
    if (after.formulas?.some(row => row.some(Boolean)) || after.values.some(row => row.some(cell => typeof cell === 'string' && /^[\s]*[=+\-@']/.test(cell)))) {
      throw new Error('Formula-like output is not enabled for this native adapter. Nothing was overwritten.');
    }
  } else if (!(before.host === 'word' && value.kind === 'replace_target_text' && after.kind === 'text' && before.content.kind === 'text')) {
    throw new Error('This host does not support the proposed change.');
  }
  return { kind: value.kind as NativeOperation['kind'], target_id: before.targetId, before_hash: String(value.before_hash), external_version: before.externalVersion, scope: 'bound_target_only', strings_are_literal: true, after };
}
