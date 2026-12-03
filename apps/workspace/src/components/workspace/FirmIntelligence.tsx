import { useDeferredValue, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type DealPrecedentDetailContract,
  type DealPrecedentListContract,
  type FirmStandardDetailContract,
  type FirmStandardListContract,
  type PerformanceLearningDetailContract,
  type PerformanceLearningListContract,
} from '@/lib/api/cre';
import {
  dealPrecedentQueryOptions,
  firmStandardsQueryOptions,
  performanceLearningQueryOptions,
} from '@/lib/experience';
import { assetClassLabel, dealTypeLabel, formatProductDate, productFieldLabel } from '@/lib/product-language';
import {
  firmIntelligencePath,
  firmIntelligenceRecordPath,
  type FirmIntelligenceFamilyRoute,
  type FirmIntelligenceRecordKind,
} from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import { canReviewStandardProposals, type FirmIntelligenceHeaderState, type FirmIntelligenceView } from './firm-intelligence-navigation';

const PAGE_SIZE = 50;
type StandardSummary = FirmStandardListContract['standards'][number];
type PrecedentSummary = DealPrecedentListContract['precedents'][number];
type PerformanceSummary = PerformanceLearningListContract['performance'][number];

export function FirmIntelligence({
  recordId,
  family,
  onFirmIntelligenceHeaderChange,
}: {
  recordId?: string;
  family: FirmIntelligenceFamilyRoute;
  recordKind?: FirmIntelligenceRecordKind;
  onFirmIntelligenceHeaderChange?: (state: FirmIntelligenceHeaderState | null) => void;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const roles = useAuthStore((state) => state.user?.roles);
  const workspaceRole = useWorkspacesStore((state) => workspaceId ? state.workspaces.get(workspaceId)?.user_role : undefined);
  const canReview = canReviewStandardProposals(roles, workspaceRole);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim());
  const [offset, setOffset] = useState(0);
  const common = {
    q: deferredQuery.length >= 2 ? deferredQuery : undefined,
    offset,
    limit: PAGE_SIZE,
  };
  const standardsQuery = useQuery({
    ...firmStandardsQueryOptions({ workspaceId: workspaceId || '', params: common }),
    enabled: Boolean(workspaceId && family === 'standards' && !recordId),
  });
  const precedentQuery = useQuery({
    ...dealPrecedentQueryOptions({ workspaceId: workspaceId || '', params: common }),
    enabled: Boolean(workspaceId && family === 'precedent' && !recordId),
  });
  const performanceQuery = useQuery({
    ...performanceLearningQueryOptions({ workspaceId: workspaceId || '', params: common }),
    enabled: Boolean(workspaceId && family === 'performance' && !recordId),
  });
  const standardDetailQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'standard', recordId],
    queryFn: () => creApi.getFirmStandard(recordId!),
    enabled: Boolean(workspaceId && family === 'standards' && recordId),
  });
  const precedentDetailQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'precedent', recordId],
    queryFn: () => creApi.getDealPrecedent(recordId!),
    enabled: Boolean(workspaceId && family === 'precedent' && recordId),
  });
  const performanceDetailQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'performance', recordId],
    queryFn: () => creApi.getPerformanceLearning(recordId!),
    enabled: Boolean(workspaceId && family === 'performance' && recordId),
  });
  const detailTitle = standardDetailQuery.data?.publication.title
    || precedentDetailQuery.data?.title
    || performanceDetailQuery.data?.title;

  useEffect(() => {
    setOffset(0);
    setQuery('');
  }, [family]);
  useEffect(() => {
    onFirmIntelligenceHeaderChange?.({
      activeView: family,
      onViewChange: (view: FirmIntelligenceView) => {
        if (view !== family) navigateWorkspace(firmIntelligencePath(view));
      },
    });
    return () => onFirmIntelligenceHeaderChange?.(null);
  }, [family, onFirmIntelligenceHeaderChange]);
  useEffect(() => {
    setBreadcrumbTrail(recordId ? [{ label: detailTitle || 'Firm Intelligence' }] : []);
  }, [detailTitle, recordId, setBreadcrumbTrail]);

  if (recordId) {
    const loading = standardDetailQuery.isLoading
      || precedentDetailQuery.isLoading
      || performanceDetailQuery.isLoading;
    const error = standardDetailQuery.isError
      || precedentDetailQuery.isError
      || performanceDetailQuery.isError;
    if (loading) return <Screen><ListLoading /></Screen>;
    if (error) {
      return <Screen><EmptyState title="Firm Intelligence unavailable" description="This publication could not be loaded or is not available in this workspace." /></Screen>;
    }
    if (standardDetailQuery.data) return <StandardPublication standard={standardDetailQuery.data} />;
    if (precedentDetailQuery.data) return <PrecedentPublication precedent={precedentDetailQuery.data} />;
    if (performanceDetailQuery.data) return <PerformancePublication performance={performanceDetailQuery.data} />;
  }

  const activeQuery = family === 'standards'
    ? standardsQuery
    : family === 'precedent'
      ? precedentQuery
      : performanceQuery;
  const standards = standardsQuery.data?.standards.standards ?? [];
  const precedents = precedentQuery.data?.precedents.precedents ?? [];
  const performance = performanceQuery.data?.performance.performance ?? [];
  const response = family === 'standards'
    ? standardsQuery.data?.standards
    : family === 'precedent'
      ? precedentQuery.data?.precedents
      : performanceQuery.data?.performance;
  const items = family === 'standards' ? standards : family === 'precedent' ? precedents : performance;

  return (
    <Screen>
      <div className="mb-6 flex min-w-0 items-center gap-2">
        <SearchField
          containerClassName="min-w-[14rem] max-w-sm flex-1"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOffset(0);
          }}
          placeholder={family === 'standards' ? 'Find a Standard' : family === 'precedent' ? 'Find precedent' : 'Find performance learning'}
          aria-label="Search Firm Intelligence"
        />
        {family === 'standards' && canReview && (
          <button type="button" className="ui-control-copy ml-auto px-2 py-1 text-muted-foreground hover:text-foreground"
            onClick={() => navigateWorkspace('/settings/firm-intelligence')}>
            Review proposed Standards
          </button>
        )}
      </div>
      {!workspaceId ? (
        <EmptyState title="Firm Intelligence unavailable" description="The firm library could not be loaded for your account. Reload the page to try again." />
      ) : activeQuery.isLoading ? (
        <ListLoading />
      ) : activeQuery.isError ? (
        <EmptyState
          title="Firm Intelligence unavailable"
          description="The firm library could not be loaded."
          action={<button type="button" onClick={() => void activeQuery.refetch()} className="ui-control-copy bg-foreground px-3 py-2 text-background">Try again</button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={family === 'standards' ? 'No published Standards' : family === 'precedent' ? 'No published precedent' : 'No published performance learning'}
          description="Only deliberately governed firm knowledge appears here."
        />
      ) : family === 'standards' ? (
        <StandardsList standards={standards} />
      ) : family === 'precedent' ? (
        <PrecedentList precedents={precedents} />
      ) : (
        <PerformanceList performance={performance} />
      )}
      {response && (offset > 0 || response.has_more) && (
        <Pagination
          offset={offset}
          count={items.length}
          total={response.total}
          hasMore={response.has_more}
          onOffset={setOffset}
        />
      )}
    </Screen>
  );
}

function StandardsList({ standards }: { standards: StandardSummary[] }) {
  return <PublicationList items={standards.map((item) => ({
    id: item.policy_version_id,
    title: item.name,
    summary: item.description || item.change_summary || 'Firm Standard',
    meta: item.effective_from ? `Effective ${formatProductDate(item.effective_from)}` : null,
    path: firmIntelligenceRecordPath('standard', item.policy_version_id),
  }))} />;
}

function PrecedentList({ precedents }: { precedents: PrecedentSummary[] }) {
  return <PublicationList items={precedents.map((item) => ({
    id: item.precedent_id,
    title: item.title,
    summary: item.summary,
    meta: [item.deal_type ? dealTypeLabel(item.deal_type) : null, item.asset_class ? assetClassLabel(item.asset_class) : null].filter(Boolean).join(' · '),
    path: firmIntelligenceRecordPath('precedent', item.precedent_id),
  }))} />;
}

function PerformanceList({ performance }: { performance: PerformanceSummary[] }) {
  return <PublicationList items={performance.map((item) => ({
    id: item.performance_id,
    title: item.title,
    summary: item.summary,
    meta: [item.deal_type ? dealTypeLabel(item.deal_type) : null, item.performance_state ? productFieldLabel(item.performance_state) : null].filter(Boolean).join(' · '),
    path: firmIntelligenceRecordPath('performance', item.performance_id),
  }))} />;
}

function PublicationList({ items }: { items: Array<{ id: string; title: string; summary: string; meta: string | null; path: string }> }) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <button key={item.id} type="button" onClick={() => navigateWorkspace(item.path)} className="block w-full px-1 py-4 text-left">
          <span className="block text-sm text-foreground">{item.title}</span>
          <span className="mt-1 block max-w-3xl text-sm leading-6 text-muted-foreground">{item.summary}</span>
          {item.meta && <span className="mt-2 block text-xs text-muted-foreground">{item.meta}</span>}
        </button>
      ))}
    </div>
  );
}

function StandardPublication({ standard }: { standard: FirmStandardDetailContract }) {
  const publication = standard.publication;
  return (
    <Publication title={publication.title} introduction={publication.introduction}>
      {publication.expectations.map((expectation) => (
        <section key={expectation.title} className="space-y-2 border-t border-border py-5">
          <h2 className="text-sm text-foreground">{expectation.title}</h2>
          <p className="text-sm leading-6 text-muted-foreground">{expectation.guidance}</p>
          <p className="text-sm leading-6 text-muted-foreground">{expectation.how_cyrenza_applies}</p>
        </section>
      ))}
      {publication.application_note && <p className="border-t border-border py-5 text-sm leading-6 text-muted-foreground">{publication.application_note}</p>}
    </Publication>
  );
}

function PrecedentPublication({ precedent }: { precedent: DealPrecedentDetailContract }) {
  return (
    <Publication title={precedent.title} introduction={precedent.summary}>
      {precedent.recommendation && <TextSection title="Recommendation" text={precedent.recommendation} />}
      {precedent.decision && <TextSection title="Decision" text={precedent.decision} />}
      {(precedent.material_conditions ?? []).length > 0 && (
        <TextSection title="Material conditions" text={(precedent.material_conditions ?? []).map(readableValue).join('\n')} />
      )}
    </Publication>
  );
}

function PerformancePublication({ performance }: { performance: PerformanceLearningDetailContract }) {
  return (
    <Publication title={performance.title} introduction={performance.summary}>
      {performance.performance_state && <TextSection title="Performance" text={productFieldLabel(performance.performance_state)} />}
      {performance.measurement_period && <TextSection title="Measurement period" text={readableValue(performance.measurement_period)} />}
      {performance.largest_material_variance && <TextSection title="Material variance" text={readableValue(performance.largest_material_variance)} />}
    </Publication>
  );
}

function Publication({ title, introduction, children }: { title: string; introduction: string; children: React.ReactNode }) {
  return (
    <Screen>
      <article className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-normal tracking-[-0.035em] text-foreground">{title}</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{introduction}</p>
        <div className="mt-8">{children}</div>
      </article>
    </Screen>
  );
}

function TextSection({ title, text }: { title: string; text: string }) {
  return (
    <section className="space-y-2 border-t border-border py-5">
      <h2 className="text-sm text-foreground">{title}</h2>
      <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">{text}</p>
    </section>
  );
}

function readableValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(readableValue).join(' · ');
  return Object.entries(value as Record<string, unknown>)
    .map(([key, item]) => `${key.replaceAll('_', ' ')}: ${readableValue(item)}`)
    .join(' · ');
}

function Screen({ children }: { children: React.ReactNode }) {
  return <div className="h-full overflow-y-auto overscroll-none bg-background"><div className="w-full px-6 py-10 md:px-8">{children}</div></div>;
}

function ListLoading() {
  return <div className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>;
}

function Pagination({ offset, count, total, hasMore, onOffset }: { offset: number; count: number; total: number; hasMore: boolean; onOffset: (value: number) => void }) {
  return (
    <div className="flex items-center justify-between py-3 text-xs text-muted-foreground">
      <span>{offset + 1}–{offset + count} of {total}</span>
      <div className="flex items-center gap-3">
        <button type="button" disabled={offset === 0} onClick={() => onOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</button>
        <button type="button" disabled={!hasMore} onClick={() => onOffset(offset + PAGE_SIZE)}>Next</button>
      </div>
    </div>
  );
}
