import { useEffect, useMemo, useState } from 'react';
import {
  artifactsApi,
  productionApi,
  type ProductionDeliverable,
  type ProductionVersion,
  type ProductionVersionDetail,
} from '@/lib/api';
import { downloadArtifact } from '@/lib/artifact-download';
import { notify } from '@/lib/notify';
import { formatProductDate, productFieldLabel } from '@/lib/product-language';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { SearchField } from '@/components/ui/forms/search-field';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { DocumentRenderer } from './DocumentRenderer';

export function DealProfessionalWork({
  dealId,
  deliverableIds,
  deliverables: loadedDeliverables,
}: {
  dealId: string;
  deliverableIds?: string[];
  deliverables?: ProductionDeliverable[];
}) {
  const [deliverables, setDeliverables] = useState<ProductionDeliverable[]>(loadedDeliverables ?? []);
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ProductionVersionDetail | null>(null);
  const [versions, setVersions] = useState<ProductionVersion[]>([]);
  const [artifactBlob, setArtifactBlob] = useState<Blob | null>(null);
  const [artifactError, setArtifactError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [reviewFilter, setReviewFilter] = useState('all');
  const [versionFilter, setVersionFilter] = useState('all');
  const [reviewerFilter, setReviewerFilter] = useState('all');
  const [professionalWorkFilter, setProfessionalWorkFilter] = useState('all');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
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
  const deliverableIdKey = deliverableIds?.join('\u0000') ?? null;

  const selectedDeliverable = deliverables.find((item) => item.deliverable_id === selectedDeliverableId) ?? null;
  const visibleDeliverables = useMemo(() => deliverables.filter((item) => {
    const query = search.trim().toLowerCase();
    if (query && ![item.title, item.deliverable_type, item.format || '', item.status].some((value) => value.toLowerCase().includes(query))) return false;
    if (typeFilter !== 'all' && item.deliverable_type !== typeFilter) return false;
    if (formatFilter !== 'all' && item.format !== formatFilter) return false;
    if (reviewFilter !== 'all' && item.review_state !== reviewFilter) return false;
    if (versionFilter !== 'all' && item.latest_version !== Number(versionFilter)) return false;
    if (reviewerFilter === 'unassigned' ? item.responsible_user_id : reviewerFilter !== 'all' && item.responsible_user_id !== reviewerFilter) return false;
    if (professionalWorkFilter !== 'all' && item.professional_work_id !== professionalWorkFilter) return false;
    if (createdFrom && item.created_at.slice(0, 10) < createdFrom) return false;
    if (createdTo && item.created_at.slice(0, 10) > createdTo) return false;
    return true;
  }), [createdFrom, createdTo, deliverables, formatFilter, professionalWorkFilter, reviewFilter, reviewerFilter, search, typeFilter, versionFilter]);
  const deliverableTypes = Array.from(new Set(deliverables.map((item) => item.deliverable_type)));
  const formats = Array.from(new Set(deliverables.map((item) => item.format).filter(Boolean))) as string[];
  const reviewStates = Array.from(new Set(deliverables.map((item) => item.review_state).filter(Boolean))) as string[];
  const versionsAvailable = Array.from(new Set(deliverables.map((item) => item.latest_version).filter((value): value is number => value !== null && value !== undefined))).map(String);
  const reviewers = Array.from(new Set(deliverables.map((item) => item.responsible_user_id).filter(Boolean))) as string[];
  const professionalWorkIds = Array.from(new Set(deliverables.map((item) => item.professional_work_id).filter(Boolean))) as string[];

  const loadDeliverables = async () => {
    setIsLoading(true);
    try {
      const response = await productionApi.listDeliverables(dealId);
      const visibleDeliverables = deliverableIds === undefined
        ? response.deliverables
        : response.deliverables.filter((item) => deliverableIds.includes(item.deliverable_id));
      setDeliverables(visibleDeliverables);
      setSelectedDeliverableId((current) => (
        visibleDeliverables.some((item) => item.deliverable_id === current)
          ? current
          : visibleDeliverables[0]?.deliverable_id ?? null
      ));
    } catch {
      setDeliverables([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLatestVersion = async (deliverableId: string) => {
    try {
      const versions = await productionApi.listVersions(dealId, deliverableId);
      setVersions(versions.versions);
      const latest = [...versions.versions].sort((left, right) => right.version - left.version)[0];
      if (!latest) {
        setDetail(null);
        return;
      }
      setDetail(await productionApi.getVersion(dealId, deliverableId, latest.deliverable_version_id));
    } catch {
      setDetail(null);
      setVersions([]);
    }
  };

  useEffect(() => {
    if (loadedDeliverables !== undefined) {
      setDeliverables(loadedDeliverables);
      setSelectedDeliverableId((current) => (
        loadedDeliverables.some((item) => item.deliverable_id === current)
          ? current
          : loadedDeliverables[0]?.deliverable_id ?? null
      ));
      setIsLoading(false);
      return;
    }
    void loadDeliverables();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId, deliverableIdKey, loadedDeliverables]);

  useEffect(() => {
    if (!selectedDeliverableId) {
      setDetail(null);
      return;
    }
    void loadLatestVersion(selectedDeliverableId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeliverableId]);

  useEffect(() => {
    const artifactId = detail?.version.artifact_id;
    if (!artifactId) { setArtifactBlob(null); setArtifactError(null); return; }
    let cancelled = false;
    setArtifactError(null);
    void artifactsApi.getViewBlob(artifactId).then((blob) => { if (!cancelled) setArtifactBlob(blob); }).catch((error: unknown) => { if (!cancelled) { setArtifactBlob(null); setArtifactError(error instanceof Error ? error.message : 'Preview unavailable'); } });
    return () => { cancelled = true; };
  }, [detail?.version.artifact_id]);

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
          review_layer: 'customer_acceptance',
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

  if (isLoading) return <section className="border-t border-border pt-6 text-sm text-muted-foreground">Loading work products…</section>;
  if (deliverables.length === 0) return null;

  const openReview = detail?.review_sessions.find((review) => review.status === 'active' || review.status === 'paused');
  const evaluationsRequiringAttention = detail?.evaluations.filter(
    (evaluation) => evaluation.status !== 'passed' && evaluation.status !== 'completed',
  ) ?? [];

  return (
    <section className="border-t border-border pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm text-foreground">Work product</h2>
          <p className="mt-1 text-xs text-muted-foreground">The current output, material review findings, and client acceptance.</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2"><SearchField aria-label="Search deliverables" placeholder="Search Work products" value={search} onChange={(event) => setSearch(event.target.value)} /><DeliverableSelect label="Deliverable type" value={typeFilter} onChange={setTypeFilter} items={deliverableTypes} /><DeliverableSelect label="Format" value={formatFilter} onChange={setFormatFilter} items={formats} /><DeliverableSelect label="Version" value={versionFilter} onChange={setVersionFilter} items={versionsAvailable} /><DeliverableSelect label="Reviewer" value={reviewerFilter} onChange={setReviewerFilter} items={reviewers} includeUnassigned /><DeliverableSelect label="Professional Work" value={professionalWorkFilter} onChange={setProfessionalWorkFilter} items={professionalWorkIds} /><DeliverableSelect label="Review state" value={reviewFilter} onChange={setReviewFilter} items={reviewStates} /><label className="flex h-9 items-center gap-2 bg-muted px-3 text-xs text-muted-foreground"><span>Created from</span><input type="date" value={createdFrom} onChange={(event) => setCreatedFrom(event.target.value)} className="bg-transparent text-foreground outline-none" /></label><label className="flex h-9 items-center gap-2 bg-muted px-3 text-xs text-muted-foreground"><span>Created to</span><input type="date" value={createdTo} onChange={(event) => setCreatedTo(event.target.value)} className="bg-transparent text-foreground outline-none" /></label></div>
      {visibleDeliverables.length > 0 && <Table className="mt-4 min-w-[980px]"><TableHeader><TableRow>{['Work product', 'Type', 'Format', 'Version', 'Production status', 'Review status', 'Reviewer', 'Acceptance', 'Created', 'Updated'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{visibleDeliverables.map((deliverable) => <TableRow key={deliverable.deliverable_id} className="cursor-pointer" onClick={() => setSelectedDeliverableId(deliverable.deliverable_id)}><TableCell className="px-3 py-3 text-sm text-foreground">{deliverable.title}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(deliverable.deliverable_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(deliverable.format || 'Not established')}</TableCell><TableCell className="px-3 py-3 text-xs">{deliverable.latest_version ? `v${deliverable.latest_version}` : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(deliverable.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(deliverable.review_state || 'Not started')}</TableCell><TableCell className="px-3 py-3 text-xs">{deliverable.responsible_user_id || 'Unassigned'}</TableCell><TableCell className="px-3 py-3 text-xs">{deliverable.accepted_by_user_id ? 'Accepted' : 'Pending'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(deliverable.created_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(deliverable.updated_at)}</TableCell></TableRow>)}</TableBody></Table>}

      {selectedDeliverable && (
        <div className="mt-5 grid gap-5 border-y border-border py-5 md:grid-cols-4">
          <WorkLine label="Title" value={selectedDeliverable.title} />
          <WorkLine label="Type" value={productFieldLabel(selectedDeliverable.deliverable_type)} />
          <WorkLine label="Format" value={productFieldLabel(selectedDeliverable.format || 'Not established')} />
          <WorkLine label="Current version" value={selectedDeliverable.latest_version ? `v${selectedDeliverable.latest_version}` : 'Not established'} />
          <WorkLine label="Source cut-off" value={formatProductDate(selectedDeliverable.source_cutoff_at)} />
          <WorkLine label="Production status" value={productFieldLabel(selectedDeliverable.status)} />
          <WorkLine label="Review status" value={productFieldLabel(selectedDeliverable.review_state || 'Not started')} />
          <WorkLine label="Acceptance status" value={selectedDeliverable.accepted_by_user_id ? 'Accepted' : 'Pending'} />
          <WorkLine label="Scope" value={recordSummary(selectedDeliverable.scope, 'As instructed')} />
          <WorkLine label="Exclusions" value={selectedDeliverable.exclusions.join(' · ') || 'None recorded'} />
          <WorkLine label="Acceptance tests" value={selectedDeliverable.acceptance_requirements.map((requirement) => productFieldLabel(requirement)).join(' · ')} />
        </div>
      )}

      {detail && (
        <>
          {detail.version.artifact_id && <section className="mt-5"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm text-foreground">Document</h3><div className="flex gap-2"><button type="button" onClick={() => void downloadArtifact({ artifactId: detail.version.artifact_id!, title: selectedDeliverable?.title || 'Work product', format: selectedDeliverable?.format || 'bin' })} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Download</button></div></div><div className="min-h-[420px] border border-border"><DocumentRenderer blob={artifactBlob} isLoading={!artifactBlob && !artifactError} error={artifactError} format={selectedDeliverable?.format} title={selectedDeliverable?.title} className="min-h-[420px]" /></div></section>}
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <WorkLine label="Version" value={`v${detail.version.version} · ${detail.version.status}`} />
            <WorkLine label="Checks" value={evaluationsRequiringAttention.length > 0 ? `${evaluationsRequiringAttention.length} require attention` : 'Complete'} />
            <WorkLine label="Open findings" value={String(detail.findings.filter((finding) => finding.status === 'open').length)} />
            <WorkLine label="Review sessions" value={String(detail.review_sessions.length)} />
          </div>

          {evaluationsRequiringAttention.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {evaluationsRequiringAttention.map((evaluation) => (
                <div key={evaluation.evaluation_id} className="flex items-start justify-between gap-4 py-3">
                  <div><p className="text-sm text-foreground">{productFieldLabel(evaluation.evaluation_type)}</p><p className="mt-1 text-xs text-muted-foreground">Professional check · {evaluation.summary || 'In progress'}</p></div>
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

          {detail.corrections.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {detail.corrections.map((correction) => (
                <div key={correction.correction_id} className="py-3"><p className="text-sm text-foreground">{correction.target_path || correction.target_type}</p><p className="mt-1 text-xs text-muted-foreground">{correction.reason}{correction.root_cause ? ` · ${correction.root_cause}` : ''}</p></div>
              ))}
            </div>
          )}

          <div className="mt-5 grid gap-6 lg:grid-cols-2"><ProductionRecord title="Claim-level evidence and source snapshot" value={detail.version.source_snapshot} /><ProductionRecord title="Responsibility manifest" value={selectedDeliverable?.responsibility_boundary || {}} /></div>

          {versions.length > 0 && <div className="mt-5"><p className="mb-2 text-xs uppercase text-muted-foreground">Version history</p><Table><TableHeader><TableRow>{['Version', 'Status', 'Change summary', 'Created by', 'Created'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{[...versions].sort((left, right) => right.version - left.version).map((version) => <TableRow key={version.deliverable_version_id}><TableCell className="px-3 py-3 text-xs">v{version.version}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(version.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{version.change_summary || '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{version.created_by_user_id}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(version.created_at)}</TableCell></TableRow>)}</TableBody></Table></div>}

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
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {recordSummary(detail.acceptances[0].responsibility_manifest, 'The client retains final authority.')}
              </p>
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

function DeliverableSelect({ label, value, onChange, items, includeUnassigned = false }: { label: string; value: string; onChange: (value: string) => void; items: string[]; includeUnassigned?: boolean }) { return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="h-9 min-w-36 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{includeUnassigned && <SelectItem value="unassigned">Unassigned</SelectItem>}{items.map((item) => <SelectItem key={item} value={item}>{label === 'Version' ? `v${item}` : productFieldLabel(item)}</SelectItem>)}</SelectContent></Select>; }

function ProductionRecord({ title, value }: { title: string; value: Record<string, unknown> }) { return <section><h3 className="mb-2 text-xs uppercase text-muted-foreground">{title}</h3><p className="border-y border-border py-3 text-xs leading-relaxed text-foreground">{recordSummary(value, 'Not established')}</p></section>; }

function recordSummary(value: Record<string, unknown>, fallback: string): string {
  const entries = Object.entries(value);
  if (entries.length === 0) return fallback;
  return entries.map(([key, item]) => (
    `${productFieldLabel(key)}: ${displayRecordValue(item)}`
  )).join(' · ');
}

function displayRecordValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Not stated';
  if (Array.isArray(value)) return value.map(displayRecordValue).join(', ');
  if (typeof value === 'object') {
    return recordSummary(value as Record<string, unknown>, 'Not stated');
  }
  return String(value);
}
