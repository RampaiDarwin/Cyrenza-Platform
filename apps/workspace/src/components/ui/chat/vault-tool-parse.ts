/**
 * Parse helpers for `vault_search` / `vault_fetch` tool-result payloads.
 *
 * Lives in a separate non-component file so the react-refresh HMR boundary
 * rule (no sibling exports alongside a component default export) is
 * respected. Consumed by `vault-search-results.tsx`, `vault-fetch-result.tsx`,
 * and the parent `tool-call-card.tsx` for deciding whether the rich renderer
 * should be used or whether to fall back to the plain-text output block.
 */

import type {
  VaultSearchToolOutput,
  VaultFetchToolOutput,
} from '@/lib/api/types';

/** Best-effort parse of a `vault_search` JSON payload. */
export function parseVaultSearchOutput(raw: string): VaultSearchToolOutput | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { results?: unknown }).results)
    ) {
      return parsed as VaultSearchToolOutput;
    }
    return null;
  } catch {
    return null;
  }
}

/** Best-effort parse of a `vault_fetch` JSON payload. */
export function parseVaultFetchOutput(raw: string): VaultFetchToolOutput | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as { mode?: unknown }).mode === 'string'
    ) {
      return parsed as VaultFetchToolOutput;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * True iff the `vault_fetch` rich renderer will produce content for this
 * payload. `single_file` mode is unhandled (plain-text render is correct
 * for it) so callers should fall back for that shape.
 */
export function canRenderVaultFetchOutput(raw: string): boolean {
  const parsed = parseVaultFetchOutput(raw);
  if (!parsed) return false;
  return (
    parsed.mode === 'tabular' ||
    parsed.mode === 'folder_fanout' ||
    parsed.mode === 'query_scoped'
  );
}
