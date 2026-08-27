import { useEffect, useState } from 'react';
import { creApi, type ComparablePrecedentListContract } from '@/lib/api/cre';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { dealDecisionsPath } from '@/lib/product-routes';
import {
  dealTypeLabel,
  formatProductDate,
  formatProductNumber,
  productFieldLabel,
} from '@/lib/product-language';

export function DealComparablePrecedents({ dealId }: { dealId: string }) {
  const [data, setData] = useState<ComparablePrecedentListContract | null>(null);

  useEffect(() => {
    let mounted = true;
    creApi.listComparablePrecedents(dealId, { limit: 5 })
      .then((response) => { if (mounted) setData(response); })
      .catch(() => { if (mounted) setData(null); });
    return () => { mounted = false; };
  }, [dealId]);

  if (!data || data.precedents.length === 0) return null;

  return (
    <section className="border border-border/40 bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm text-foreground">Comparable firm precedents</h2>
          <p className="mt-1 text-xs text-muted-foreground">Prior approved Deals ranked against this Deal by the backend.</p>
        </div>
        <button type="button" onClick={() => navigateWorkspace('/firm-intelligence')} className="ui-control-copy text-muted-foreground">Open Firm Intelligence</button>
      </div>
      <div className="mt-4 divide-y divide-border border-y border-border">
        {data.precedents.map((precedent) => (
          <button key={precedent.precedent_id} type="button" onClick={() => navigateWorkspace(dealDecisionsPath(precedent.deal_id))} className="flex w-full items-center justify-between gap-5 py-3 text-left">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-foreground">{precedent.deal_name}</span>
              <span className="mt-1 block truncate text-xs text-muted-foreground">
                {dealTypeLabel(precedent.deal_type as Parameters<typeof dealTypeLabel>[0])}
                {' · '}{precedent.match_reasons.join(' · ') || Object.entries(precedent.base_metrics).slice(0, 2).map(([key, value]) => `${productFieldLabel(key)} ${String(value)}`).join(' · ')}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs text-muted-foreground">
              <span className="block">{formatProductNumber(precedent.comparability_score * 100, 0)}% comparable</span>
              <span className="mt-1 block">{formatProductDate(precedent.decided_at)}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
