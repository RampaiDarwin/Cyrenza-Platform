import { useEffect, useState } from 'react';
import {
  creApi,
  type DealDocument,
  type UnderwritingRun,
} from '@/lib/api/cre';
import {
  propertyPerformanceApi,
  type PropertyAssetEvent,
  type PropertyCovenant,
  type PropertyMilestone,
  type PropertyPerformancePeriod,
  type PropertySurveillanceReview,
} from '@/lib/api';
import { notify } from '@/lib/notify';
import { formatProductDate, productFieldLabel } from '@/lib/product-language';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';

export function PropertyPerformanceManager({
  propertyId,
  dealId,
  onChanged,
}: {
  propertyId: string;
  dealId: string;
  onChanged?: () => void;
}) {
  const [periods, setPeriods] = useState<PropertyPerformancePeriod[]>([]);
  const [covenants, setCovenants] = useState<PropertyCovenant[]>([]);
  const [events, setEvents] = useState<PropertyAssetEvent[]>([]);
  const [milestones, setMilestones] = useState<PropertyMilestone[]>([]);
  const [surveillance, setSurveillance] = useState<PropertySurveillanceReview[]>([]);
  const [runs, setRuns] = useState<UnderwritingRun[]>([]);
  const [documents, setDocuments] = useState<DealDocument[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [periodType, setPeriodType] = useState<'monthly' | 'quarterly' | 'annual' | 'trailing_twelve_months'>('monthly');
  const [metricName, setMetricName] = useState('noi');
  const [metricValue, setMetricValue] = useState('');
  const [sourceDocumentId, setSourceDocumentId] = useState('');
  const [covenantName, setCovenantName] = useState('');
  const [covenantMetric, setCovenantMetric] = useState('actual_metrics.dscr');
  const [covenantOperator, setCovenantOperator] = useState<'gt' | 'gte' | 'lt' | 'lte' | 'eq'>('gte');
  const [covenantThreshold, setCovenantThreshold] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState<'lease' | 'tenant' | 'capital' | 'valuation' | 'financing' | 'physical' | 'environmental' | 'legal' | 'insurance' | 'tax' | 'market'>('lease');
  const [milestoneName, setMilestoneName] = useState('');
  const [milestoneDate, setMilestoneDate] = useState('');
  const [milestoneCategory, setMilestoneCategory] = useState('business_plan');
  const [surveillancePeriodId, setSurveillancePeriodId] = useState('');
  const [baselineRunId, setBaselineRunId] = useState('');
  const [lifecycleReason, setLifecycleReason] = useState('');
  const [covenantTestSummary, setCovenantTestSummary] = useState('');

  const load = async () => {
    try {
      const [periodList, covenantList, eventList, milestoneList, surveillanceList, runList, documentList] = await Promise.all([
        propertyPerformanceApi.listPeriods(propertyId),
        propertyPerformanceApi.listCovenants(propertyId),
        propertyPerformanceApi.listAssetEvents(propertyId),
        propertyPerformanceApi.listMilestones(propertyId),
        propertyPerformanceApi.listSurveillance(propertyId),
        creApi.listUnderwritingRuns(dealId),
        creApi.listDocuments(dealId),
      ]);
      setPeriods(periodList);
      setCovenants(covenantList);
      setEvents(eventList);
      setMilestones(milestoneList);
      setSurveillance(surveillanceList);
      setRuns(runList.runs.filter((run) => run.status === 'completed' && run.review_status === 'approved'));
      setDocuments(documentList.documents);
      setSourceDocumentId((current) => current || documentList.documents[0]?.document_id || '');
      setSurveillancePeriodId((current) => current || periodList[0]?.performance_period_id || '');
      setBaselineRunId((current) => current || runList.runs.find((run) => run.status === 'completed' && run.review_status === 'approved')?.run_id || '');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'Property performance could not be loaded.');
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId, propertyId]);

  const sourceLinks = () => {
    const document = documents.find((item) => item.document_id === sourceDocumentId);
    return document ? {
      deal_document_id: document.document_id,
      vault_file_id: document.vault_file_id,
      filename: document.filename,
    } : {};
  };

  const mutate = async (operation: () => Promise<unknown>, success: string) => {
    setIsBusy(true);
    try {
      await operation();
      await load();
      onChanged?.();
      notify.success(success);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'Property performance could not be updated.');
    } finally {
      setIsBusy(false);
    }
  };

  const addPeriod = () => mutate(async () => {
    if (!periodStart || !periodEnd || !metricName.trim() || !Number.isFinite(Number(metricValue)) || !sourceDocumentId) throw new Error('Period dates, an actual metric, and source evidence are required.');
    await propertyPerformanceApi.createPeriod(propertyId, {
      period_start: periodStart,
      period_end: periodEnd,
      period_type: periodType,
      actual_metrics: { [metricName.trim()]: Number(metricValue) },
      source_links: sourceLinks(),
    });
    setMetricValue('');
  }, 'Property reporting period recorded');

  const addCovenant = () => mutate(async () => {
    if (covenantName.trim().length < 3 || !covenantMetric.trim() || !Number.isFinite(Number(covenantThreshold)) || !sourceDocumentId) throw new Error('Covenant terms and source evidence are required.');
    await propertyPerformanceApi.createCovenant(propertyId, {
      name: covenantName.trim(),
      covenant_type: 'financial',
      metric_path: covenantMetric.trim(),
      operator: covenantOperator,
      threshold: Number(covenantThreshold),
      effective_from: periodStart || new Date().toISOString().slice(0, 10),
      source_links: sourceLinks(),
    });
    setCovenantName('');
    setCovenantThreshold('');
  }, 'Covenant recorded');

  const addEvent = () => mutate(async () => {
    if (eventTitle.trim().length < 3 || eventDescription.trim().length < 3 || !eventDate) throw new Error('Event date, title, and description are required.');
    await propertyPerformanceApi.createAssetEvent(propertyId, {
      event_type: eventType,
      effective_date: eventDate,
      title: eventTitle.trim(),
      description: eventDescription.trim(),
      source_links: sourceLinks(),
    });
    setEventTitle('');
    setEventDescription('');
  }, 'Property event recorded');

  const addMilestone = () => mutate(async () => {
    if (milestoneName.trim().length < 3 || !milestoneDate) throw new Error('Milestone name and target date are required.');
    await propertyPerformanceApi.createMilestone(propertyId, {
      name: milestoneName.trim(),
      category: milestoneCategory.trim() || 'business_plan',
      target_date: milestoneDate,
      target: {},
      originating_deal_id: dealId,
      source_links: sourceLinks(),
    });
    setMilestoneName('');
  }, 'Business-plan milestone recorded');

  const runSurveillance = () => mutate(async () => {
    if (!surveillancePeriodId || !baselineRunId) throw new Error('Choose a reporting period and approved baseline Analysis.');
    await propertyPerformanceApi.runSurveillance(propertyId, {
      performance_period_id: surveillancePeriodId,
      baseline_deal_id: dealId,
      baseline_underwriting_run_id: baselineRunId,
    });
  }, 'Surveillance review completed');

  const approvePeriod = (period: PropertyPerformancePeriod) => mutate(
    () => propertyPerformanceApi.approvePeriod(propertyId, period.performance_period_id),
    'Property reporting period approved',
  );

  const testCovenants = (period: PropertyPerformancePeriod) => mutate(async () => {
    const results = await propertyPerformanceApi.testCovenants(propertyId, period.performance_period_id);
    const failures = results.filter((result) => result.status !== 'passed').length;
    setCovenantTestSummary(`${results.length} tested${failures ? ` · ${failures} require attention` : ' · all passed'}`);
  }, 'Covenant testing recorded');

  const updateMilestone = (milestone: PropertyMilestone, status: 'pending' | 'on_track' | 'at_risk' | 'completed' | 'missed') => mutate(
    () => propertyPerformanceApi.updateMilestone(propertyId, milestone.milestone_id, {
      status,
      actual: milestone.actual,
      source_links: sourceLinks(),
    }),
    'Business-plan milestone updated',
  );

  const latestPeriod = periods[0] ?? null;
  const latestReview = surveillance[0] ?? null;

  return (
    <div className="mt-5 space-y-6 border-t border-border pt-5">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <PerformanceCount label="Reporting periods" value={periods.length} />
        <PerformanceCount label="Covenants" value={covenants.length} />
        <PerformanceCount label="Business-plan milestones" value={milestones.length} />
        <PerformanceCount label="Asset events" value={events.length} />
      </div>

      {latestPeriod && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <div>
            <p className="text-sm text-foreground">Latest reporting period · {formatProductDate(latestPeriod.period_end)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{latestPeriod.period_type} · {latestPeriod.status}</p>
          </div>
          <div className="flex gap-2">
            {latestPeriod.status !== 'approved' && <button type="button" disabled={isBusy} onClick={() => void approvePeriod(latestPeriod)} className="ui-control-copy px-3 py-2 disabled:opacity-40">Approve period</button>}
            <button type="button" disabled={isBusy || covenants.length === 0} onClick={() => void testCovenants(latestPeriod)} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Test covenants</button>
          </div>
          {covenantTestSummary && <p className="w-full text-xs text-muted-foreground">{covenantTestSummary}</p>}
        </div>
      )}

      <label className="block max-w-md space-y-1">
        <span className="text-xs text-muted-foreground">Source evidence for new records</span>
        <Select value={sourceDocumentId} onValueChange={setSourceDocumentId}>
          <SelectTrigger className="h-9 border-0 bg-muted"><SelectValue placeholder="Select Deal source" /></SelectTrigger>
          <SelectContent>{documents.map((document) => <SelectItem key={document.document_id} value={document.document_id}>{document.filename}</SelectItem>)}</SelectContent>
        </Select>
      </label>

      <div className="grid gap-5 lg:grid-cols-2">
        <PerformanceForm title="Record actual performance">
          <div className="grid gap-2 sm:grid-cols-2"><input type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} className="h-9 bg-muted px-3 text-sm outline-none" /><input type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} className="h-9 bg-muted px-3 text-sm outline-none" /></div>
          <Select value={periodType} onValueChange={(value) => setPeriodType(value as typeof periodType)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem><SelectItem value="annual">Annual</SelectItem><SelectItem value="trailing_twelve_months">Trailing twelve months</SelectItem></SelectContent></Select>
          <div className="grid gap-2 sm:grid-cols-2"><input value={metricName} onChange={(event) => setMetricName(event.target.value)} placeholder="Metric, e.g. noi" className="h-9 bg-muted px-3 text-sm outline-none" /><input inputMode="decimal" value={metricValue} onChange={(event) => setMetricValue(event.target.value)} placeholder="Actual value" className="h-9 bg-muted px-3 text-sm outline-none" /></div>
          <button type="button" disabled={isBusy} onClick={() => void addPeriod()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Record period</button>
        </PerformanceForm>

        <PerformanceForm title="Record covenant">
          <input value={covenantName} onChange={(event) => setCovenantName(event.target.value)} placeholder="Covenant name" className="h-9 bg-muted px-3 text-sm outline-none" />
          <div className="grid gap-2 sm:grid-cols-[1fr_100px]"><input value={covenantMetric} onChange={(event) => setCovenantMetric(event.target.value)} placeholder="Metric path" className="h-9 bg-muted px-3 text-sm outline-none" /><Select value={covenantOperator} onValueChange={(value) => setCovenantOperator(value as typeof covenantOperator)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['gt', 'gte', 'lt', 'lte', 'eq'] as const).map((operator) => <SelectItem key={operator} value={operator}>{operator}</SelectItem>)}</SelectContent></Select></div>
          <input inputMode="decimal" value={covenantThreshold} onChange={(event) => setCovenantThreshold(event.target.value)} placeholder="Threshold" className="h-9 bg-muted px-3 text-sm outline-none" />
          <button type="button" disabled={isBusy} onClick={() => void addCovenant()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Add covenant</button>
        </PerformanceForm>

        <PerformanceForm title="Record material asset event">
          <div className="grid gap-2 sm:grid-cols-2"><Select value={eventType} onValueChange={(value) => setEventType(value as typeof eventType)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['lease', 'tenant', 'capital', 'valuation', 'financing', 'physical', 'environmental', 'legal', 'insurance', 'tax', 'market'] as const).map((type) => <SelectItem key={type} value={type}>{productFieldLabel(type)}</SelectItem>)}</SelectContent></Select><input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} className="h-9 bg-muted px-3 text-sm outline-none" /></div>
          <input value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder="Event title" className="h-9 bg-muted px-3 text-sm outline-none" />
          <textarea value={eventDescription} onChange={(event) => setEventDescription(event.target.value)} placeholder="What happened and why it matters" className="min-h-16 bg-muted px-3 py-2 text-sm outline-none" />
          <button type="button" disabled={isBusy} onClick={() => void addEvent()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Record event</button>
        </PerformanceForm>

        <PerformanceForm title="Record business-plan milestone">
          <input value={milestoneName} onChange={(event) => setMilestoneName(event.target.value)} placeholder="Milestone" className="h-9 bg-muted px-3 text-sm outline-none" />
          <div className="grid gap-2 sm:grid-cols-2"><input value={milestoneCategory} onChange={(event) => setMilestoneCategory(event.target.value)} placeholder="Category" className="h-9 bg-muted px-3 text-sm outline-none" /><input type="date" value={milestoneDate} onChange={(event) => setMilestoneDate(event.target.value)} className="h-9 bg-muted px-3 text-sm outline-none" /></div>
          <button type="button" disabled={isBusy} onClick={() => void addMilestone()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Add milestone</button>
        </PerformanceForm>
      </div>

      {milestones.length > 0 && (
        <div className="divide-y divide-border border-y border-border">
          {milestones.slice(0, 8).map((milestone) => (
            <div key={milestone.milestone_id} className="grid gap-3 py-3 sm:grid-cols-[1fr_180px] sm:items-center">
              <div><p className="text-sm text-foreground">{milestone.name}</p><p className="mt-1 text-xs text-muted-foreground">{productFieldLabel(milestone.category)} · due {formatProductDate(milestone.target_date)}</p></div>
              <Select value={milestone.status} onValueChange={(value) => void updateMilestone(milestone, value as 'pending' | 'on_track' | 'at_risk' | 'completed' | 'missed')} disabled={isBusy}>
                <SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger>
                <SelectContent>{(['pending', 'on_track', 'at_risk', 'completed', 'missed'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      )}

      <PerformanceForm title="Run surveillance against approved underwriting">
        <div className="grid gap-2 md:grid-cols-2"><Select value={surveillancePeriodId} onValueChange={setSurveillancePeriodId}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue placeholder="Reporting period" /></SelectTrigger><SelectContent>{periods.map((period) => <SelectItem key={period.performance_period_id} value={period.performance_period_id}>{period.period_type} · {formatProductDate(period.period_end)}</SelectItem>)}</SelectContent></Select><Select value={baselineRunId} onValueChange={setBaselineRunId}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue placeholder="Approved Analysis" /></SelectTrigger><SelectContent>{runs.map((run) => <SelectItem key={run.run_id} value={run.run_id}>{formatProductDate(run.created_at)} · {Object.keys(run.metrics).slice(0, 2).map((key) => productFieldLabel(key)).join(', ')}</SelectItem>)}</SelectContent></Select></div>
        <button type="button" disabled={isBusy || !surveillancePeriodId || !baselineRunId} onClick={() => void runSurveillance()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Run surveillance</button>
        {latestReview && <div className="border-t border-border pt-3 text-sm"><p className="text-foreground">{latestReview.requires_reunderwriting ? 'Re-underwriting required' : 'No re-underwriting trigger'}</p><p className="mt-1 text-xs text-muted-foreground">{latestReview.exceptions.length} exceptions · {latestReview.covenant_result_ids.length} covenant results · {latestReview.status}</p>{latestReview.requires_reunderwriting && !latestReview.triggered_deal_id && <div className="mt-3 flex gap-2"><input value={lifecycleReason} onChange={(event) => setLifecycleReason(event.target.value)} placeholder="Reason for opening the lifecycle Deal" className="h-9 flex-1 bg-muted px-3 text-sm outline-none" /><button type="button" disabled={isBusy || lifecycleReason.trim().length < 10} onClick={() => void mutate(() => propertyPerformanceApi.openLifecycleDeal(propertyId, latestReview.surveillance_review_id, { deal_type: (latestReview.recommended_deal_type === 'refinance' || latestReview.recommended_deal_type === 'workout' ? latestReview.recommended_deal_type : 'asset_review'), reason: lifecycleReason.trim() }), 'Lifecycle Deal opened')} className="ui-control-copy px-3 py-2 disabled:opacity-40">Open {productFieldLabel(latestReview.recommended_deal_type || 'asset_review')} Deal</button></div>}</div>}
      </PerformanceForm>
    </div>
  );
}

function PerformanceForm({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-2"><h3 className="text-xs uppercase text-muted-foreground">{title}</h3>{children}</section>;
}

function PerformanceCount({ label, value }: { label: string; value: number }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>;
}
