import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/forms/select';
import {
  creApi,
  type AnalysisRunDetailContract,
  type DealCapabilities,
  type UnderwritingInputField,
  type UnderwritingInputSchema,
  type UnderwritingRun,
  type UnderwritingRunRequest,
} from '@/lib/api/cre';
import type { ProductionDeliverable } from '@/lib/api/production';
import { downloadArtifact } from '@/lib/artifact-download';
import {
  formatFinancialValue,
  formatProductDate,
  formatProductNumber,
  productFieldLabel,
  underwritingReviewStatusLabel,
  underwritingRunStatusLabel,
} from '@/lib/product-language';
import { DealProfessionalWork } from './DealProfessionalWork';

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatProductNumber(value);
  if (Array.isArray(value)) return value.map(valueLabel).join(', ');
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${productFieldLabel(key)}: ${valueLabel(item)}`)
      .join(' · ');
  }
  return String(value);
}

function defaultInput(field: UnderwritingInputField): string {
  if (field.default === undefined || field.default === null) return '';
  const value = Number(field.default);
  return String(field.kind === 'percent' ? value * 100 : value);
}

function runErrorMessage(error: unknown): string {
  const response = (error as {
    response?: { data?: { detail?: { readiness?: { checks?: Array<{ passed: boolean; detail?: string }> } } } };
  }).response;
  const failed = response?.data?.detail?.readiness?.checks
    ?.filter((check) => !check.passed && check.detail)
    .map((check) => check.detail as string);
  return failed?.length
    ? failed.join(' ')
    : 'Analysis could not run. Check the required assumptions and reviewed Deal evidence.';
}

function AnalysisInput({
  field,
  value,
  currency,
  onChange,
}: {
  field: UnderwritingInputField;
  value: string;
  currency: string;
  onChange: (value: string) => void;
}) {
  const suffix = field.kind === 'percent'
    ? '%'
    : field.kind === 'years'
      ? 'years'
      : field.kind === 'money'
        ? currency
        : null;
  return (
    <label className="space-y-1">
      <span className="text-xs text-muted-foreground">
        {field.label}{field.required ? ' *' : ''}
      </span>
      <span className="flex h-9 items-center bg-muted">
        <input
          inputMode="decimal"
          required={field.required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={field.label}
          title={field.help_text ?? undefined}
          className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none"
        />
        {suffix && <span className="pr-3 text-xs text-muted-foreground">{suffix}</span>}
      </span>
    </label>
  );
}

function AnalysisFact({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>; }

function AnalysisRecord({ title, value }: { title: string; value: Record<string, unknown> }) { return <section><h4 className="mb-2 text-sm text-foreground">{title}</h4><dl className="divide-y divide-border border-y border-border">{Object.entries(value).length ? Object.entries(value).map(([key, item]) => <div key={key} className="flex items-start justify-between gap-4 py-2.5"><dt className="text-xs text-muted-foreground">{productFieldLabel(key)}</dt><dd className="max-w-[65%] text-right text-xs text-foreground">{valueLabel(item)}</dd></div>) : <div className="py-3 text-xs text-muted-foreground">Not established.</div>}</dl></section>; }

function AnalysisRuns({
  dealId,
  runs,
  schema,
  currency,
  capabilities,
  onRefresh,
}: {
  dealId: string;
  runs: AnalysisRunDetailContract[];
  schema: UnderwritingInputSchema;
  currency: string;
  capabilities?: DealCapabilities;
  onRefresh: () => Promise<unknown>;
}) {
  const [openingRunId, setOpeningRunId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showAdditional, setShowAdditional] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [reviewRunId, setReviewRunId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [selectedRunId, setSelectedRunId] = useState<string>('');

  useEffect(() => {
    setInputs(Object.fromEntries(schema.fields.map((field) => [field.name, defaultInput(field)])));
    setShowAdditional(false);
    setShowForm(false);
  }, [schema]);
  useEffect(() => {
    setSelectedRunId((current) => runs.some((item) => item.run.run_id === current) ? current : runs[0]?.run.run_id || '');
  }, [runs]);
  const selectedRun = runs.find((item) => item.run.run_id === selectedRunId) ?? runs[0];

  const openModel = async (run: UnderwritingRun) => {
    if (!run.model_artifact_id) return;
    setOpeningRunId(run.run_id);
    try {
      const detail = await creApi.getUnderwritingRun(dealId, run.run_id);
      if (detail.artifact) {
        await downloadArtifact({
          artifactId: detail.artifact.artifact_id,
          downloadUrl: detail.artifact.download_url || undefined,
          title: detail.artifact.title,
          format: detail.artifact.format,
        });
      }
    } finally {
      setOpeningRunId(null);
    }
  };

  const createRun = async () => {
    setIsRunning(true);
    setRunError(null);
    try {
      const body: Record<string, number> = {};
      for (const field of schema.fields) {
        const value = inputs[field.name]?.trim();
        if (!value) continue;
        const parsed = Number(value.replace(/,/g, ''));
        if (!Number.isFinite(parsed)) continue;
        body[field.name] = field.kind === 'percent' ? parsed / 100 : parsed;
      }
      await creApi.createUnderwritingRun(dealId, body as UnderwritingRunRequest);
      setShowForm(false);
      await onRefresh();
    } catch (error) {
      setRunError(runErrorMessage(error));
    } finally {
      setIsRunning(false);
    }
  };

  const reviewRun = async (run: UnderwritingRun, reviewStatus: 'approved' | 'rejected') => {
    if (reviewStatus === 'rejected' && reviewNote.trim().length < 10) return;
    setIsReviewing(true);
    try {
      await creApi.reviewUnderwritingRun(dealId, run.run_id, {
        review_status: reviewStatus,
        note: reviewNote.trim() || undefined,
      });
      setReviewRunId(null);
      setReviewNote('');
      await onRefresh();
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="text-sm text-foreground">{schema.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {schema.description} Uses the current reviewed Deal evidence.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">{runs.length > 0 && <Select value={selectedRunId} onValueChange={setSelectedRunId}><SelectTrigger aria-label="Analysis run" className="h-9 w-52 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{runs.map((item, index) => <SelectItem key={item.run.run_id} value={item.run.run_id}>{index === 0 ? 'Latest' : `Previous run ${index}`} · {formatProductDate(item.run.created_at)}</SelectItem>)}</SelectContent></Select>}{capabilities?.can_run_underwriting && !showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-2 text-background"
          >
            <Play className="h-3.5 w-3.5" />
            Run analysis
          </button>
        )}</div>
      </div>

      {showForm && (
        <div className="border-b border-border pb-5">
          <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
            {schema.fields.filter((field) => field.required).map((field) => (
              <AnalysisInput
                key={field.name}
                field={field}
                value={inputs[field.name] || ''}
                currency={currency}
                onChange={(value) => setInputs((current) => ({ ...current, [field.name]: value }))}
              />
            ))}
          </div>
          {schema.fields.some((field) => !field.required) && (
            <button
              type="button"
              onClick={() => setShowAdditional((current) => !current)}
              className="mt-4 text-xs text-muted-foreground hover:text-foreground"
            >
              {showAdditional ? 'Hide additional assumptions' : 'Additional assumptions'}
            </button>
          )}
          {showAdditional && (
            <div className="mt-3 grid max-w-3xl gap-3 sm:grid-cols-3">
              {schema.fields.filter((field) => !field.required).map((field) => (
                <AnalysisInput
                  key={field.name}
                  field={field}
                  value={inputs[field.name] || ''}
                  currency={currency}
                  onChange={(value) => setInputs((current) => ({ ...current, [field.name]: value }))}
                />
              ))}
            </div>
          )}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => void createRun()}
              className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40"
            >
              {isRunning ? 'Running…' : 'Run base and downside cases'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="ui-control-copy px-3 py-2 text-muted-foreground">
              Cancel
            </button>
          </div>
          {runError && <p className="mt-3 text-xs text-red-600">{runError}</p>}
        </div>
      )}

      {runs.length === 0 && !showForm ? (
        <EmptyState
          title="Analysis has not been run"
          description="The analysis will use admitted evidence and the assumptions shown here."
        />
      ) : selectedRun && (() => { const run = selectedRun.run; return (
        <div key={run.run_id} className="border-b border-border pb-5">
          <div className="mb-5 grid gap-4 border-y border-border py-4 sm:grid-cols-2 lg:grid-cols-4"><AnalysisFact label="Analysis type" value={schema.title} /><AnalysisFact label="Run status" value={underwritingRunStatusLabel(run.status)} /><AnalysisFact label="Review status" value={underwritingReviewStatusLabel(run.review_status)} /><AnalysisFact label="As-of date" value={formatProductDate(run.completed_at || run.created_at)} /><AnalysisFact label="Evidence cutoff" value={valueLabel(run.source_snapshot.evidence_cutoff || run.source_snapshot.cutoff_at)} /><AnalysisFact label="Stale state" value={run.readiness.stale ? 'Stale' : 'Current'} /><AnalysisFact label="Reviewed by" value={run.reviewed_by_user_id || 'Not reviewed'} /><AnalysisFact label="Reviewed at" value={formatProductDate(run.reviewed_at)} /></div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-foreground">{underwritingRunStatusLabel(run.status)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatProductDate(run.created_at)} · {underwritingReviewStatusLabel(run.review_status)}
              </p>
            </div>
            {run.model_artifact_id && (
              <button type="button" onClick={() => void openModel(run)} className="ui-control-copy text-muted-foreground hover:text-foreground">
                {openingRunId === run.run_id ? 'Opening…' : 'Open XLSX model'}
              </button>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            {Object.entries(run.metrics).slice(0, 8).map(([key, value]) => (
              <div key={key}>
                <p className="text-xs text-muted-foreground">{productFieldLabel(key)}</p>
                <p className="mt-1 text-sm text-foreground">
                  {key.includes('price') || key.includes('noi')
                    ? formatFinancialValue(value as string | number, currency)
                    : valueLabel(value)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2"><AnalysisRecord title="Admitted evidence" value={run.source_snapshot} /><AnalysisRecord title="Approved assumptions" value={run.assumptions} /><AnalysisRecord title="Firm Standards" value={{ evaluations: selectedRun.policy_evaluations?.length || 0, status: selectedRun.policy_evaluations?.map((evaluation) => evaluation.status) || [] }} /><AnalysisRecord title="Deterministic calculations" value={run.metrics} /></div>
          {selectedRun.scenarios.length > 0 && <section className="mt-6"><h4 className="mb-3 text-sm text-foreground">Scenario table</h4><Table><TableHeader><TableRow><TableHead className="h-auto px-3 py-2.5">Metric</TableHead>{selectedRun.scenarios.map((scenario) => <TableHead key={scenario.scenario_id} className="h-auto px-3 py-2.5">{productFieldLabel(scenario.scenario_name)}</TableHead>)}</TableRow></TableHeader><TableBody>{Array.from(new Set(selectedRun.scenarios.flatMap((scenario) => Object.keys(scenario.metrics)))).map((metric) => <TableRow key={metric}><TableCell className="px-3 py-3 text-xs text-foreground">{productFieldLabel(metric)}</TableCell>{selectedRun.scenarios.map((scenario) => <TableCell key={scenario.scenario_id} className="px-3 py-3 text-xs">{valueLabel(scenario.metrics[metric])}</TableCell>)}</TableRow>)}</TableBody></Table></section>}
          {(selectedRun.policy_evaluations?.length ?? 0) > 0 && <section className="mt-6"><h4 className="mb-3 text-sm text-foreground">Standard evaluations</h4><Table><TableHeader><TableRow>{['Standard', 'Result', 'Severity', 'Exception state', 'Required authority'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{selectedRun.policy_evaluations?.flatMap((evaluation) => evaluation.results.map((result, index) => { const item = result as Record<string, unknown>; return <TableRow key={`${evaluation.policy_evaluation_id}-${index}`}><TableCell className="px-3 py-3 text-xs">{String(item.standard || item.title || evaluation.policy_version_id)}</TableCell><TableCell className="px-3 py-3 text-xs">{String(item.result || item.status || evaluation.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.severity)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.exception_state)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.required_authority)}</TableCell></TableRow>; }))}</TableBody></Table></section>}
          {Object.keys(run.source_snapshot).length > 0 && <section className="mt-6"><h4 className="mb-3 text-sm text-foreground">Source lineage</h4><Table><TableHeader><TableRow>{['Input', 'Value', 'Evidence or assumption', 'Source', 'Calculation dependency'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{Object.entries(run.source_snapshot).map(([input, source]) => <TableRow key={input}><TableCell className="px-3 py-3 text-xs text-foreground">{productFieldLabel(input)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(run.assumptions[input] ?? run.metrics[input])}</TableCell><TableCell className="px-3 py-3 text-xs">Evidence</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(source)}</TableCell><TableCell className="px-3 py-3 text-xs">{run.metrics[input] !== undefined ? productFieldLabel(input) : '—'}</TableCell></TableRow>)}</TableBody></Table></section>}
          {run.warnings.length > 0 && (
            <p className="mt-4 text-xs text-muted-foreground">{run.warnings.join(' · ')}</p>
          )}
          {(run.production_deliverable_id || (run.policy_evaluation_ids?.length ?? 0) > 0) && (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
              <span>{run.production_deliverable_id ? 'Professional deliverable versioned' : 'No professional deliverable yet'}</span>
              <span>{(run.policy_evaluation_ids?.length ?? 0) > 0 ? `${run.policy_evaluation_ids?.length} Standard evaluations` : 'Standards not evaluated'}</span>
            </div>
          )}
          {capabilities?.can_review_underwriting && run.status === 'completed' && run.review_status === 'pending' && (
            <div className="mt-5 max-w-2xl border-t border-border pt-4">
              <textarea
                value={reviewRunId === run.run_id ? reviewNote : ''}
                onFocus={() => {
                  if (reviewRunId !== run.run_id) {
                    setReviewRunId(run.run_id);
                    setReviewNote('');
                  }
                }}
                onChange={(event) => {
                  setReviewRunId(run.run_id);
                  setReviewNote(event.target.value);
                }}
                placeholder="Review note"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex items-center gap-2">
                <button type="button" disabled={isReviewing} onClick={() => void reviewRun(run, 'approved')} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">
                  Approve analysis
                </button>
                <button type="button" disabled={isReviewing || reviewRunId !== run.run_id || reviewNote.trim().length < 10} onClick={() => void reviewRun(run, 'rejected')} className="ui-control-copy bg-muted px-3 py-2 text-muted-foreground disabled:opacity-40">
                  Return for correction
                </button>
              </div>
            </div>
          )}
        </div>
      ); })()}
    </section>
  );
}

export function DealAnalysis({
  dealId,
  runs,
  schema,
  deliverables,
  currency,
  capabilities,
  onRefresh,
}: {
  dealId: string;
  runs: AnalysisRunDetailContract[];
  schema: UnderwritingInputSchema;
  deliverables: ProductionDeliverable[];
  currency: string;
  capabilities?: DealCapabilities;
  onRefresh: () => Promise<unknown>;
}) {
  if (!capabilities?.underwriting_engine) {
    return (
      <EmptyState
        title="Analysis is not available yet"
        description={capabilities?.underwriting_unavailable_reason || 'The deterministic model for this assignment is not available.'}
      />
    );
  }

  return (
    <div className="space-y-7">
      <AnalysisRuns
        dealId={dealId}
        runs={runs}
        schema={schema}
        currency={currency}
        capabilities={capabilities}
        onRefresh={onRefresh}
      />
      <DealProfessionalWork dealId={dealId} deliverables={deliverables} />
    </div>
  );
}
