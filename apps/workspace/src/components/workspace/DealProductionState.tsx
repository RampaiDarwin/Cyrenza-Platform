import { useEffect, useState } from 'react';
import {
  policyApi,
  productionApi,
  propertyPerformanceApi,
  type DealPolicyEvaluation,
  type DealPolicyException,
  type ProductionDeliverable,
  type PropertyPerformancePeriod,
  type PropertySurveillanceReview,
} from '@/lib/api';
import { formatProductDate, productFieldLabel } from '@/lib/product-language';
import { notify } from '@/lib/notify';
import { PropertyPerformanceManager } from './PropertyPerformanceManager';

export function DealProductionState({
  dealId,
  propertyId,
}: {
  dealId: string;
  propertyId?: string | null;
}) {
  const [deliverables, setDeliverables] = useState<ProductionDeliverable[]>([]);
  const [policyEvaluations, setPolicyEvaluations] = useState<DealPolicyEvaluation[]>([]);
  const [policyExceptions, setPolicyExceptions] = useState<DealPolicyException[]>([]);
  const [periods, setPeriods] = useState<PropertyPerformancePeriod[]>([]);
  const [surveillance, setSurveillance] = useState<PropertySurveillanceReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showPropertyWork, setShowPropertyWork] = useState(false);
  const [selectedExceptionTarget, setSelectedExceptionTarget] = useState<{ evaluationId: string; ruleId: string } | null>(null);
  const [exceptionRationale, setExceptionRationale] = useState('');
  const [exceptionDecisionNote, setExceptionDecisionNote] = useState('');
  const [isPolicyBusy, setIsPolicyBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setFailed(false);
    Promise.all([
      productionApi.listDeliverables(dealId),
      policyApi.listDealEvaluations(dealId),
      propertyId ? propertyPerformanceApi.listPeriods(propertyId) : Promise.resolve([]),
      propertyId ? propertyPerformanceApi.listSurveillance(propertyId) : Promise.resolve([]),
    ]).then(async ([production, policy, propertyPeriods, propertySurveillance]) => {
      const exceptionGroups = await Promise.all(
        policy.map((evaluation) => policyApi.listExceptions(dealId, evaluation.policy_evaluation_id)),
      );
      if (!mounted) return;
      setDeliverables(production.deliverables);
      setPolicyEvaluations(policy);
      setPolicyExceptions(exceptionGroups.flat());
      setPeriods(propertyPeriods);
      setSurveillance(propertySurveillance);
    }).catch(() => {
      if (mounted) setFailed(true);
    }).finally(() => {
      if (mounted) setIsLoading(false);
    });
    return () => { mounted = false; };
  }, [dealId, propertyId]);

  const refreshPolicy = async () => {
    const evaluations = await policyApi.listDealEvaluations(dealId);
    const exceptionGroups = await Promise.all(
      evaluations.map((evaluation) => policyApi.listExceptions(dealId, evaluation.policy_evaluation_id)),
    );
    setPolicyEvaluations(evaluations);
    setPolicyExceptions(exceptionGroups.flat());
  };

  const requestException = async () => {
    if (!selectedExceptionTarget || exceptionRationale.trim().length < 10) return;
    setIsPolicyBusy(true);
    try {
      await policyApi.requestException(dealId, selectedExceptionTarget.evaluationId, {
        policy_rule_id: selectedExceptionTarget.ruleId,
        rationale: exceptionRationale.trim(),
      });
      setSelectedExceptionTarget(null);
      setExceptionRationale('');
      await refreshPolicy();
      notify.success('Firm Policy exception requested');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The exception could not be requested.');
    } finally {
      setIsPolicyBusy(false);
    }
  };

  const decideException = async (exception: DealPolicyException, decision: 'approved' | 'declined') => {
    if (exceptionDecisionNote.trim().length < 3) return;
    setIsPolicyBusy(true);
    try {
      await policyApi.decideException(
        dealId,
        exception.policy_evaluation_id,
        exception.policy_exception_id,
        { decision, note: exceptionDecisionNote.trim() },
      );
      setExceptionDecisionNote('');
      await refreshPolicy();
      notify.success(`Firm Policy exception ${decision}`);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The exception decision could not be recorded.');
    } finally {
      setIsPolicyBusy(false);
    }
  };

  if (isLoading) {
    return <section className="border border-border bg-card p-6 text-sm text-muted-foreground">Loading professional work…</section>;
  }
  if (failed) {
    return <section className="border border-border bg-card p-6 text-sm text-muted-foreground">Professional work state could not be loaded.</section>;
  }

  const latestPeriod = periods[0] ?? null;
  const latestSurveillance = surveillance[0] ?? null;
  const policyFailures = policyEvaluations.filter((evaluation) => evaluation.status !== 'passed');
  const acceptedDeliverables = deliverables.filter((deliverable) => deliverable.status === 'accepted');

  return (
    <section className="border border-border bg-card p-6">
      <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Professional work</h2>
      <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        <StateMetric
          label="Deliverables"
          value={deliverables.length === 0
            ? 'None yet'
            : `${acceptedDeliverables.length} accepted · ${deliverables.length} total`}
        />
        <StateMetric
          label="Firm policy"
          value={policyEvaluations.length === 0
            ? 'Not evaluated'
            : policyFailures.length === 0 ? 'Passed' : `${policyFailures.length} require attention`}
        />
        <StateMetric
          label="Property reporting"
          value={latestPeriod
            ? `${latestPeriod.period_type} to ${formatProductDate(latestPeriod.period_end)}`
            : 'No actuals recorded'}
        />
        <StateMetric
          label="Surveillance"
          value={latestSurveillance
            ? latestSurveillance.requires_reunderwriting
              ? `Re-underwriting required${latestSurveillance.recommended_deal_type ? ` · ${productFieldLabel(latestSurveillance.recommended_deal_type)}` : ''}`
              : latestSurveillance.status
            : 'Not started'}
        />
      </div>

      {deliverables.length > 0 && (
        <div className="mt-5 divide-y divide-border border-y border-border">
          {deliverables.slice(0, 4).map((deliverable) => (
            <div key={deliverable.deliverable_id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm text-foreground">{deliverable.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{productFieldLabel(deliverable.deliverable_type)} · {deliverable.acceptance_requirements.length} acceptance requirements</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{deliverable.status}</span>
            </div>
          ))}
        </div>
      )}

      {policyEvaluations.length > 0 && (
        <div className="mt-5 space-y-4 border-t border-border pt-4">
          <p className="text-xs uppercase text-muted-foreground">Firm Policy results</p>
          {policyEvaluations.map((evaluation) => (
            <div key={evaluation.policy_evaluation_id} className="divide-y divide-border border-y border-border">
              {evaluation.results.map((result, index) => {
                const ruleId = typeof result.rule_id === 'string' ? result.rule_id : '';
                const status = typeof result.status === 'string' ? result.status : 'not evaluated';
                const exceptionPermitted = result.exception_permitted === true;
                const hasException = policyExceptions.some((item) => item.policy_evaluation_id === evaluation.policy_evaluation_id && item.policy_rule_id === ruleId);
                return (
                  <div key={`${evaluation.policy_evaluation_id}-${ruleId || index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div><p className="text-sm text-foreground">{typeof result.title === 'string' ? result.title : typeof result.rule_code === 'string' ? result.rule_code : 'Firm Policy rule'}</p><p className="mt-1 text-xs text-muted-foreground">{typeof result.message === 'string' ? result.message : productFieldLabel(status)}</p></div>
                    <div className="flex items-center gap-3"><span className="text-xs text-muted-foreground">{productFieldLabel(status)}</span>{exceptionPermitted && ['failed', 'requires_exception_approval'].includes(status) && !hasException && <button type="button" onClick={() => setSelectedExceptionTarget({ evaluationId: evaluation.policy_evaluation_id, ruleId })} className="ui-control-copy">Request exception</button>}</div>
                  </div>
                );
              })}
            </div>
          ))}
          {selectedExceptionTarget && <div className="flex gap-2"><input value={exceptionRationale} onChange={(event) => setExceptionRationale(event.target.value)} placeholder="Why this controlled exception is required" className="h-9 flex-1 bg-muted px-3 text-sm outline-none" /><button type="button" disabled={isPolicyBusy || exceptionRationale.trim().length < 10} onClick={() => void requestException()} className="ui-control-copy bg-foreground px-3 text-background disabled:opacity-40">Submit</button></div>}
          {policyExceptions.length > 0 && <div className="space-y-3"><p className="text-xs uppercase text-muted-foreground">Exception register</p>{policyExceptions.map((exception) => <div key={exception.policy_exception_id} className="border-y border-border py-3"><div className="flex items-start justify-between gap-4"><div><p className="text-sm text-foreground">{exception.rationale}</p><p className="mt-1 text-xs text-muted-foreground">{exception.status} · requested {formatProductDate(exception.created_at)}</p></div></div>{exception.status === 'pending' && <div className="mt-3 flex flex-wrap gap-2"><input value={exceptionDecisionNote} onChange={(event) => setExceptionDecisionNote(event.target.value)} placeholder="Decision note" className="h-9 min-w-64 flex-1 bg-muted px-3 text-sm outline-none" /><button type="button" disabled={isPolicyBusy || exceptionDecisionNote.trim().length < 3} onClick={() => void decideException(exception, 'approved')} className="ui-control-copy bg-foreground px-3 text-background disabled:opacity-40">Approve</button><button type="button" disabled={isPolicyBusy || exceptionDecisionNote.trim().length < 3} onClick={() => void decideException(exception, 'declined')} className="ui-control-copy px-3 disabled:opacity-40">Decline</button></div>}</div>)}</div>}
        </div>
      )}
      {propertyId && (
        <div className="mt-5 border-t border-border pt-4">
          <button type="button" onClick={() => setShowPropertyWork((current) => !current)} className="ui-control-copy text-muted-foreground">
            {showPropertyWork ? 'Close property performance' : 'Manage property performance'}
          </button>
          {showPropertyWork && (
            <PropertyPerformanceManager
              propertyId={propertyId}
              dealId={dealId}
              onChanged={() => {
                void Promise.all([
                  propertyPerformanceApi.listPeriods(propertyId).then(setPeriods),
                  propertyPerformanceApi.listSurveillance(propertyId).then(setSurveillance),
                ]);
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}

function StateMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">{value}</p>
    </div>
  );
}
