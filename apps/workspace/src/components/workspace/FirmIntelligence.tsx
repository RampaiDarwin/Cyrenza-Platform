import { useCallback, useDeferredValue, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  assetClassLabel,
  dealTypeLabel,
  documentKindLabel,
  formatProductDate,
  formatProductNumber,
  productFieldLabel,
} from '@/lib/product-language';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type AssetClass,
  type DealType,
  type FirmIntelligenceFamily,
  type FirmIntelligenceRecord,
  type FirmIntelligenceRecordType,
} from '@/lib/api/cre';
import type { ApiSchema } from '@/lib/api/contract';
import { useAuthStore, useUIStore } from '@/stores';
import type {
  FirmIntelligenceHeaderState,
  FirmIntelligenceView,
} from './firm-intelligence-navigation';

const RECORD_TYPE_LABELS: Record<FirmIntelligenceRecordType, string> = {
  decision: 'Decision',
  assumption: 'Assumption',
  benchmark: 'Benchmark',
  risk: 'Risk',
  criteria: 'Criteria',
  relationship: 'Relationship',
  outcome: 'Outcome',
};

const ASSET_CLASSES: AssetClass[] = [
  'office', 'retail', 'industrial', 'logistics', 'multifamily', 'hospitality',
  'self_storage', 'data_center', 'mixed_use', 'land', 'other',
];

const DEAL_TYPES: DealType[] = [
  'acquisition', 'refinance', 'debt_placement', 'development', 'lease_transaction',
  'disposition', 'workout', 'asset_review',
];

const PAGE_SIZE = 50;
type EffectivePeriod = 'all' | '30_days' | '6_months' | '12_months';

function effectivePeriodStart(period: EffectivePeriod): string | undefined {
  if (period === 'all') return undefined;
  const date = new Date();
  if (period === '30_days') date.setDate(date.getDate() - 30);
  if (period === '6_months') date.setMonth(date.getMonth() - 6);
  if (period === '12_months') date.setFullYear(date.getFullYear() - 1);
  return date.toISOString();
}

function recordTypeLabel(value: FirmIntelligenceRecordType) {
  return RECORD_TYPE_LABELS[value] ?? 'Firm Intelligence record';
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatProductNumber(value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function FirmIntelligence({
  recordId,
  onFirmIntelligenceHeaderChange,
}: {
  recordId?: string;
  onFirmIntelligenceHeaderChange?: (state: FirmIntelligenceHeaderState | null) => void;
}) {
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [records, setRecords] = useState<FirmIntelligenceRecord[]>([]);
  const [precedents, setPrecedents] = useState<ApiSchema<'UnderwritingPrecedentSummaryResponse'>[]>([]);
  const [outcomeComparisons, setOutcomeComparisons] = useState<ApiSchema<'OutcomeComparisonResponse'>[]>([]);
  const [selected, setSelected] = useState<FirmIntelligenceRecord | null>(null);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [family, setFamily] = useState<'all' | FirmIntelligenceFamily>('all');
  const [assetClass, setAssetClass] = useState<'all' | AssetClass>('all');
  const [dealType, setDealType] = useState<'all' | DealType>('all');
  const [decision, setDecision] = useState<'all' | 'approved' | 'declined' | 'conditional'>('all');
  const [market, setMarket] = useState('');
  const deferredMarket = useDeferredValue(market);
  const [effectivePeriod, setEffectivePeriod] = useState<EffectivePeriod>('all');
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    let mounted = true;
    setIsLoading(true);
    setError(null);
    const normalizedQuery = deferredQuery.trim();
    const normalizedMarket = deferredMarket.trim();
    const commonFilters = {
      asset_class: assetClass === 'all' ? undefined : assetClass,
      deal_type: dealType === 'all' ? undefined : dealType,
      region: normalizedMarket.length >= 2 ? normalizedMarket : undefined,
      offset,
      limit: PAGE_SIZE,
    };
    const request = family === 'precedents'
      ? creApi.listUnderwritingPrecedents({
        ...commonFilters,
        decision: decision === 'all' ? undefined : decision,
        decided_from: effectivePeriodStart(effectivePeriod),
        q: normalizedQuery.length >= 2 ? normalizedQuery : undefined,
      }).then((response) => ({
        records: [] as FirmIntelligenceRecord[],
        precedents: response.precedents,
        comparisons: [] as ApiSchema<'OutcomeComparisonResponse'>[],
        total: response.total,
        hasMore: response.has_more,
      }))
      : family === 'outcomes'
        ? creApi.listOutcomeComparisons({
          ...commonFilters,
          effective_from: effectivePeriodStart(effectivePeriod),
        }).then((response) => ({
          records: [] as FirmIntelligenceRecord[],
          precedents: [] as ApiSchema<'UnderwritingPrecedentSummaryResponse'>[],
          comparisons: response.comparisons,
          total: response.total,
          hasMore: response.has_more,
        }))
        : creApi.listFirmIntelligence({
        family: family === 'all' ? undefined : family,
        asset_class: assetClass === 'all' ? undefined : assetClass,
        deal_type: dealType === 'all' ? undefined : dealType,
        decision: decision === 'all' ? undefined : decision,
        region: normalizedMarket.length >= 2 ? normalizedMarket : undefined,
        effective_from: effectivePeriodStart(effectivePeriod),
        q: normalizedQuery.length >= 2 ? normalizedQuery : undefined,
        offset,
        limit: PAGE_SIZE,
      }).then((response) => ({
        records: response.records,
        precedents: [] as ApiSchema<'UnderwritingPrecedentSummaryResponse'>[],
        comparisons: [] as ApiSchema<'OutcomeComparisonResponse'>[],
        total: response.total,
        hasMore: response.has_more,
      }));
    request.then((response) => {
        if (!mounted) return;
        setRecords(response.records);
        setPrecedents(response.precedents);
        setOutcomeComparisons(response.comparisons);
        setTotal(response.total);
        setHasMore(response.hasMore);
      })
      .catch(() => {
        if (mounted) setError('Firm Intelligence could not be loaded.');
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
          setHasLoadedOnce(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, [assetClass, currentUserId, dealType, decision, deferredMarket, deferredQuery, effectivePeriod, family, offset]);

  useEffect(() => {
    if (!recordId) {
      setSelected(null);
      return;
    }
    let mounted = true;
    setError(null);
    void creApi
      .getFirmIntelligenceRecord(recordId)
      .then(({ record }) => {
        if (mounted) setSelected(record);
      })
      .catch(() => {
        if (mounted) setError('This Firm Intelligence record could not be opened.');
      });
    return () => {
      mounted = false;
    };
  }, [recordId]);

  useEffect(() => {
    if (!recordId) {
      setBreadcrumbTrail([]);
      return;
    }
    setBreadcrumbTrail([{ label: selected?.title || 'Record' }]);
  }, [recordId, selected?.title, setBreadcrumbTrail]);

  const selectFamily = useCallback((nextFamily: FirmIntelligenceView) => {
    setFamily(nextFamily);
    setOffset(0);
    if (recordId) navigateWorkspace('/firm-intelligence');
  }, [recordId]);

  useEffect(() => {
    onFirmIntelligenceHeaderChange?.({
      activeView: family,
      onViewChange: selectFamily,
    });
  }, [family, onFirmIntelligenceHeaderChange, selectFamily]);

  const openRecord = (record: FirmIntelligenceRecord) => {
    navigateWorkspace(`/firm-intelligence/${record.record_id}`);
  };

  const hasResultFilters = Boolean(
    query.trim()
    || assetClass !== 'all'
    || dealType !== 'all'
    || decision !== 'all'
    || market.trim()
    || effectivePeriod !== 'all',
  );
  const secondaryFilterCount = [decision !== 'all', effectivePeriod !== 'all'].filter(Boolean).length;
  const clearFilters = () => {
    setQuery('');
    setAssetClass('all');
    setDealType('all');
    setDecision('all');
    setMarket('');
    setEffectivePeriod('all');
    setOffset(0);
  };

  const emptyState = (() => {
    if (hasResultFilters) {
      return {
        title: 'No approved Firm Intelligence matches this search',
        description: 'Try a broader search or remove the current filters.',
        action: <button type="button" onClick={clearFilters} className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90">Clear filters</button>,
      };
    }
    if (family === 'precedents') {
      return {
        title: 'No approved precedents yet',
        description: 'Finalised Deal decisions will appear here with their approved underwriting, rationale, conditions, and eventual outcomes.',
        action: <button type="button" onClick={() => navigateWorkspace('/deals')} className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90">Open Deals</button>,
      };
    }
    if (family === 'firm_playbook') {
      return {
        title: 'No Firm Playbook records yet',
        description: 'Approved assumptions, criteria, benchmarks, and risk conventions will appear here.',
      };
    }
    if (family === 'outcomes') {
      return {
        title: 'No approved outcomes yet',
        description: 'Actual Deal performance will appear here once it has been recorded and approved.',
        action: <button type="button" onClick={() => navigateWorkspace('/deals')} className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90">Open Deals</button>,
      };
    }
    return {
      title: 'Your firm’s approved CRE knowledge will build here',
      description: 'Final decisions, approved assumptions, material risks, benchmarks, precedents, and actual outcomes become reusable across future Deals.',
      action: <button type="button" onClick={() => navigateWorkspace('/deals')} className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90">Open Deals</button>,
    };
  })();

  if (selected) {
    const metrics = Object.entries(selected.content).filter(([, value]) =>
      ['string', 'number', 'boolean'].includes(typeof value),
    );
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">
              {recordTypeLabel(selected.record_type)} · {formatProductDate(selected.effective_at)}
            </p>
            <h1 className="mt-3 text-2xl font-normal tracking-[-0.025em] text-foreground">
              {selected.title}
            </h1>
            <p className="mt-5 whitespace-pre-line text-sm font-normal leading-relaxed tracking-[-0.025em] text-foreground">
              {selected.summary}
            </p>
          </div>

          {metrics.length > 0 && (
            <div className="mt-9 grid border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
              {metrics.slice(0, 6).map(([key, value]) => (
                <div key={key} className="px-4 py-4 first:pl-0 last:pr-0">
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{productFieldLabel(key)}</p>
                  <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">{formatValue(value)}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-9 grid gap-8 md:grid-cols-2">
            <section>
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Context</p>
              <dl className="mt-3 space-y-3 text-sm font-normal tracking-[-0.025em]">
                <DetailLine label="Workspace" value={selected.references.workspace.name} />
                <DetailLine label="Property" value={selected.references.property?.name || 'Firm-wide'} />
                <DetailLine label="Asset class" value={selected.references.property?.asset_class
                  ? assetClassLabel(selected.references.property.asset_class)
                  : selected.asset_class ? assetClassLabel(selected.asset_class) : '—'} />
                <DetailLine label="Deal type" value={selected.references.deal?.deal_type
                  ? dealTypeLabel(selected.references.deal.deal_type)
                  : selected.deal_type ? dealTypeLabel(selected.deal_type) : '—'} />
                <DetailLine
                  label="Location"
                  value={[selected.location.city, selected.location.region, selected.location.country_code].filter(Boolean).join(', ') || '—'}
                />
                {selected.references.deal ? (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">Deal</dt>
                    <dd className="max-w-[65%] text-right">
                      <button
                        type="button"
                        onClick={() => navigateWorkspace(`/deals/${selected.references.deal?.deal_id}?view=brief`)}
                        className="text-foreground hover:underline"
                      >
                        {selected.references.deal.name}
                      </button>
                    </dd>
                  </div>
                ) : <DetailLine label="Deal" value="Firm-wide" />}
              </dl>
            </section>
            <section>
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Evidence</p>
              {(selected.references.artifacts?.length || 0) > 0 || (selected.references.vault_files?.length || 0) > 0 ? (
                <div className="mt-3 space-y-3 text-sm font-normal tracking-[-0.025em]">
                  {(selected.references.artifacts || []).map((artifact) => (
                    <DetailLine key={artifact.artifact_id} label={artifact.format.toUpperCase()} value={artifact.title} />
                  ))}
                  {(selected.references.vault_files || []).map((file) => (
                    <DetailLine key={file.vault_file_id} label={documentKindLabel(file.document_type)} value={`${file.filename} · v${file.version}`} />
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm font-normal tracking-[-0.025em] text-muted-foreground">No source links recorded.</p>
              )}
            </section>
          </div>

          {selected.tags.length > 0 && (
            <div className="mt-9 flex flex-wrap gap-2 border-t border-border pt-5">
              {selected.tags.map((tag) => (
                <span key={String(tag)} className="bg-muted px-2 py-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {String(tag)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Reusable decisions, assumptions, benchmarks, and outcomes from completed Deals.
        </p>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <SearchField
            containerClassName="max-w-sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOffset(0);
            }}
            placeholder="What has the firm done before?"
            aria-label="Find Firm Intelligence"
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Select value={assetClass} onValueChange={(value) => { setAssetClass(value as typeof assetClass); setOffset(0); }}>
              <SelectTrigger aria-label="Filter by asset class" className="ui-control-copy h-8 w-[160px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All asset classes</SelectItem>
                {ASSET_CLASSES.map((value) => <SelectItem key={value} value={value}>{assetClassLabel(value)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={dealType} onValueChange={(value) => { setDealType(value as typeof dealType); setOffset(0); }}>
              <SelectTrigger aria-label="Filter by Deal type" className="ui-control-copy h-8 w-[160px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Deal types</SelectItem>
                {DEAL_TYPES.map((value) => <SelectItem key={value} value={value}>{dealTypeLabel(value)}</SelectItem>)}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="ui-control-copy flex h-8 max-w-[180px] items-center gap-1.5 rounded-md bg-muted px-3 text-muted-foreground hover:text-foreground">
                  <span className="truncate">{market.trim() ? `Region: ${market.trim()}` : 'Geography'}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-muted-foreground">Region</DropdownMenuLabel>
                <div className="px-2 pb-2" onKeyDown={(event) => event.stopPropagation()}>
                  <SearchField
                    value={market}
                    onChange={(event) => { setMarket(event.target.value); setOffset(0); }}
                    placeholder="e.g. Western Cape"
                    aria-label="Filter Firm Intelligence by region"
                  />
                </div>
                {market.trim() && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => { setMarket(''); setOffset(0); }}>Clear geography</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="ui-control-copy flex h-8 items-center gap-1.5 rounded-md bg-muted px-3 text-muted-foreground hover:text-foreground">
                  More filters{secondaryFilterCount ? ` (${secondaryFilterCount})` : ''}
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" collisionPadding={24} className="w-64">
                <DropdownMenuLabel className="text-muted-foreground">Decision</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={decision} onValueChange={(value) => { setDecision(value as typeof decision); setOffset(0); }}>
                  <DropdownMenuRadioItem value="all">All decisions</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="approved">Approved</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="declined">Declined</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="conditional">Conditional</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-muted-foreground">Effective period</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={effectivePeriod} onValueChange={(value) => { setEffectivePeriod(value as EffectivePeriod); setOffset(0); }}>
                  <DropdownMenuRadioItem value="all">Any effective date</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="30_days">Last 30 days</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="6_months">Last 6 months</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="12_months">Last 12 months</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                {secondaryFilterCount > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => { setDecision('all'); setEffectivePeriod('all'); setOffset(0); }}>Clear more filters</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {!currentUserId ? (
          <EmptyState title="Firm Intelligence unavailable" description="Sign in to view the firm’s institutional record." />
        ) : isLoading && !hasLoadedOnce ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : error ? (
          <EmptyState title="Firm Intelligence unavailable" description={error} />
        ) : records.length === 0 && precedents.length === 0 && outcomeComparisons.length === 0 ? (
          <EmptyState
            title={emptyState.title}
            description={emptyState.description}
            action={emptyState.action}
          />
        ) : family === 'precedents' ? (
          <div className="divide-y divide-border border-y border-border">
            {precedents.map((precedent) => (
              <button
                key={precedent.precedent_id}
                type="button"
                onClick={() => navigateWorkspace(`/deals/${precedent.deal_id}?view=decision`)}
                className="group flex w-full items-center gap-6 px-3 py-3.5 text-left transition-colors hover:bg-accent"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{precedent.deal_name}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {[
                      precedent.property_name,
                      precedent.asset_class ? assetClassLabel(precedent.asset_class as AssetClass) : null,
                      dealTypeLabel(precedent.deal_type as DealType),
                      precedent.location.city || precedent.location.region,
                    ].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {Object.entries(precedent.base_metrics).slice(0, 4).map(([key, value]) => `${productFieldLabel(key)} ${formatValue(value)}`).join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-right text-xs text-muted-foreground">
                  <span className="block">{precedent.decision}</span>
                  <span className="mt-1 block">{formatProductDate(precedent.decided_at)}</span>
                </span>
              </button>
            ))}
          </div>
        ) : family === 'outcomes' ? (
          <div className="divide-y divide-border border-y border-border">
            {outcomeComparisons.map((comparison) => (
              <button
                key={comparison.record_id}
                type="button"
                onClick={() => navigateWorkspace(`/firm-intelligence/${comparison.record_id}`)}
                className="group flex w-full items-center gap-6 px-3 py-3.5 text-left transition-colors hover:bg-accent"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">
                    {comparison.references.deal?.name || comparison.references.property?.name || 'CRE outcome'}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{comparison.summary}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {Object.entries(comparison.variance_percentages).slice(0, 4).map(([key, value]) => `${productFieldLabel(key)} ${formatProductNumber(value * 100, 1)}%`).join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-right text-xs text-muted-foreground">
                  <span className="block">{comparison.status || 'Recorded'}</span>
                  <span className="mt-1 block">{formatProductDate(comparison.effective_at)}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {records.map((record) => (
              <button
                key={record.record_id}
                type="button"
                onClick={() => openRecord(record)}
                className="group flex w-full items-center gap-6 px-3 py-3.5 text-left transition-colors hover:bg-accent"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-normal tracking-[-0.025em] text-foreground">{record.title}</p>
                  <p className="mt-1 truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {[
                      recordTypeLabel(record.record_type),
                      record.asset_class ? assetClassLabel(record.asset_class) : null,
                      record.deal_type ? dealTypeLabel(record.deal_type) : null,
                      record.location.city || record.location.region || null,
                    ].filter(Boolean).join(' · ')}
                  </p>
                  {record.summary && <p className="mt-1 line-clamp-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{record.summary}</p>}
                </div>
                <span className="shrink-0 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {formatProductDate(record.effective_at)}
                </span>
              </button>
            ))}
          </div>
        )}
        {(offset > 0 || hasMore) && (
          <div className="flex items-center justify-between border-t border-border py-3 text-xs text-muted-foreground">
            <span>{total === 0 ? '0' : `${offset + 1}–${offset + (family === 'precedents' ? precedents.length : family === 'outcomes' ? outcomeComparisons.length : records.length)}`} of {total}</span>
            <div className="flex gap-2">
              <button type="button" disabled={offset === 0} onClick={() => setOffset((current) => Math.max(0, current - PAGE_SIZE))} className="ui-control-copy px-2 py-1 disabled:opacity-40">Previous</button>
              <button type="button" disabled={!hasMore} onClick={() => setOffset((current) => current + PAGE_SIZE)} className="ui-control-copy px-2 py-1 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="max-w-[65%] break-words text-right text-foreground">{value}</dd>
    </div>
  );
}

export default FirmIntelligence;
