import { useEffect, useState } from 'react';
import {
  productionApi,
  type ProductionDeliverable,
  type ProductionVersionDetail,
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

export function DealProfessionalWork({ dealId }: { dealId: string }) {
  const [deliverables, setDeliverables] = useState<ProductionDeliverable[]>([]);
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ProductionVersionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [acceptanceDecision, setAcceptanceDecision] = useState<'accepted' | 'accepted_with_exceptions' | 'returned' | 'rejected'>('accepted');
  const [acceptanceRole, setAcceptanceRole] = useState('Deal reviewer');
  const [note, setNote] = useState('');
  const [findingTitle, setFindingTitle] = useState('');
  const [findingDescription, setFindingDescription] = useState('');
  const [findingSeverity, setFindingSeverity] = useState<'t0' | 't1' | 't2' | 't3' | 't4'>('t2');
  const [resolution, setResolution] = useState('');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [evaluationType, setEvaluationType] = useState<'source_integrity' | 'cre_structure' | 'calculation_integrity' | 'policy_compliance' | 'professional_judgment' | 'deliverable_consistency'>('professional_judgment');
  const [evaluationStatus, setEvaluationStatus] = useState<'passed' | 'failed' | 'requires_evidence' | 'requires_exception_approval' | 'not_evaluated'>('passed');
  const [evaluationSummary, setEvaluationSummary] = useState('');
  const [correctionTarget, setCorrectionTarget] = useState('');
  const [correctionPrevious, setCorrectionPrevious] = useState('');
  const [correctionValue, setCorrectionValue] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctionRootCause, setCorrectionRootCause] = useState('');
  const [correctionPrevention, setCorrectionPrevention] = useState('');

  const selectedDeliverable = deliverables.find((item) => item.deliverable_id === selectedDeliverableId) ?? null;

  const loadDeliverables = async () => {
    setIsLoading(true);
    try {
      const response = await productionApi.listDeliverables(dealId);
      setDeliverables(response.deliverables);
      setSelectedDeliverableId((current) => current ?? response.deliverables[0]?.deliverable_id ?? null);
    } catch {
      setDeliverables([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLatestVersion = async (deliverableId: string) => {
    try {
      const versions = await productionApi.listVersions(dealId, deliverableId);
      const latest = [...versions.versions].sort((left, right) => right.version - left.version)[0];
      if (!latest) {
        setDetail(null);
        return;
      }
      setDetail(await productionApi.getVersion(dealId, deliverableId, latest.deliverable_version_id));
    } catch {
      setDetail(null);
    }
  };

  useEffect(() => {
    void loadDeliverables();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId]);

  useEffect(() => {
    if (!selectedDeliverableId) {
      setDetail(null);
      return;
    }
    void loadLatestVersion(selectedDeliverableId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeliverableId]);

  const refresh = async () => {
    if (selectedDeliverableId) await loadLatestVersion(selectedDeliverableId);
    await loadDeliverables();
  };

  const decideAcceptance = async () => {
    if (!selectedDeliverableId || !detail || note.trim().length < 3 || acceptanceRole.trim().length < 2) return;
    setIsBusy(true);
    try {
      await productionApi.decideAcceptance(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        {
          decision: acceptanceDecision,
          note: note.trim(),
          accepted_by_role: acceptanceRole.trim(),
        },
      );
      setNote('');
      await refresh();
      notify.success('Professional work decision recorded');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The acceptance decision could not be recorded.');
    } finally {
      setIsBusy(false);
    }
  };

  const startReview = async () => {
    if (!selectedDeliverableId || !detail || acceptanceRole.trim().length < 2) return;
    setIsBusy(true);
    try {
      await productionApi.startReview(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        {
          review_layer: 'analyst',
          reviewer_party: 'customer',
          reviewer_role: acceptanceRole.trim(),
        },
      );
      await refresh();
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The review session could not be started.');
    } finally {
      setIsBusy(false);
    }
  };

  const completeReview = async (reviewId: string) => {
    if (!selectedDeliverableId || !detail) return;
    setIsBusy(true);
    try {
      await productionApi.actOnReview(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        reviewId,
        { action: 'complete', result: 'passed', review_note: note.trim() || null },
      );
      setNote('');
      await refresh();
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The review session could not be completed.');
    } finally {
      setIsBusy(false);
    }
  };

  const addFinding = async () => {
    if (!selectedDeliverableId || !detail || findingTitle.trim().length < 3 || findingDescription.trim().length < 3) return;
    setIsBusy(true);
    try {
      await productionApi.addFinding(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        {
          severity: findingSeverity,
          category: 'professional_review',
          title: findingTitle.trim(),
          description: findingDescription.trim(),
          detected_by: 'customer_reviewer',
        },
      );
      setFindingTitle('');
      setFindingDescription('');
      await refresh();
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The finding could not be recorded.');
    } finally {
      setIsBusy(false);
    }
  };

  const resolveFinding = async () => {
    if (!selectedDeliverableId || !detail || !selectedFindingId || resolution.trim().length < 3) return;
    setIsBusy(true);
    try {
      await productionApi.resolveFinding(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        selectedFindingId,
        { status: 'resolved', resolution: resolution.trim() },
      );
      setSelectedFindingId(null);
      setResolution('');
      await refresh();
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The finding could not be resolved.');
    } finally {
      setIsBusy(false);
    }
  };

  const startEvaluation = async () => {
    if (!selectedDeliverableId || !detail) return;
    setIsBusy(true);
    try {
      await productionApi.startEvaluation(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        { evaluation_type: evaluationType, evaluator_type: 'human' },
      );
      await refresh();
      notify.success('Professional evaluation started');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The evaluation could not be started.');
    } finally {
      setIsBusy(false);
    }
  };

  const completeEvaluation = async (evaluationId: string) => {
    if (!selectedDeliverableId || !detail || evaluationSummary.trim().length < 3) return;
    setIsBusy(true);
    try {
      await productionApi.completeEvaluation(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        evaluationId,
        { status: evaluationStatus, summary: evaluationSummary.trim(), metrics: {} },
      );
      setEvaluationSummary('');
      await refresh();
      notify.success('Professional evaluation completed');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The evaluation could not be completed.');
    } finally {
      setIsBusy(false);
    }
  };

  const addCorrection = async () => {
    if (!selectedDeliverableId || !detail || correctionTarget.trim().length < 2 || correctionReason.trim().length < 3) return;
    setIsBusy(true);
    try {
      await productionApi.addCorrection(
        dealId,
        selectedDeliverableId,
        detail.version.deliverable_version_id,
        {
          finding_id: selectedFindingId,
          target_type: 'deliverable_field',
          target_path: correctionTarget.trim(),
          previous_value: { value: correctionPrevious },
          corrected_value: { value: correctionValue },
          reason: correctionReason.trim(),
          root_cause: correctionRootCause.trim() || null,
          prevention_candidate: correctionPrevention.trim() || null,
        },
      );
      setCorrectionTarget('');
      setCorrectionPrevious('');
      setCorrectionValue('');
      setCorrectionReason('');
      setCorrectionRootCause('');
      setCorrectionPrevention('');
      await refresh();
      notify.success('Professional correction recorded');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The correction could not be recorded.');
    } finally {
      setIsBusy(false);
    }
  };

  if (isLoading) return <section className="border-t border-border pt-6 text-sm text-muted-foreground">Loading professional deliverables…</section>;
  if (deliverables.length === 0) return null;

  const openReview = detail?.review_sessions.find((review) => review.status === 'active' || review.status === 'paused');
  const runningEvaluation = detail?.evaluations.find((evaluation) => evaluation.status === 'running');

  return (
    <section className="border-t border-border pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm text-foreground">Professional deliverables</h2>
          <p className="mt-1 text-xs text-muted-foreground">The accepted version, evaluation record, review effort, findings, and responsibility boundary.</p>
        </div>
        <Select value={selectedDeliverableId || ''} onValueChange={setSelectedDeliverableId}>
          <SelectTrigger className="h-9 w-72 border-0 bg-muted"><SelectValue /></SelectTrigger>
          <SelectContent>{deliverables.map((deliverable) => <SelectItem key={deliverable.deliverable_id} value={deliverable.deliverable_id}>{deliverable.title}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {selectedDeliverable && (
        <div className="mt-5 grid gap-5 border-y border-border py-5 md:grid-cols-3">
          <WorkLine label="Type" value={productFieldLabel(selectedDeliverable.deliverable_type)} />
          <WorkLine label="Status" value={selectedDeliverable.status} />
          <WorkLine label="Source cut-off" value={formatProductDate(selectedDeliverable.source_cutoff_at)} />
          <WorkLine label="Scope" value={Object.keys(selectedDeliverable.scope).length ? JSON.stringify(selectedDeliverable.scope) : 'As stated in the deliverable'} />
          <WorkLine label="Exclusions" value={selectedDeliverable.exclusions.join(' · ') || 'None recorded'} />
          <WorkLine label="Acceptance tests" value={selectedDeliverable.acceptance_requirements.map((requirement) => productFieldLabel(requirement)).join(' · ')} />
        </div>
      )}

      {detail && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <WorkLine label="Version" value={`v${detail.version.version} · ${detail.version.status}`} />
            <WorkLine label="Evaluations" value={String(detail.evaluations.length)} />
            <WorkLine label="Open findings" value={String(detail.findings.filter((finding) => finding.status === 'open').length)} />
            <WorkLine label="Review sessions" value={String(detail.review_sessions.length)} />
          </div>

          {detail.evaluations.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {detail.evaluations.map((evaluation) => (
                <div key={evaluation.evaluation_id} className="flex items-start justify-between gap-4 py-3">
                  <div><p className="text-sm text-foreground">{productFieldLabel(evaluation.evaluation_type)}</p><p className="mt-1 text-xs text-muted-foreground">{productFieldLabel(evaluation.evaluator_type)} · {evaluation.summary || 'In progress'}</p></div>
                  <span className="text-xs text-muted-foreground">{productFieldLabel(evaluation.status)}</span>
                </div>
              ))}
            </div>
          )}

          {detail.findings.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {detail.findings.map((finding) => (
                <button key={finding.finding_id} type="button" onClick={() => setSelectedFindingId(finding.finding_id)} className="flex w-full items-center justify-between gap-4 py-3 text-left">
                  <span><span className="block text-sm text-foreground">{finding.title}</span><span className="mt-1 block text-xs text-muted-foreground">{finding.severity.toUpperCase()} · {finding.category} · {finding.detected_by}</span></span>
                  <span className="text-xs text-muted-foreground">{finding.status}</span>
                </button>
              ))}
            </div>
          )}

          {selectedFindingId && (
            <div className="mt-4 flex gap-2"><input value={resolution} onChange={(event) => setResolution(event.target.value)} placeholder="Finding resolution" className="h-9 flex-1 bg-muted px-3 text-sm outline-none" /><button type="button" disabled={isBusy || resolution.trim().length < 3} onClick={() => void resolveFinding()} className="ui-control-copy bg-foreground px-3 text-background disabled:opacity-40">Resolve</button></div>
          )}

          {detail.capabilities.can_review && (
            <div className="mt-5 grid gap-3 border-y border-border py-5 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs uppercase text-muted-foreground">Human review</p>
                <input value={acceptanceRole} onChange={(event) => setAcceptanceRole(event.target.value)} placeholder="Reviewer role" className="h-9 w-full bg-muted px-3 text-sm outline-none" />
                <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Review or acceptance note" className="min-h-20 w-full bg-muted px-3 py-2 text-sm outline-none" />
                {openReview ? <button type="button" disabled={isBusy} onClick={() => void completeReview(openReview.review_session_id)} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Complete review</button> : <button type="button" disabled={isBusy || acceptanceRole.trim().length < 2} onClick={() => void startReview()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Start review</button>}
              </div>
              <div className="space-y-2">
                <p className="text-xs uppercase text-muted-foreground">Record finding</p>
                <div className="grid gap-2 sm:grid-cols-[120px_1fr]">
                  <Select value={findingSeverity} onValueChange={(value) => setFindingSeverity(value as typeof findingSeverity)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['t0', 't1', 't2', 't3', 't4'] as const).map((severity) => <SelectItem key={severity} value={severity}>{severity.toUpperCase()}</SelectItem>)}</SelectContent></Select>
                  <input value={findingTitle} onChange={(event) => setFindingTitle(event.target.value)} placeholder="Finding title" className="h-9 bg-muted px-3 text-sm outline-none" />
                </div>
                <textarea value={findingDescription} onChange={(event) => setFindingDescription(event.target.value)} placeholder="What is wrong and why it matters" className="min-h-20 w-full bg-muted px-3 py-2 text-sm outline-none" />
                <button type="button" disabled={isBusy || findingTitle.trim().length < 3 || findingDescription.trim().length < 3} onClick={() => void addFinding()} className="ui-control-copy px-3 py-2 disabled:opacity-40">Add finding</button>
              </div>
            </div>
          )}

          {detail.capabilities.can_edit && (
            <div className="mt-5 grid gap-5 border-y border-border py-5 lg:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs uppercase text-muted-foreground">Acceptance evaluation</p>
                <Select value={evaluationType} onValueChange={(value) => setEvaluationType(value as typeof evaluationType)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['source_integrity', 'cre_structure', 'calculation_integrity', 'policy_compliance', 'professional_judgment', 'deliverable_consistency'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select>
                {runningEvaluation ? <><Select value={evaluationStatus} onValueChange={(value) => setEvaluationStatus(value as typeof evaluationStatus)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['passed', 'failed', 'requires_evidence', 'requires_exception_approval', 'not_evaluated'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select><textarea value={evaluationSummary} onChange={(event) => setEvaluationSummary(event.target.value)} placeholder="Evaluation conclusion" className="min-h-20 w-full bg-muted px-3 py-2 text-sm outline-none" /><button type="button" disabled={isBusy || evaluationSummary.trim().length < 3} onClick={() => void completeEvaluation(runningEvaluation.evaluation_id)} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Complete evaluation</button></> : <button type="button" disabled={isBusy} onClick={() => void startEvaluation()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Start evaluation</button>}
              </div>
              <div className="space-y-2">
                <p className="text-xs uppercase text-muted-foreground">Record correction</p>
                <input value={correctionTarget} onChange={(event) => setCorrectionTarget(event.target.value)} placeholder="Affected field, cell, calculation, or conclusion" className="h-9 w-full bg-muted px-3 text-sm outline-none" />
                <div className="grid gap-2 sm:grid-cols-2"><input value={correctionPrevious} onChange={(event) => setCorrectionPrevious(event.target.value)} placeholder="Previous value" className="h-9 bg-muted px-3 text-sm outline-none" /><input value={correctionValue} onChange={(event) => setCorrectionValue(event.target.value)} placeholder="Corrected value" className="h-9 bg-muted px-3 text-sm outline-none" /></div>
                <textarea value={correctionReason} onChange={(event) => setCorrectionReason(event.target.value)} placeholder="Why the correction was required" className="min-h-16 w-full bg-muted px-3 py-2 text-sm outline-none" />
                <div className="grid gap-2 sm:grid-cols-2"><input value={correctionRootCause} onChange={(event) => setCorrectionRootCause(event.target.value)} placeholder="Root cause" className="h-9 bg-muted px-3 text-sm outline-none" /><input value={correctionPrevention} onChange={(event) => setCorrectionPrevention(event.target.value)} placeholder="Prevention candidate" className="h-9 bg-muted px-3 text-sm outline-none" /></div>
                <button type="button" disabled={isBusy || correctionTarget.trim().length < 2 || correctionReason.trim().length < 3} onClick={() => void addCorrection()} className="ui-control-copy px-3 py-2 disabled:opacity-40">Record correction</button>
              </div>
            </div>
          )}

          {detail.corrections.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {detail.corrections.map((correction) => (
                <div key={correction.correction_id} className="py-3"><p className="text-sm text-foreground">{correction.target_path || correction.target_type}</p><p className="mt-1 text-xs text-muted-foreground">{correction.reason}{correction.root_cause ? ` · ${correction.root_cause}` : ''}</p></div>
              ))}
            </div>
          )}

          {detail.capabilities.can_accept && (
            <div className="mt-5 grid gap-3 sm:grid-cols-[240px_1fr_auto] sm:items-end">
              <label className="space-y-1"><span className="text-xs text-muted-foreground">Acceptance decision</span><Select value={acceptanceDecision} onValueChange={(value) => setAcceptanceDecision(value as typeof acceptanceDecision)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="accepted">Accept</SelectItem><SelectItem value="accepted_with_exceptions">Accept with exceptions</SelectItem><SelectItem value="returned">Return for correction</SelectItem><SelectItem value="rejected">Reject</SelectItem></SelectContent></Select></label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">Decision note</span><input value={note} onChange={(event) => setNote(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
              <button type="button" disabled={isBusy || note.trim().length < 3 || acceptanceRole.trim().length < 2} onClick={() => void decideAcceptance()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Record decision</button>
            </div>
          )}

          {detail.acceptances.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs uppercase text-muted-foreground">Accepted responsibility</p>
              <p className="mt-2 text-sm text-foreground">{detail.acceptances[0].decision} · {detail.acceptances[0].accepted_by_role}</p>
              <p className="mt-1 text-xs text-muted-foreground">{detail.acceptances[0].note}</p>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap bg-muted p-3 text-xs text-muted-foreground">{JSON.stringify(detail.acceptances[0].responsibility_manifest, null, 2)}</pre>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function WorkLine({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 break-words text-sm text-foreground">{value}</p></div>;
}
