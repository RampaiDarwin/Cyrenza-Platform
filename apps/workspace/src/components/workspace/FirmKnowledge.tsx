import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Bank } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/navigation/tabs';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type FirmIntelligenceRecord,
  type FirmIntelligenceRecordType,
} from '@/lib/api/cre';
import { useWorkspacesStore } from '@/stores';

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

export function FirmKnowledge() {
  const workspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);
  const [records, setRecords] = useState<FirmIntelligenceRecord[]>([]);
  const [selected, setSelected] = useState<FirmIntelligenceRecord | null>(null);
  const [query, setQuery] = useState('');
  const [recordType, setRecordType] = useState<'all' | FirmIntelligenceRecordType>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    let mounted = true;
    setIsLoading(true);
    setError(null);
    creApi
      .listFirmIntelligence({
        workspace_id: workspaceId,
        limit: 200,
      })
      .then(({ records: rows }) => {
        if (mounted) setRecords(rows);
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
  }, [workspaceId]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return records.filter((record) => {
      if (recordType !== 'all' && record.record_type !== recordType) return false;
      if (!normalized) return true;
      return record.title.toLowerCase().includes(normalized)
        || record.summary.toLowerCase().includes(normalized)
        || record.tags.some((tag) => tag.toLowerCase().includes(normalized));
    });
  }, [query, recordType, records]);

  const openRecord = async (record: FirmIntelligenceRecord) => {
    setError(null);
    try {
      const { record: detail } = await creApi.getFirmIntelligenceRecord(record.record_id);
      setSelected(detail);
    } catch {
      setError('This Firm Intelligence record could not be opened.');
    }
  };

  if (selected) {
    const metrics = Object.entries(selected.content).filter(([, value]) =>
      ['string', 'number', 'boolean'].includes(typeof value),
    );
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="mb-6 flex items-center gap-1.5 text-sm font-normal tracking-[-0.025em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Firm Intelligence
          </button>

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
                <DetailLine label="Asset class" value={selected.asset_class ? titleCase(selected.asset_class) : '—'} />
                <DetailLine label="Deal type" value={selected.deal_type ? titleCase(selected.deal_type) : '—'} />
                <DetailLine
                  label="Location"
                  value={[selected.location.city, selected.location.region, selected.location.country_code].filter(Boolean).join(', ') || '—'}
                />
                <DetailLine label="Deal" value={selected.deal_id || 'Firm-wide'} />
              </dl>
            </section>
            <section>
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Evidence</p>
              {Object.keys(selected.source_links).length > 0 ? (
                <dl className="mt-3 space-y-3 text-sm font-normal tracking-[-0.025em]">
                  {Object.entries(selected.source_links).map(([key, value]) => (
                    <DetailLine key={key} label={titleCase(key)} value={formatValue(value)} />
                  ))}
                </dl>
              ) : (
                <p className="mt-3 text-sm font-normal tracking-[-0.025em] text-muted-foreground">No source links recorded.</p>
              )}
            </section>
          </div>

          {selected.tags.length > 0 && (
            <div className="mt-9 flex flex-wrap gap-2 border-t border-border pt-5">
              {selected.tags.map((tag) => (
                <span key={tag} className="bg-muted px-2 py-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {tag}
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
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find firm intelligence"
              aria-label="Find firm intelligence"
              className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Tabs
            value={recordType}
            onValueChange={(value) => setRecordType(value as 'all' | FirmIntelligenceRecordType)}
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
                  className="h-8 rounded-md px-3 text-xs tracking-[-0.025em] data-[state=active]:shadow-sm"
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {!workspaceId ? (
          <EmptyState title="No workspace selected" description="Select a workspace to view its Firm Intelligence." />
        ) : isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : error ? (
          <EmptyState title="Firm Intelligence unavailable" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Bank className="h-6 w-6" />}
            title={query
              ? 'No approved Firm Intelligence matches this search'
              : 'No approved Firm Intelligence matches these filters'}
            description="Try a broader search or remove the current filters."
            action={(
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRecordType('all');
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
                {filtered.map((record) => (
                  <tr
                    key={record.record_id}
                    onClick={() => void openRecord(record)}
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
