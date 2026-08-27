import { ArrowUpRight } from 'lucide-react';

import type { AssistantPresentation as AssistantPresentationValue } from '@/lib/streaming/types';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useUIStore } from '@/stores/ui/uiStore';
import { cn } from '@/lib/utils';

interface AssistantPresentationProps {
  presentation: AssistantPresentationValue;
}

function displayValue(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function AssistantPresentation({ presentation }: AssistantPresentationProps) {
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const columns = presentation.columns.slice(0, 8);
  const rows = presentation.rows.slice(0, 25);

  const openRow = (row: AssistantPresentationValue['rows'][number]) => {
    if (row.href?.startsWith('/')) {
      navigateWorkspace(row.href);
      return;
    }
    if (row.reference?.kind === 'vault_file') {
      const extension = row.reference.title.split('.').pop()?.toUpperCase() || 'FILE';
      openDocPanel({
        artifact_id: row.reference.id,
        type: extension,
        title: row.reference.title,
        content: '',
        format: 'application/octet-stream',
        source: 'vault',
        fileId: row.reference.id,
      });
    }
  };

  return (
    <section className="overflow-hidden border-y border-border/70" aria-label={presentation.title}>
      <div className="flex items-baseline justify-between gap-3 py-2.5">
        <h3 className="text-xs font-medium tracking-[-0.02em] text-foreground">
          {presentation.title}
        </h3>
        {rows.length > 0 && (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {rows.length}
          </span>
        )}
      </div>
      {presentation.summary && (
        <p className="pb-2.5 text-xs leading-relaxed text-muted-foreground">
          {presentation.summary}
        </p>
      )}
      {rows.length === 0 ? (
        <p className="border-t border-border/60 py-4 text-xs text-muted-foreground">
          {presentation.empty_message || 'Nothing matched this request.'}
        </p>
      ) : (
        <div className="overflow-x-auto border-t border-border/60">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      'whitespace-nowrap border-b border-border/60 py-2 pr-4 text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground',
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
                            <span className="truncate">{displayValue(row.values[column.key])}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
                          </button>
                        ) : (
                          <span className="block truncate" title={displayValue(row.values[column.key])}>
                            {displayValue(row.values[column.key])}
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
      )}
    </section>
  );
}
