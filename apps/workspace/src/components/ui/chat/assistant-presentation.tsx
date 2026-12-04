import { ArrowUpRight } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';

import type { AssistantPresentation as AssistantPresentationValue } from '@/lib/streaming/types';
import {
  dealPath,
  firmIntelligenceRecordPath,
  tabularPath,
} from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useUIStore } from '@/stores/ui/uiStore';
import { useChatStore } from '@/stores';
import { cn } from '@/lib/utils';

interface AssistantPresentationProps {
  presentation: AssistantPresentationValue;
  /** Native hosts inspect the same results without entering the browser shell. */
  onOpenReference?: (reference: AssistantPresentationValue['reference'], href?: string | null) => void;
}

function displayValue(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function AssistantPresentation({ presentation, onOpenReference }: AssistantPresentationProps) {
  const pathname = usePathname();
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const conversationId = useChatStore((state) => state.currentConversationId);
  const collectionId = useChatStore((state) => state.currentConversationId ? state.conversations?.get(state.currentConversationId)?.collection_id : null);
  const tableIsOpen = presentation.reference?.kind === 'tabular'
    && pathname === tabularPath(presentation.reference.id);
  const columns = (presentation.columns ?? []).slice(0, 4);
  const rows = presentation.reference?.kind === 'tabular' ? [] : (presentation.rows ?? []).slice(0, 6);
  const metrics = presentation.metrics ?? [];
  const attention = presentation.attention ?? [];

  const openReference = (
    reference: AssistantPresentationValue['reference'],
    href?: string | null,
  ) => {
    if (onOpenReference) { onOpenReference(reference, href); return; }
    const preserveTableConversation = (destination: string) => {
      if (!destination.startsWith('/tabular/') || !conversationId || conversationId.startsWith('temp-')) {
        return destination;
      }
      const url = new URL(destination, window.location.origin);
      url.searchParams.set('conversation', conversationId);
      if (collectionId) url.searchParams.set('collection', collectionId);
      const origin = new URL(window.location.href);
      if (origin.pathname === '/home' || origin.pathname.startsWith('/deals/') || origin.pathname.startsWith('/collections/')) {
        origin.searchParams.set('conversation', conversationId);
        url.searchParams.set('return_to', `${origin.pathname}${origin.search}`);
      }
      return `${url.pathname}${url.search}${url.hash}`;
    };
    if (href?.startsWith('/')) {
      navigateWorkspace(preserveTableConversation(href));
      return;
    }
    if (!reference) return;
    if (reference.href?.startsWith('/')) {
      navigateWorkspace(preserveTableConversation(reference.href));
      return;
    }
    if (reference.kind === 'vault_file' || reference.kind === 'artifact') {
      const extension = reference.title.split('.').pop()?.toUpperCase() || 'FILE';
      openDocPanel({
        artifact_id: reference.id,
        type: extension,
        title: reference.title,
        content: '',
        format: 'application/octet-stream',
        source: reference.kind === 'vault_file' ? 'vault' : 'artifact',
        ...(reference.kind === 'vault_file' ? { fileId: reference.id } : {}),
      });
      return;
    }
    const destinations: Partial<Record<typeof reference.kind, string | undefined>> = {
      deal: dealPath(reference.id),
      firm_standard: firmIntelligenceRecordPath('standard', reference.id),
      deal_precedent: firmIntelligenceRecordPath('precedent', reference.id),
      performance_learning: firmIntelligenceRecordPath('performance', reference.id),
      tabular: tabularPath(reference.id),
    };
    const destination = destinations[reference.kind];
    if (destination) navigateWorkspace(preserveTableConversation(destination));
  };

  const openRow = (row: NonNullable<AssistantPresentationValue['rows']>[number]) => {
    openReference(row.reference, row.href);
  };

  const hasBody = rows.length > 0
    || metrics.length > 0
    || attention.length > 0
    || Boolean(presentation.reference);

  return (
    <section className="overflow-hidden border-y border-border/70" aria-label={presentation.title}>
      <div className="flex items-baseline justify-between gap-3 py-2.5">
        <h3 className="text-xs font-medium tracking-[-0.02em] text-foreground">
          {presentation.title}
        </h3>
        {presentation.reference?.kind === 'tabular' ? (
          <button
            type="button"
            onClick={() => openReference(presentation.reference)}
            className="inline-flex shrink-0 items-center gap-1 text-xs text-foreground hover:underline"
          >
            {tableIsOpen ? 'Table open' : 'Open table'}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        ) : (presentation.rows?.length ?? 0) > 0 && (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {presentation.rows?.length}
          </span>
        )}
      </div>
      {presentation.summary && !tableIsOpen && (
        <p className="line-clamp-2 pb-2.5 text-xs leading-relaxed text-muted-foreground">
          {presentation.summary}
        </p>
      )}
      {!hasBody ? (
        <p className="border-t border-border/60 py-4 text-xs text-muted-foreground">
          {presentation.empty_message || 'Nothing matched this request.'}
        </p>
      ) : rows.length > 0 && columns.length > 0 ? (
        <div className="overflow-x-auto border-t border-border/60">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      'whitespace-nowrap border-b border-border/60 py-2 pr-4 text-xs font-normal text-muted-foreground',
                      column.align === 'right' && 'text-right',
                    )}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => {
                const canOpen = Boolean(row.href || row.reference);
                return (
                  <tr key={row.id || rowIndex} className="group border-b border-border/40 last:border-b-0">
                    {columns.map((column, columnIndex) => (
                      <td
                        key={column.key}
                        className={cn(
                          'max-w-[260px] py-2.5 pr-4 text-xs text-foreground',
                          column.align === 'right' && 'text-right tabular-nums',
                        )}
                      >
                        {columnIndex === 0 && canOpen ? (
                          <button
                            type="button"
                            onClick={() => openRow(row)}
                            className="inline-flex max-w-full items-center gap-1 text-left hover:underline"
                          >
                            <span className="truncate">{displayValue(row.values?.[column.key])}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
                          </button>
                        ) : (
                          <span className="block truncate" title={displayValue(row.values?.[column.key])}>
                            {displayValue(row.values?.[column.key])}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      {metrics.length > 0 && (
        <dl className="grid gap-x-6 gap-y-3 border-t border-border/60 py-3 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div key={metric.key} className="min-w-0">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                {metric.label}
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {displayValue(metric.value)}{metric.unit ? ` ${metric.unit}` : ''}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {attention.length > 0 && (
        <div className="divide-y divide-border/50 border-t border-border/60">
          {attention.map((item, index) => (
            <button
              key={item.id || `${item.title}-${index}`}
              type="button"
              onClick={() => openReference(item.reference)}
              disabled={!item.reference}
              className="block w-full py-3 text-left disabled:cursor-default"
            >
              <span className="flex items-center justify-between gap-4 text-xs text-foreground">
                <span>{item.title}</span>
                <span className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                  {item.severity}
                </span>
              </span>
              {item.detail && (
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {item.detail}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      {presentation.reference && presentation.reference.kind !== 'tabular' && (
        <button
          type="button"
          onClick={() => openReference(presentation.reference)}
          className="inline-flex items-center gap-1 border-t border-border/60 py-3 text-xs text-foreground hover:underline"
        >
          Open {presentation.reference.title}
          <ArrowUpRight className="h-3 w-3" />
        </button>
      )}
    </section>
  );
}
