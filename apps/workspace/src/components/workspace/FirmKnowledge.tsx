import { useDeferredValue, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Bank } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/navigation/tabs';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type AssetClass,
  type DealType,
  type FirmIntelligenceRecord,
  type FirmIntelligenceRecordType,
} from '@/lib/api/cre';
import { useAuthStore, useUIStore } from '@/stores';

const RECORD_TYPES: Array<{ id: 'all' | FirmIntelligenceRecordType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'decision', label: 'Decisions' },
  { id: 'assumption', label: 'Assumptions' },
  { id: 'benchmark', label: 'Benchmarks' },
  { id: 'risk', label: 'Risks' },
  { id: 'criteria', label: 'Criteria' },
  { id: 'relationship', label: 'Relationships' },
  { id: 'outcome', label: 'Outcomes' },
];

const ASSET_CLASSES: AssetClass[] = [
  'office', 'retail', 'industrial', 'logistics', 'multifamily', 'hospitality',
  'self_storage', 'data_center', 'mixed_use', 'land', 'other',
];

const DEAL_TYPES: DealType[] = [
  'acquisition', 'refinance', 'debt_placement', 'development', 'disposition', 'asset_review',
];

const PAGE_SIZE = 50;

function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 2 }).format(value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function FirmKnowledge({ recordId }: { recordId?: string }) {
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [records, setRecords] = useState<FirmIntelligenceRecord[]>([]);
  const [selected, setSelected] = useState<FirmIntelligenceRecord | null>(null);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [recordType, setRecordType] = useState<'all' | FirmIntelligenceRecordType>('all');
  const [assetClass, setAssetClass] = useState<'all' | AssetClass>('all');
  const [dealType, setDealType] = useState<'all' | DealType>('all');
  const [decision, setDecision] = useState<'all' | 'approved' | 'declined' | 'conditional'>('all');
  const [market, setMarket] = useState('');
  const deferredMarket = useDeferredValue(market);
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    let mounted = true;
    setIsLoading(true);
    setError(null);
    const normalizedQuery = deferredQuery.trim();
    const normalizedMarket = deferredMarket.trim();
    creApi
      .listFirmIntelligence({
        record_type: recordType === 'all' ? undefined : recordType,
        asset_class: assetClass === 'all' ? undefined : assetClass,
        deal_type: dealType === 'all' ? undefined : dealType,
        decision: decision === 'all' ? undefined : decision,
        region: normalizedMarket.length >= 2 ? normalizedMarket : undefined,
        effective_from: effectiveFrom ? new Date(`${effectiveFrom}T00:00:00`).toISOString() : undefined,
        effective_to: effectiveTo ? new Date(`${effectiveTo}T23:59:59`).toISOString() : undefined,
        q: normalizedQuery.length >= 2 ? normalizedQuery : undefined,
        offset,
        limit: PAGE_SIZE,
      })
      .then((response) => {
        if (!mounted) return;
        setRecords(response.records);
        setTotal(response.total);
        setHasMore(response.has_more);
      })
      .catch(() => {
        if (mounted) setError('Firm Intelligence could not be loaded.');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [assetClass, currentUserId, dealType, decision, deferredMarket, deferredQuery, effectiveFrom, effectiveTo, offset, recordType]);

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

  const openRecord = (record: FirmIntelligenceRecord) => {
    navigateWorkspace(`/firm-intelligence/${record.record_id}`);
  };

  if (selected) {
    const metrics = Object.entries(selected.content).filter(([, value]) =>
      ['string', 'number', 'boolean'].includes(typeof value),
    );
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">
              {titleCase(selected.record_type)} · {formatDate(selected.effective_at)}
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
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{titleCase(key)}</p>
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
                  ? titleCase(selected.references.property.asset_class)
                  : selected.asset_class ? titleCase(selected.asset_class) : '—'} />
                <DetailLine label="Deal type" value={selected.references.deal?.deal_type
                  ? titleCase(selected.references.deal.deal_type)
                  : selected.deal_type ? titleCase(selected.deal_type) : '—'} />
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
                    <DetailLine key={artifact.artifact_id} label={titleCase(artifact.format)} value={artifact.title} />
                  ))}
                  {(selected.references.vault_files || []).map((file) => (
                    <DetailLine key={file.vault_file_id} label={titleCase(file.document_type)} value={`${file.filename} · v${file.version}`} />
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

        <div className="mb-6 flex flex-col gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOffset(0);
              }}
              placeholder="Find firm intelligence"
              aria-label="Find firm intelligence"
              className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Tabs
            value={recordType}
            onValueChange={(value) => {
              setRecordType(value as 'all' | FirmIntelligenceRecordType);
              setOffset(0);
            }}
            className="-mx-1 overflow-x-auto px-1 pb-1"
          >
            <TabsList
              aria-label="Filter Firm Intelligence by record type"
              className="h-10 w-max justify-start rounded-lg bg-muted/70 p-1"
            >
              {RECORD_TYPES.map((item) => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="h-8 rounded-md px-3   data-[state=active]:shadow-sm"
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={assetClass} onValueChange={(value) => { setAssetClass(value as typeof assetClass); setOffset(0); }}>
              <SelectTrigger aria-label="Filter by asset class" className="h-8 w-[160px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All asset classes</SelectItem>
                {ASSET_CLASSES.map((value) => <SelectItem key={value} value={value}>{titleCase(value)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={dealType} onValueChange={(value) => { setDealType(value as typeof dealType); setOffset(0); }}>
              <SelectTrigger aria-label="Filter by Deal type" className="h-8 w-[160px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Deal types</SelectItem>
                {DEAL_TYPES.map((value) => <SelectItem key={value} value={value}>{titleCase(value)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={decision} onValueChange={(value) => { setDecision(value as typeof decision); setOffset(0); }}>
              <SelectTrigger aria-label="Filter by decision" className="h-8 w-[150px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All decisions</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
                <SelectItem value="conditional">Conditional</SelectItem>
              </SelectContent>
            </Select>
            <input
              value={market}
              onChange={(event) => { setMarket(event.target.value); setOffset(0); }}
              placeholder="Market / region"
              aria-label="Filter by market or region"
              className="h-8 w-[160px] bg-muted px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
            <input type="date" value={effectiveFrom} onChange={(event) => { setEffectiveFrom(event.target.value); setOffset(0); }} aria-label="Effective from" className="h-8 bg-muted px-3 text-xs text-foreground outline-none" />
            <input type="date" value={effectiveTo} onChange={(event) => { setEffectiveTo(event.target.value); setOffset(0); }} aria-label="Effective to" className="h-8 bg-muted px-3 text-xs text-foreground outline-none" />
          </div>
        </div>

        {!currentUserId ? (
          <EmptyState title="Firm Intelligence unavailable" description="Sign in to view the firm’s institutional record." />
        ) : isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : error ? (
          <EmptyState title="Firm Intelligence unavailable" description={error} />
        ) : records.length === 0 ? (
          <EmptyState
            icon={<Bank className="h-6 w-6" />}
            title={query || recordType !== 'all' || assetClass !== 'all' || dealType !== 'all' || decision !== 'all' || market || effectiveFrom || effectiveTo
              ? 'No approved Firm Intelligence matches this search'
              : 'No Firm Intelligence yet'}
            description={query || recordType !== 'all' || assetClass !== 'all' || dealType !== 'all' || decision !== 'all' || market || effectiveFrom || effectiveTo
              ? 'Try a broader search or remove the current filters.'
              : 'Final decisions, approved assumptions, precedents, and actual outcomes will appear here.'}
            action={(
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRecordType('all');
                  setAssetClass('all');
                  setDealType('all');
                  setDecision('all');
                  setMarket('');
                  setEffectiveFrom('');
                  setEffectiveTo('');
                  setOffset(0);
                }}
                className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
              >
                Clear filters
              </button>
            )}
          />
        ) : (
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {['Record', 'Type', 'Asset class', 'Deal type', 'Location', 'Effective'].map((label) => (
                    <th key={label} className="px-3 py-2.5 font-normal">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.record_id}
                    onClick={() => openRecord(record)}
                    className="cursor-pointer border-b border-border text-sm font-normal tracking-[-0.025em] transition-colors hover:bg-muted/50"
                  >
                    <td className="max-w-md px-3 py-3.5 text-foreground">
                      <p>{record.title}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{record.summary}</p>
                    </td>
                    <td className="px-3 py-3.5 text-foreground">{titleCase(record.record_type)}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{record.asset_class ? titleCase(record.asset_class) : '—'}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{record.deal_type ? titleCase(record.deal_type) : '—'}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{record.location.city || record.location.region || '—'}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{formatDate(record.effective_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {(offset > 0 || hasMore) && (
          <div className="flex items-center justify-between border-t border-border py-3 text-xs text-muted-foreground">
            <span>{total === 0 ? '0' : `${offset + 1}–${offset + records.length}`} of {total}</span>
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

export default FirmKnowledge;
