import { useDeferredValue, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import {
  creApi,
  type AssetClass,
  type DealPrecedentDetailContract,
  type DealPrecedentListContract,
  type DealType,
  type FirmStandardDetailContract,
  type FirmStandardListContract,
  type PerformanceLearningDetailContract,
  type PerformanceLearningListContract,
} from '@/lib/api/cre';
import { dealPrecedentQueryOptions, firmStandardsQueryOptions, performanceLearningQueryOptions } from '@/lib/experience';
import { assetClassLabel, dealTypeLabel, formatFinancialValue, formatPercentage, formatProductDate, formatProductNumber, productFieldLabel } from '@/lib/product-language';
import { dealPath, firmIntelligencePath, firmIntelligenceRecordPath, type FirmIntelligenceFamilyRoute, type FirmIntelligenceRecordKind } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useUIStore } from '@/stores';
import type { FirmIntelligenceHeaderState, FirmIntelligenceView } from './firm-intelligence-navigation';
import { FilterOptionPicker, FilterRange, FilterTextValue, ProfessionalFilters, type ProfessionalFilterDefinition } from './ProfessionalFilters';

const ASSET_CLASSES: AssetClass[] = ['office', 'retail', 'industrial', 'logistics', 'multifamily', 'hospitality', 'self_storage', 'data_center', 'mixed_use', 'land', 'other'];
const DEAL_TYPES: DealType[] = ['acquisition', 'refinance', 'debt_placement', 'development', 'lease_transaction', 'disposition', 'workout', 'asset_review'];
const PAGE_SIZE = 50;

type StandardSummary = FirmStandardListContract['standards'][number];
type PrecedentSummary = DealPrecedentListContract['precedents'][number];
type PerformanceSummary = PerformanceLearningListContract['performance'][number];

interface IntelligenceFilterState {
  status: string;
  decision: string;
  varianceDirection: string;
  location: string;
  propertyId: string;
  decidedBy: string;
  outcomeRecorded: string;
  decisionFrom: string;
  decisionTo: string;
  scope: string;
  periodStart: string;
  periodEnd: string;
  metric: string;
}

const EMPTY_FILTERS: IntelligenceFilterState = {
  status: 'all', decision: 'all', varianceDirection: 'all', location: '', propertyId: '', decidedBy: '', outcomeRecorded: 'all', decisionFrom: '', decisionTo: '', scope: 'all', periodStart: '', periodEnd: '', metric: '',
};

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return formatProductNumber(value, 2);
  if (Array.isArray(value)) return value.map(valueLabel).join(' · ');
  if (typeof value === 'object') return Object.entries(value as Record<string, unknown>).map(([key, item]) => `${productFieldLabel(key)}: ${valueLabel(item)}`).join(' · ');
  return String(value);
}

function locationLabel(value: unknown): string {
  if (!value || typeof value !== 'object') return '—';
  const location = value as Record<string, unknown>;
  return [location.city, location.region, location.country_code].filter(Boolean).map(String).join(', ') || '—';
}

function currencyMetric(value: unknown, currency?: string | null): string {
  return typeof value === 'number' || typeof value === 'string'
    ? currency ? formatFinancialValue(value, currency) : valueLabel(value)
    : valueLabel(value);
}

function memberName(
  userId: string | null | undefined,
  members: Array<{ user_id: string; name: string; email: string }>,
): string {
  if (!userId) return '—';
  const member = members.find((item) => item.user_id === userId);
  return member?.name || member?.email || 'Former member';
}

export function FirmIntelligence({
  recordId,
  family,
  recordKind,
  onFirmIntelligenceHeaderChange,
}: {
  recordId?: string;
  family: FirmIntelligenceFamilyRoute;
  recordKind?: FirmIntelligenceRecordKind;
  onFirmIntelligenceHeaderChange?: (state: FirmIntelligenceHeaderState | null) => void;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim());
  const [assetClass, setAssetClass] = useState<'all' | AssetClass>('all');
  const [dealType, setDealType] = useState<'all' | DealType>('all');
  const [filters, setFilters] = useState<IntelligenceFilterState>(EMPTY_FILTERS);
  const [offset, setOffset] = useState(0);
  const { status, decision, varianceDirection } = filters;

  const dimensionsQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'dimensions'],
    queryFn: () => creApi.getFirmIntelligenceDimensions(),
    enabled: Boolean(workspaceId),
    staleTime: 60_000,
  });

  useEffect(() => {
    setOffset(0); setQuery(''); setAssetClass('all'); setDealType('all'); setFilters(EMPTY_FILTERS);
  }, [family]);

  useEffect(() => {
    onFirmIntelligenceHeaderChange?.({
      activeView: family,
      onViewChange: (view: FirmIntelligenceView) => { if (view !== family) navigateWorkspace(firmIntelligencePath(view)); },
    });
    return () => onFirmIntelligenceHeaderChange?.(null);
  }, [family, onFirmIntelligenceHeaderChange]);

  const common = {
    q: deferredQuery.length >= 2 ? deferredQuery : undefined,
    deal_type: dealType === 'all' ? undefined : dealType,
    asset_class: assetClass === 'all' ? undefined : assetClass,
    offset,
    limit: PAGE_SIZE,
  };
  const standardsQuery = useQuery({
    ...firmStandardsQueryOptions({ workspaceId: workspaceId || '', params: {
      ...common,
      status: status === 'all' ? undefined : status as 'active' | 'retired',
      scope_kind: filters.scope === 'all' ? undefined : filters.scope as 'firm_wide' | 'deal_type' | 'asset_class' | 'jurisdiction',
    } }),
    enabled: Boolean(workspaceId && family === 'standards' && !recordId),
  });
  const precedentQuery = useQuery({
    ...dealPrecedentQueryOptions({ workspaceId: workspaceId || '', params: {
      ...common,
      decision: decision === 'all' ? undefined : decision as 'approved' | 'declined' | 'conditional',
      location: filters.location.trim() || undefined,
      property_id: filters.propertyId || undefined,
      decided_by_user_id: filters.decidedBy || undefined,
      outcome_recorded: filters.outcomeRecorded === 'all' ? undefined : filters.outcomeRecorded === 'yes',
      decision_from: filters.decisionFrom || undefined,
      decision_to: filters.decisionTo || undefined,
    } }),
    enabled: Boolean(workspaceId && family === 'precedent' && !recordId),
  });
  const performanceQuery = useQuery({
    ...performanceLearningQueryOptions({ workspaceId: workspaceId || '', params: {
      ...common,
      performance_state: status === 'all' ? undefined : status,
      location: filters.location.trim() || undefined,
      property_id: filters.propertyId || undefined,
      period_start: filters.periodStart || undefined,
      period_end: filters.periodEnd || undefined,
      metric: filters.metric.trim() || undefined,
      variance_direction: varianceDirection === 'all' ? undefined : varianceDirection as 'favorable' | 'adverse',
    } }),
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
    enabled: Boolean(workspaceId && family === 'precedent' && recordId && recordKind !== 'record'),
  });
  const legacyRecordQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'legacy-record', recordId],
    queryFn: () => creApi.getFirmIntelligenceRecord(recordId!),
    enabled: Boolean(workspaceId && family === 'precedent' && recordId && recordKind === 'record'),
  });
  const performanceDetailQuery = useQuery({
    queryKey: ['firm-intelligence', workspaceId, 'performance', recordId],
    queryFn: () => creApi.getPerformanceLearning(recordId!),
    enabled: Boolean(workspaceId && family === 'performance' && recordId),
  });

  const detailTitle = standardDetailQuery.data?.name || precedentDetailQuery.data?.deal_name || performanceDetailQuery.data?.property_name || legacyRecordQuery.data?.record.title;
  useEffect(() => setBreadcrumbTrail(recordId ? [{ label: detailTitle || 'Firm Intelligence' }] : []), [detailTitle, recordId, setBreadcrumbTrail]);

  if (recordId) {
    const loading = standardDetailQuery.isLoading || precedentDetailQuery.isLoading || legacyRecordQuery.isLoading || performanceDetailQuery.isLoading;
    const error = standardDetailQuery.isError || precedentDetailQuery.isError || legacyRecordQuery.isError || performanceDetailQuery.isError;
    if (loading) return <Screen><ListLoading /></Screen>;
    if (error) return <Screen><EmptyState title="Firm Intelligence unavailable" description="This governed Firm Intelligence item could not be loaded or you do not have permission to view it." /></Screen>;
    if (standardDetailQuery.data) return <StandardDetail standard={standardDetailQuery.data} members={dimensionsQuery.data?.users ?? []} />;
    if (precedentDetailQuery.data) return <PrecedentDetail precedent={precedentDetailQuery.data} members={dimensionsQuery.data?.users ?? []} />;
    if (performanceDetailQuery.data) return <PerformanceDetail performance={performanceDetailQuery.data} />;
    if (legacyRecordQuery.data?.record) {
      const record = legacyRecordQuery.data.record;
      return <Screen><DetailHeader eyebrow="Deal Precedent" title={record.title} subtitle={record.summary || 'Accepted Deal precedent'} /><div className="mt-6 grid gap-6 lg:grid-cols-2"><RecordSection title="Precedent" value={record.content} /><RecordSection title="Context" value={{ deal_type: record.deal_type, asset_class: record.asset_class, effective_at: record.effective_at }} /></div></Screen>;
    }
  }

  const activeQuery = family === 'standards' ? standardsQuery : family === 'precedent' ? precedentQuery : performanceQuery;
  const standards = standardsQuery.data?.standards.standards ?? [];
  const precedents = precedentQuery.data?.precedents.precedents ?? [];
  const performance = performanceQuery.data?.performance.performance ?? [];
  const response = family === 'standards' ? standardsQuery.data?.standards : family === 'precedent' ? precedentQuery.data?.precedents : performanceQuery.data?.performance;
  const total = response?.total ?? 0;
  const hasMore = response?.has_more ?? false;
  const setFilter = (key: keyof IntelligenceFilterState, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setOffset(0);
  };
  const selectedProperty = dimensionsQuery.data?.properties.find((property) => property.property_id === filters.propertyId);
  const selectedMember = dimensionsQuery.data?.users.find((member) => member.user_id === filters.decidedBy);
  const commonFilters: ProfessionalFilterDefinition[] = [
    { id: 'deal-type', label: 'Deal type', active: dealType !== 'all', valueLabel: dealTypeLabel(dealType), clear: () => { setDealType('all'); setOffset(0); }, editor: <FilterOptionPicker value={dealType === 'all' ? '' : dealType} onChange={(value) => { setDealType(value as DealType); setOffset(0); }} options={DEAL_TYPES.map((value) => ({ value, label: dealTypeLabel(value) }))} /> },
    { id: 'asset-class', label: 'Asset class', active: assetClass !== 'all', valueLabel: assetClassLabel(assetClass), clear: () => { setAssetClass('all'); setOffset(0); }, editor: <FilterOptionPicker value={assetClass === 'all' ? '' : assetClass} onChange={(value) => { setAssetClass(value as AssetClass); setOffset(0); }} options={ASSET_CLASSES.map((value) => ({ value, label: assetClassLabel(value) }))} /> },
  ];
  const familyFilters: ProfessionalFilterDefinition[] = family === 'standards' ? [
    { id: 'status', label: 'Status', active: status !== 'all', valueLabel: productFieldLabel(status), clear: () => setFilter('status', 'all'), editor: <FilterOptionPicker value={status === 'all' ? '' : status} onChange={(value) => setFilter('status', value)} options={[{ value: 'active', label: 'Active' }, { value: 'retired', label: 'Retired' }]} /> },
    { id: 'scope', label: 'Scope', active: filters.scope !== 'all', valueLabel: productFieldLabel(filters.scope), clear: () => setFilter('scope', 'all'), editor: <FilterOptionPicker value={filters.scope === 'all' ? '' : filters.scope} onChange={(value) => setFilter('scope', value)} options={[{ value: 'firm_wide', label: 'Firm-wide' }, { value: 'deal_type', label: 'Deal type' }, { value: 'asset_class', label: 'Asset class' }, { value: 'jurisdiction', label: 'Jurisdiction' }]} /> },
  ] : family === 'precedent' ? [
    { id: 'decision', label: 'Decision', active: decision !== 'all', valueLabel: productFieldLabel(decision), clear: () => setFilter('decision', 'all'), editor: <FilterOptionPicker value={decision === 'all' ? '' : decision} onChange={(value) => setFilter('decision', value)} options={[{ value: 'approved', label: 'Approved' }, { value: 'conditional', label: 'Conditional' }, { value: 'declined', label: 'Declined' }]} /> },
    { id: 'property', label: 'Property', active: Boolean(filters.propertyId), valueLabel: selectedProperty?.name, clear: () => setFilter('propertyId', ''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a Property" value={filters.propertyId} onChange={(value) => setFilter('propertyId', value)} options={(dimensionsQuery.data?.properties ?? []).map((property) => ({ value: property.property_id, label: property.name }))} /> },
    { id: 'location', label: 'Location', active: Boolean(filters.location), valueLabel: filters.location, clear: () => setFilter('location', ''), editor: <FilterTextValue value={filters.location} onChange={(value) => setFilter('location', value)} placeholder="Property, city, region, or country" /> },
    { id: 'decision-date', label: 'Decision date', active: Boolean(filters.decisionFrom || filters.decisionTo), valueLabel: filters.decisionFrom && filters.decisionTo ? `${formatProductDate(filters.decisionFrom)} – ${formatProductDate(filters.decisionTo)}` : filters.decisionTo ? `By ${formatProductDate(filters.decisionTo)}` : `From ${formatProductDate(filters.decisionFrom)}`, clear: () => { setFilter('decisionFrom', ''); setFilter('decisionTo', ''); }, editor: <FilterRange from={filters.decisionFrom} to={filters.decisionTo} onFrom={(value) => setFilter('decisionFrom', value)} onTo={(value) => setFilter('decisionTo', value)} /> },
    { id: 'decision-maker', label: 'Decision-maker', active: Boolean(filters.decidedBy), valueLabel: selectedMember?.name || selectedMember?.email, clear: () => setFilter('decidedBy', ''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a decision-maker" value={filters.decidedBy} onChange={(value) => setFilter('decidedBy', value)} options={(dimensionsQuery.data?.users ?? []).map((member) => ({ value: member.user_id, label: member.name || member.email }))} /> },
    { id: 'outcome', label: 'Outcome recorded', active: filters.outcomeRecorded !== 'all', valueLabel: filters.outcomeRecorded === 'yes' ? 'Yes' : 'No', clear: () => setFilter('outcomeRecorded', 'all'), editor: <FilterOptionPicker value={filters.outcomeRecorded === 'all' ? '' : filters.outcomeRecorded} onChange={(value) => setFilter('outcomeRecorded', value)} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} /> },
  ] : [
    { id: 'performance-state', label: 'Performance state', active: status !== 'all', valueLabel: productFieldLabel(status), clear: () => setFilter('status', 'all'), editor: <FilterOptionPicker value={status === 'all' ? '' : status} onChange={(value) => setFilter('status', value)} options={['on_plan', 'outperforming', 'underperforming', 'realized'].map((value) => ({ value, label: productFieldLabel(value) }))} /> },
    { id: 'property', label: 'Property', active: Boolean(filters.propertyId), valueLabel: selectedProperty?.name, clear: () => setFilter('propertyId', ''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a Property" value={filters.propertyId} onChange={(value) => setFilter('propertyId', value)} options={(dimensionsQuery.data?.properties ?? []).map((property) => ({ value: property.property_id, label: property.name }))} /> },
    { id: 'location', label: 'Location', active: Boolean(filters.location), valueLabel: filters.location, clear: () => setFilter('location', ''), editor: <FilterTextValue value={filters.location} onChange={(value) => setFilter('location', value)} placeholder="Property, city, region, or country" /> },
    { id: 'measurement-period', label: 'Measurement period', active: Boolean(filters.periodStart || filters.periodEnd), valueLabel: filters.periodStart && filters.periodEnd ? `${formatProductDate(filters.periodStart)} – ${formatProductDate(filters.periodEnd)}` : filters.periodEnd ? `Through ${formatProductDate(filters.periodEnd)}` : `From ${formatProductDate(filters.periodStart)}`, clear: () => { setFilter('periodStart', ''); setFilter('periodEnd', ''); }, editor: <FilterRange from={filters.periodStart} to={filters.periodEnd} onFrom={(value) => setFilter('periodStart', value)} onTo={(value) => setFilter('periodEnd', value)} /> },
    { id: 'metric', label: 'Metric', active: Boolean(filters.metric), valueLabel: productFieldLabel(filters.metric), clear: () => setFilter('metric', ''), editor: <FilterTextValue value={filters.metric} onChange={(value) => setFilter('metric', value)} placeholder="NOI, occupancy, DSCR…" /> },
    { id: 'variance-direction', label: 'Variance direction', active: varianceDirection !== 'all', valueLabel: productFieldLabel(varianceDirection), clear: () => setFilter('varianceDirection', 'all'), editor: <FilterOptionPicker value={varianceDirection === 'all' ? '' : varianceDirection} onChange={(value) => setFilter('varianceDirection', value)} options={[{ value: 'favorable', label: 'Favorable' }, { value: 'adverse', label: 'Adverse' }]} /> },
  ];
  const visibleFilters = [...commonFilters, ...familyFilters];
  const hasActiveFilters = visibleFilters.some((filter) => filter.active);
  const emptyTitle = hasActiveFilters
    ? `No ${family === 'standards' ? 'Standards' : family === 'precedent' ? 'Deal Precedent' : 'Performance Learning'} match these filters`
    : family === 'standards'
      ? 'No governed Standards yet'
      : family === 'precedent'
        ? 'No accepted Deal Precedent yet'
        : 'No approved Performance Learning yet';
  const emptyDescription = hasActiveFilters
    ? 'Clear or change the filters to see other governed firm intelligence.'
    : family === 'standards'
      ? 'An activated Standard will appear here after deliberate firm governance.'
      : family === 'precedent'
        ? 'A final Deal decision becomes precedent only after its professional work and authority are recorded.'
        : 'Approved actual performance will appear here once it is connected to the accepted case.';

  return <Screen>
    <p className="mb-6 text-sm text-muted-foreground">{family === 'standards' ? 'Governed Standards, their scope, rules, versions, and authority.' : family === 'precedent' ? 'Accepted Deal decisions, analysis, Work, evidence, and established outcomes.' : 'Actual performance compared with the approved case and the learning it establishes.'}</p>
    <div className="mb-5 flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
      <SearchField containerClassName="min-w-[14rem] max-w-sm flex-1" value={query} onChange={(event) => { setQuery(event.target.value); setOffset(0); }} placeholder={family === 'standards' ? 'Find a Standard' : family === 'precedent' ? 'Find Deal Precedent' : 'Find Performance Learning'} aria-label="Search Firm Intelligence" />
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <ProfessionalFilters filters={visibleFilters} onClearAll={() => { setDealType('all'); setAssetClass('all'); setFilters(EMPTY_FILTERS); setOffset(0); }} />
        {family === 'standards' && currentUserId && <button type="button" onClick={() => navigateWorkspace('/settings/firm-intelligence')} className="ui-control-copy inline-flex h-8 items-center bg-foreground px-3 py-0 text-background">New Standard</button>}
      </div>
    </div>
    {!workspaceId || !currentUserId ? <EmptyState title="Firm Intelligence unavailable" description="Select a workspace and sign in to view governed firm intelligence." />
      : activeQuery.isLoading ? <ListLoading />
        : activeQuery.isError ? <EmptyState title="Firm Intelligence unavailable" description="The governed record could not be loaded." action={<button type="button" onClick={() => void activeQuery.refetch()} className="ui-control-copy bg-foreground px-3 py-2 text-background">Try again</button>} />
          : standards.length === 0 && precedents.length === 0 && performance.length === 0 ? <EmptyState title={emptyTitle} description={emptyDescription} />
            : family === 'standards' ? <StandardsTable standards={standards} /> : family === 'precedent' ? <PrecedentTable precedents={precedents} members={dimensionsQuery.data?.users ?? []} /> : <PerformanceTable performance={performance} />}
    {(offset > 0 || hasMore) && <Pagination offset={offset} count={family === 'standards' ? standards.length : family === 'precedent' ? precedents.length : performance.length} total={total} hasMore={hasMore} onOffset={setOffset} />}
  </Screen>;
}

/* Legacy database-query filter form retained in version history only.
function MoreFilters({ family, count, filters, properties, members, onChange, onReset }: {
  family: FirmIntelligenceFamilyRoute;
  count: number;
  filters: IntelligenceFilterState;
  properties: Array<{ property_id: string; name: string }>;
  members: Array<{ user_id: string; name: string; email: string }>;
  onChange: (key: keyof IntelligenceFilterState, value: string) => void;
  onReset: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><button type="button" className="ui-control-copy flex h-8 items-center gap-1.5 rounded-md bg-muted px-3 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:outline-none focus-visible:ring-0 data-[state=open]:text-foreground">More filters{count ? ` (${count})` : ''}<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[42rem] max-w-[calc(100vw-2rem)]">
        <DropdownMenuLabel>{family === 'standards' ? 'Standard filters' : family === 'precedent' ? 'Precedent filters' : 'Performance filters'}</DropdownMenuLabel>
        <div className="grid gap-2 px-2 pb-2 sm:grid-cols-2" onKeyDown={(event) => event.stopPropagation()}>
          {family === 'standards' && <>
            <FilterSelect label="Status" value={filters.status} onChange={(value) => onChange('status', value)} options={[['all', 'All statuses'], ['active', 'Active'], ['retired', 'Retired']]} />
            <IntelligenceFilterInput label="Policy set" value={filters.policySet} onChange={(value) => onChange('policySet', value)} />
            <IntelligenceFilterInput label="Rule category" value={filters.ruleCategory} onChange={(value) => onChange('ruleCategory', value)} />
            <IntelligenceFilterInput label="Rule type" value={filters.ruleType} onChange={(value) => onChange('ruleType', value)} />
            <FilterSelect label="Severity" value={filters.severity || 'all'} onChange={(value) => onChange('severity', value === 'all' ? '' : value)} options={[['all', 'All severities'], ['information', 'Information'], ['warning', 'Warning'], ['blocking', 'Blocking']]} />
            <IntelligenceFilterInput label="Required authority" value={filters.requiredAuthority} onChange={(value) => onChange('requiredAuthority', value)} />
            <IntelligenceFilterInput label="Effective from" value={filters.effectiveFrom} onChange={(value) => onChange('effectiveFrom', value)} type="date" />
            <IntelligenceFilterInput label="Effective to" value={filters.effectiveTo} onChange={(value) => onChange('effectiveTo', value)} type="date" />
          </>}
          {family === 'precedent' && <>
            <FilterSelect label="Decision" value={filters.decision} onChange={(value) => onChange('decision', value)} options={[['all', 'All decisions'], ['approved', 'Approved'], ['conditional', 'Conditional'], ['declined', 'Declined']]} />
            <IntelligenceFilterInput label="Country" value={filters.country} onChange={(value) => onChange('country', value.toUpperCase())} maxLength={2} />
            <IntelligenceFilterInput label="Region" value={filters.region} onChange={(value) => onChange('region', value)} />
            <IntelligenceFilterInput label="City" value={filters.city} onChange={(value) => onChange('city', value)} />
            <PropertyFilter value={filters.propertyId} properties={properties} onChange={(value) => onChange('propertyId', value)} />
            <IntelligenceFilterInput label="Decision gate" value={filters.decisionGate} onChange={(value) => onChange('decisionGate', value)} />
            <MemberFilter value={filters.decidedBy} members={members} onChange={(value) => onChange('decidedBy', value)} />
            <IntelligenceFilterInput label="Currency" value={filters.currency} onChange={(value) => onChange('currency', value.toUpperCase())} maxLength={3} />
            <IntelligenceFilterInput label="Outcome state" value={filters.outcomeState} onChange={(value) => onChange('outcomeState', value)} />
            <IntelligenceFilterInput label="Decision from" value={filters.decisionFrom} onChange={(value) => onChange('decisionFrom', value)} type="date" />
            <IntelligenceFilterInput label="Decision to" value={filters.decisionTo} onChange={(value) => onChange('decisionTo', value)} type="date" />
          </>}
          {family === 'performance' && <>
            <FilterSelect label="Performance state" value={filters.status} onChange={(value) => onChange('status', value)} options={[['all', 'All performance states'], ['on_plan', 'On plan'], ['outperforming', 'Outperforming'], ['underperforming', 'Underperforming'], ['realized', 'Realised']]} />
            <IntelligenceFilterInput label="Country" value={filters.country} onChange={(value) => onChange('country', value.toUpperCase())} maxLength={2} />
            <IntelligenceFilterInput label="Region" value={filters.region} onChange={(value) => onChange('region', value)} />
            <PropertyFilter value={filters.propertyId} properties={properties} onChange={(value) => onChange('propertyId', value)} />
            <IntelligenceFilterInput label="Measurement from" value={filters.periodStart} onChange={(value) => onChange('periodStart', value)} type="date" />
            <IntelligenceFilterInput label="Measurement to" value={filters.periodEnd} onChange={(value) => onChange('periodEnd', value)} type="date" />
            <IntelligenceFilterInput label="Metric" value={filters.metric} onChange={(value) => onChange('metric', value)} />
            <FilterSelect label="Variance direction" value={filters.varianceDirection} onChange={(value) => onChange('varianceDirection', value)} options={[['all', 'Any direction'], ['favorable', 'Favorable'], ['adverse', 'Adverse']]} />
          </>}
        </div>
        {count > 0 && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={onReset}>Clear more filters</DropdownMenuItem></>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function IntelligenceFilterInput({ label, value, onChange, type = 'text', maxLength }: { label: string; value: string; onChange: (value: string) => void; type?: 'text' | 'date'; maxLength?: number }) {
  return <label className="space-y-1 text-xs text-muted-foreground"><span>{label}</span><input type={type} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} className="workspace-input-copy h-8 w-full rounded-md border border-transparent bg-muted px-3 text-foreground shadow-none outline-none" /></label>;
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<[string, string]> }) {
  return <label className="space-y-1 text-xs text-muted-foreground"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="workspace-input-copy h-8 w-full rounded-md border border-transparent bg-muted px-3 text-foreground shadow-none outline-none">{options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}</select></label>;
}

function PropertyFilter({ value, properties, onChange }: { value: string; properties: Array<{ property_id: string; name: string }>; onChange: (value: string) => void }) {
  return <FilterSelect label="Property" value={value || 'all'} onChange={(next) => onChange(next === 'all' ? '' : next)} options={[['all', 'All Properties'], ...properties.map((property) => [property.property_id, property.name] as [string, string])]} />;
}

function MemberFilter({ value, members, onChange }: { value: string; members: Array<{ user_id: string; name: string; email: string }>; onChange: (value: string) => void }) {
  return <FilterSelect label="Decided by" value={value || 'all'} onChange={(next) => onChange(next === 'all' ? '' : next)} options={[['all', 'All decision makers'], ...members.map((member) => [member.user_id, member.name || member.email] as [string, string])]} />;
}

*/
function Screen({ children }: { children: React.ReactNode }) { return <div className="h-full overflow-y-auto overscroll-none bg-background"><div className="w-full px-6 py-10 md:px-8">{children}</div></div>; }
function ListLoading() { return <div className="space-y-2"><Skeleton className="h-10 w-full" />{[1, 2, 3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>; }

function StandardsTable({ standards }: { standards: StandardSummary[] }) {
  return <div className="overflow-x-auto"><Table className="min-w-[1100px]"><TableHeader><TableRow>{['Standard', 'Workspace', 'Scope', 'Active version', 'Status', 'Rule count', 'Effective from', 'Effective to', 'Updated'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{standards.map((item) => <TableRow key={item.policy_version_id} className="cursor-pointer" onClick={() => navigateWorkspace(firmIntelligenceRecordPath('standard', item.policy_version_id))}><TableCell className="px-3 py-3"><span className="block text-foreground">{item.name}</span><span className="mt-1 block text-xs text-muted-foreground">{item.description || item.change_summary}</span></TableCell><TableCell className="px-3 py-3 text-xs">{item.workspace_name}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.scope)}</TableCell><TableCell className="px-3 py-3 text-xs">v{item.version}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.rule_count}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.effective_from)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.effective_to)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.activated_at)}</TableCell></TableRow>)}</TableBody></Table></div>;
}

function PrecedentTable({ precedents, members }: { precedents: PrecedentSummary[]; members: Array<{ user_id: string; name: string; email: string }> }) {
  return <div className="overflow-x-auto"><Table className="min-w-[1500px]"><TableHeader><TableRow>{['Deal / Subject', 'Deal type', 'Property', 'Asset class', 'Location', 'Headline economics', 'Recommendation', 'Gate', 'Decision', 'Conditions', 'Decided by', 'Decision date', 'Outcome'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{precedents.map((item) => <TableRow key={item.precedent_id} className="cursor-pointer" onClick={() => navigateWorkspace(firmIntelligenceRecordPath('underwriting_precedent', item.precedent_id))}><TableCell className="px-3 py-3"><span className="block text-foreground">{item.deal_name}</span><span className="text-xs text-muted-foreground">{item.subject || '—'}</span></TableCell><TableCell className="px-3 py-3 text-xs">{dealTypeLabel(item.deal_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.property_name || '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.asset_class ? assetClassLabel(item.asset_class) : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{locationLabel(item.location)}</TableCell><TableCell className="px-3 py-3 text-xs">{currencyMetric(item.headline_economics, item.currency)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.recommendation || '')}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.decision_gate_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.decision)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.material_conditions)}</TableCell><TableCell className="px-3 py-3 text-xs">{memberName(item.decided_by_user_id, members)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.decided_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.outcome_state || 'not established')}</TableCell></TableRow>)}</TableBody></Table></div>;
}

function PerformanceTable({ performance }: { performance: PerformanceSummary[] }) {
  return <div className="overflow-x-auto"><Table className="min-w-[1050px]"><TableHeader><TableRow>{['Property', 'Measurement period', 'Originating Deal', 'Asset class', 'Performance state', 'Largest material variance', 'Direction', 'Actual-data cutoff', 'Subsequent action', 'Updated'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{performance.map((item) => { const variance = item.largest_material_variance as Record<string, unknown> | null; return <TableRow key={item.performance_id} className="cursor-pointer" onClick={() => navigateWorkspace(firmIntelligenceRecordPath('outcome_comparison', item.performance_id))}><TableCell className="px-3 py-3 text-sm text-foreground">{item.property_name}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.measurement_period)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.deal_name}</TableCell><TableCell className="px-3 py-3 text-xs">{assetClassLabel(item.asset_class)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.performance_state)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(variance)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(String(variance?.direction || '—'))}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.actual_data_cutoff)}</TableCell><TableCell className="px-3 py-3 text-xs">—</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.updated_at)}</TableCell></TableRow>; })}</TableBody></Table></div>;
}

function DetailHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string | null; action?: React.ReactNode }) { return <header className="border-b border-border pb-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase text-muted-foreground">{eyebrow}</p><h1 className="mt-2 text-2xl text-foreground">{title}</h1>{subtitle && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{subtitle}</p>}</div>{action}</div></header>; }

function DetailValue({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>; }

function StandardDetail({ standard, members }: { standard: FirmStandardDetailContract; members: Array<{ user_id: string; name: string; email: string }> }) {
  return <Screen><DetailHeader eyebrow="Standard" title={standard.name} subtitle={standard.description} /><div className="mt-5 grid gap-4 border-y border-border py-4 sm:grid-cols-2 lg:grid-cols-5"><DetailValue label="Workspace" value={standard.workspace_name} /><DetailValue label="Status" value={productFieldLabel(standard.status)} /><DetailValue label="Version" value={`v${standard.version}`} /><DetailValue label="Effective from" value={formatProductDate(standard.effective_from)} /><DetailValue label="Effective to" value={formatProductDate(standard.effective_to)} /></div><div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]"><div><RecordSection title="Scope" value={standard.scope} /><section className="mt-6"><h2 className="mb-3 text-sm text-foreground">Rules</h2><Table><TableHeader><TableRow>{['Code', 'Rule', 'Category', 'Rule type', 'Severity', 'Requirement', 'Exception permitted', 'Required authority', 'Position'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{standard.rules.map((rule) => <TableRow key={rule.policy_rule_id}><TableCell className="px-3 py-3 text-xs">{rule.rule_code}</TableCell><TableCell className="px-3 py-3"><span className="text-sm text-foreground">{rule.title}</span><span className="mt-1 block text-xs text-muted-foreground">{rule.description}</span></TableCell><TableCell className="px-3 py-3 text-xs">{rule.category}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(rule.rule_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(rule.severity)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(rule.definition)}</TableCell><TableCell className="px-3 py-3 text-xs">{rule.exception_permitted ? 'Permitted' : 'Not permitted'}</TableCell><TableCell className="px-3 py-3 text-xs">{rule.required_approval_role || '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{rule.position}</TableCell></TableRow>)}</TableBody></Table></section></div><RecordSection title="Version history" value={{ version: standard.version, status: standard.status, effective_from: standard.effective_from, effective_to: standard.effective_to, change_summary: standard.change_summary, activated_by: memberName(standard.activated_by_user_id, members) }} /></div></Screen>;
}

function PrecedentDetail({ precedent, members }: { precedent: DealPrecedentDetailContract; members: Array<{ user_id: string; name: string; email: string }> }) {
  return <Screen><DetailHeader eyebrow="Deal Precedent" title={precedent.deal_name} subtitle={precedent.subject} action={<button type="button" onClick={() => navigateWorkspace(dealPath(precedent.deal_id))} className="ui-control-copy inline-flex items-center gap-1.5 bg-muted px-3 py-2 text-foreground">Open Deal<ExternalLink className="h-3.5 w-3.5" /></button>} /><div className="mt-6 grid gap-6 lg:grid-cols-2"><RecordSection title="Transaction context" value={precedent.transaction_context} /><RecordSection title="Decision" value={{ recommendation: precedent.recommendation, decision: precedent.decision, rationale: precedent.rationale, conditions: precedent.material_conditions, decided_by: memberName(precedent.decided_by_user_id, members), decision_date: precedent.decided_at }} /><RecordSection title="Authority" value={precedent.authority} /><RecordSection title="Approved analysis" value={precedent.approved_analysis || { status: 'Not recorded' }} /><RecordSection title="Accepted Work" value={precedent.accepted_work} /><RecordSection title="Accepted outputs" value={precedent.accepted_outputs} /><RecordSection title="Material findings" value={precedent.material_findings} /><RecordSection title="Supporting evidence" value={precedent.supporting_evidence} />{precedent.outcome && <RecordSection title="Outcome" value={precedent.outcome} />}</div></Screen>;
}

function PerformanceDetail({ performance }: { performance: PerformanceLearningDetailContract }) {
  return <Screen><DetailHeader eyebrow="Performance Learning" title={performance.property_name} subtitle={`${performance.deal_name} · ${productFieldLabel(performance.performance_state)}`} action={<button type="button" onClick={() => navigateWorkspace(dealPath(performance.deal_id))} className="ui-control-copy inline-flex items-center gap-1.5 bg-muted px-3 py-2 text-foreground">Open Deal<ExternalLink className="h-3.5 w-3.5" /></button>} /><div className="mt-6 grid gap-6 lg:grid-cols-2"><RecordSection title="Measurement period" value={performance.measurement_period} /><RecordSection title="Accepted case" value={performance.accepted_case} /><ComparisonTable comparison={performance.comparison as Record<string, unknown>} /><RecordSection title="Material drivers" value={performance.material_drivers} /><RecordSection title="Original decision" value={performance.original_decision} />{performance.subsequent_action && <RecordSection title="Subsequent action" value={performance.subsequent_action} />}{performance.standard_candidates.length > 0 && <RecordSection title="Standard candidates" value={performance.standard_candidates} />}<RecordSection title="Provenance" value={performance.provenance} /></div></Screen>;
}

function ComparisonTable({ comparison }: { comparison: Record<string, unknown> }) {
  const metrics = comparison.metrics && typeof comparison.metrics === 'object'
    ? comparison.metrics as Record<string, unknown>
    : {};
  const rows = Object.entries(metrics).flatMap(([metric, metricValue]) => {
    if (!metricValue || typeof metricValue !== 'object') return [];
    const values = metricValue as Record<string, unknown>;
    return Object.entries(values).flatMap(([baseline, baselineValue]) => {
      if (baseline === 'actual' || !baselineValue || typeof baselineValue !== 'object') return [];
      const value = baselineValue as Record<string, unknown>;
      return [{ metric, baseline, actual: values.actual, expected: value.value, variance: value.variance, variance_pct: value.variance_pct, direction: value.direction, material: value.material_magnitude ?? value.material }];
    });
  });
  return <section className="lg:col-span-2"><h2 className="mb-3 text-sm text-foreground">Performance comparison</h2>{rows.length === 0 ? <p className="border-y border-border py-3 text-sm text-muted-foreground">No approved comparison has been established.</p> : <Table><TableHeader><TableRow>{['Metric', 'Baseline', 'Expected', 'Actual', 'Variance', 'Variance %', 'Direction', 'Material'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map((item) => <TableRow key={`${item.metric}-${item.baseline}`}><TableCell className="px-3 py-3 text-sm">{productFieldLabel(item.metric)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.baseline)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.expected)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.actual)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.variance)}</TableCell><TableCell className="px-3 py-3 text-xs">{typeof item.variance_pct === 'number' ? formatPercentage(item.variance_pct) : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(String(item.direction || 'neutral'))}</TableCell><TableCell className="px-3 py-3 text-xs">{item.material ? 'Material' : 'Within threshold'}</TableCell></TableRow>)}</TableBody></Table>}</section>;
}

function RecordSection({ title, value }: { title: string; value: unknown }) {
  const entries: Array<readonly [string, unknown]> = Array.isArray(value) ? value.map((item, index) => [String(index + 1), item] as const) : value && typeof value === 'object' ? Object.entries(value as Record<string, unknown>) : [['Value', value] as const];
  return <section><h2 className="mb-3 text-sm text-foreground">{title}</h2><dl className="divide-y divide-border border-y border-border text-sm">{entries.length > 0 ? entries.map(([key, item]) => <div key={key} className="flex items-start justify-between gap-5 py-2.5"><dt className="text-muted-foreground">{/^\d+$/.test(key) ? `Item ${key}` : productFieldLabel(key)}</dt><dd className="max-w-[65%] break-words text-right text-foreground">{valueLabel(item)}</dd></div>) : <div className="py-3 text-muted-foreground">Not established.</div>}</dl></section>;
}

function Pagination({ offset, count, total, hasMore, onOffset }: { offset: number; count: number; total: number; hasMore: boolean; onOffset: React.Dispatch<React.SetStateAction<number>> }) { return <div className="mt-4 flex items-center justify-between border-t border-border py-3 text-xs text-muted-foreground"><span>{total ? `${offset + 1}–${Math.min(total, offset + count)} of ${total}` : '0'}</span><div className="flex gap-2"><button type="button" disabled={offset === 0} onClick={() => onOffset((current) => Math.max(0, current - PAGE_SIZE))} className="ui-control-copy px-2 py-1 disabled:opacity-40">Previous</button><button type="button" disabled={!hasMore} onClick={() => onOffset((current) => current + PAGE_SIZE)} className="ui-control-copy px-2 py-1 disabled:opacity-40">Next</button></div></div>; }

export default FirmIntelligence;
