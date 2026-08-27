import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import {
  creApi,
  type DealCapabilities,
} from '@/lib/api/cre';
import type { DealDecisionsExperience } from '@/lib/experience/deals';
import {
  decisionPackageStatusLabel,
  formatProductDate,
  productFieldLabel,
  recommendationLabel,
  workspaceRoleLabel,
} from '@/lib/product-language';
import { dealDecisionPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import type { WorkspaceMember } from '@/stores/workspaces/types';

export function DealDecisions({
  dealId,
  experience,
  selectedPackageId,
  currentUserId,
  members,
  onRefresh,
  onRefreshPosition,
  capabilities,
}: {
  dealId: string;
  experience?: DealDecisionsExperience;
  selectedPackageId?: string;
  currentUserId?: string;
  members: WorkspaceMember[];
  onRefresh: () => Promise<unknown>;
  onRefreshPosition: () => Promise<unknown>;
  capabilities?: DealCapabilities;
}) {
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [packageSearch, setPackageSearch] = useState('');
  const [packageStatus, setPackageStatus] = useState('all');
  const [gateType, setGateType] = useState('all');
  const [assignedApprover, setAssignedApprover] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [professionalWorkFilter, setProfessionalWorkFilter] = useState('all');
  const [decisionFrom, setDecisionFrom] = useState('');
  const [decisionTo, setDecisionTo] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [packageSort, setPackageSort] = useState('updated_desc');
  const [recommendation, setRecommendation] = useState<'approve' | 'decline' | 'conditional'>('approve');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [investmentThesis, setInvestmentThesis] = useState('');
  const [keyRisk, setKeyRisk] = useState('');
  const [mitigant, setMitigant] = useState('');
  const [packageConditions, setPackageConditions] = useState('');
  const [checkpoints, setCheckpoints] = useState<Array<{
    id: string;
    name: string;
    requiredRole: string;
    assignedUserId: string;
  }>>([{ id: 'checkpoint-1', name: 'Investment Committee', requiredRole: 'Committee Member', assignedUserId: '' }]);
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);
  const [packageError, setPackageError] = useState<string | null>(null);
  const [checkpointNote, setCheckpointNote] = useState('');
  const [checkpointConditions, setCheckpointConditions] = useState('');
  const [finalRationale, setFinalRationale] = useState('');
  const [finalConditions, setFinalConditions] = useState('');
  const [showOutcome, setShowOutcome] = useState(false);
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState<'on_plan' | 'outperforming' | 'underperforming' | 'realized'>('on_plan');
  const [outcomeMetrics, setOutcomeMetrics] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const packages = experience?.packages.packages ?? [];
  const runs = experience?.runs.map((item) => item.run) ?? [];
  const packageDetail = experience?.selected?.detail ?? null;
  const outcomeSchema = experience?.selected?.outcomeSchema;
  const latestRun = runs.find((run) => (
    run.status === 'completed' && run.review_status === 'approved'
  ));

  useEffect(() => {
    if (!outcomeSchema) {
      setOutcomeMetrics({});
      return;
    }
    setOutcomeMetrics(Object.fromEntries(outcomeSchema.fields.map((field) => [field.name, ''])));
  }, [outcomeSchema]);

  const createPackage = async () => {
    if (!latestRun || checkpoints.some((checkpoint) => !checkpoint.assignedUserId || !checkpoint.name.trim())) return;
    setIsCreatingPackage(true);
    setPackageError(null);
    try {
      const response = await creApi.createDecisionPackage(dealId, {
        underwriting_run_id: latestRun.run_id,
        recommendation,
        executive_summary: executiveSummary.trim(),
        investment_thesis: [investmentThesis.trim()],
        key_risks: [{
          risk: keyRisk.trim(),
          severity: 'moderate',
          mitigant: mitigant.trim(),
        }],
        conditions: packageConditions.split('\n').map((condition) => condition.trim()).filter(Boolean),
        checkpoints: checkpoints.map((checkpoint) => ({
          name: checkpoint.name.trim(),
          required_role: checkpoint.requiredRole.trim() || null,
          assigned_user_id: checkpoint.assignedUserId,
        })),
      });
      setShowPackageForm(false);
      await Promise.all([onRefresh(), onRefreshPosition()]);
      navigateWorkspace(dealDecisionPath(dealId, response.package.package_id));
    } catch {
      setPackageError('The decision package could not be prepared from this underwriting run.');
    } finally {
      setIsCreatingPackage(false);
    }
  };

  const saveOutcome = async () => {
    if (!summary.trim()) return;
    const actualMetrics: Record<string, number> = {};
    Object.entries(outcomeMetrics).forEach(([key, value]) => {
      if (value.trim() && Number.isFinite(Number(value))) actualMetrics[key] = Number(value);
    });
    if (Object.keys(actualMetrics).length === 0) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await creApi.recordDealOutcome(dealId, {
        summary: summary.trim(),
        status,
        actual_metrics: actualMetrics,
      });
      setMessage('Outcome added to Firm Intelligence.');
      setShowOutcome(false);
      setSummary('');
      setOutcomeMetrics((current) => Object.fromEntries(Object.keys(current).map((key) => [key, ''])));
      await Promise.all([onRefresh(), onRefreshPosition()]);
    } catch {
      setMessage('The outcome could not be recorded. The Deal must have a final decision.');
    } finally {
      setIsSaving(false);
    }
  };

  const decidePendingCheckpoint = async (
    decision: 'approved' | 'declined' | 'conditional',
  ) => {
    const checkpoint = packageDetail?.checkpoints.find((item) => item.status === 'pending');
    if (!packageDetail || !checkpoint || checkpointNote.trim().length < 3) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await creApi.decideCheckpoint(
        dealId,
        packageDetail.package.package_id,
        checkpoint.checkpoint_id,
        {
          decision,
          note: checkpointNote.trim(),
          conditions: decision === 'conditional'
            ? checkpointConditions.split('\n').map((condition) => condition.trim()).filter(Boolean)
            : [],
        },
      );
      await Promise.all([onRefresh(), onRefreshPosition()]);
      setCheckpointNote('');
      setCheckpointConditions('');
    } catch {
      setMessage('The committee decision could not be recorded.');
    } finally {
      setIsSaving(false);
    }
  };

  const finalizeDecision = async (
    decision: 'approved' | 'declined' | 'conditional',
  ) => {
    if (!packageDetail || finalRationale.trim().length < 10) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await creApi.finalizeDecisionPackage(
        dealId,
        packageDetail.package.package_id,
        {
          decision,
          rationale: finalRationale.trim(),
          conditions: decision === 'conditional'
            ? finalConditions.split('\n').map((condition) => condition.trim()).filter(Boolean)
            : [],
        },
      );
      await Promise.all([onRefresh(), onRefreshPosition()]);
      setFinalRationale('');
      setFinalConditions('');
    } catch {
      setMessage('The final decision could not be recorded. Check the required authority and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (selectedPackageId && !experience?.selected) {
    return (
      <EmptyState
        title="Decision not found"
        description="This decision package may have moved or is no longer available."
      />
    );
  }

  const visiblePackages = packageDetail
    ? packages.filter((item) => item.package_id === packageDetail.package.package_id)
    : packages;
  const filteredPackages = (() => {
    const query = packageSearch.trim().toLowerCase();
    return visiblePackages.filter((item) => {
      if (query && ![item.executive_summary, item.decision_gate_type, item.recommendation, item.status].some((value) => value.toLowerCase().includes(query))) return false;
      if (packageStatus !== 'all' && item.status !== packageStatus) return false;
      if (gateType !== 'all' && item.decision_gate_type !== gateType) return false;
      if (assignedApprover === 'unassigned' && item.next_checkpoint?.assigned_user_id) return false;
      if (!['all', 'unassigned'].includes(assignedApprover) && item.next_checkpoint?.assigned_user_id !== assignedApprover) return false;
      if (actionFilter === 'mine' && !item.needs_my_action) return false;
      if (actionFilter === 'clear' && item.needs_my_action) return false;
      if (professionalWorkFilter !== 'all' && !item.professional_work_ids?.includes(professionalWorkFilter)) return false;
      const decisionDate = (item.finalized_at || item.submitted_at || item.created_at).slice(0, 10);
      if (decisionFrom && decisionDate < decisionFrom) return false;
      if (decisionTo && decisionDate > decisionTo) return false;
      if (outcomeFilter === 'recorded' && !item.outcome_recorded) return false;
      if (outcomeFilter === 'not_recorded' && item.outcome_recorded) return false;
      return true;
    }).sort((left, right) => packageSort === 'created_desc' ? Date.parse(right.created_at) - Date.parse(left.created_at) : Date.parse(right.updated_at) - Date.parse(left.updated_at));
  })();
  const packageStatuses = Array.from(new Set(packages.map((item) => item.status)));
  const gateTypes = Array.from(new Set(packages.map((item) => item.decision_gate_type)));
  const professionalWorkIds = Array.from(new Set(packages.flatMap((item) => item.professional_work_ids ?? [])));
  const selectedListItem = packageDetail
    ? packages.find((item) => item.package_id === packageDetail.package.package_id)
    : undefined;

  return (
    <div className="space-y-7">
      <section className="border-b border-border pb-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Decisions</h2>
            <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Prepare and record the human authority events required for this Deal.
            </p>
          </div>
          {capabilities?.can_prepare_decision && !packageDetail && !showPackageForm && (
            <button
              type="button"
              disabled={!latestRun || members.length === 0}
              onClick={() => setShowPackageForm(true)}
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              Prepare decision package
            </button>
          )}
        </div>
        {!latestRun && (
          <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Approve an underwriting run before preparing a decision.
          </p>
        )}
        {showPackageForm && (
          <div className="mt-5 max-w-3xl space-y-3">
            <Select value={recommendation} onValueChange={(value) => setRecommendation(value as typeof recommendation)}>
              <SelectTrigger aria-label="Recommendation" className="h-9 w-[220px] rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                <SelectItem value="approve">Recommend approval</SelectItem>
                <SelectItem value="conditional">Recommend conditional approval</SelectItem>
                <SelectItem value="decline">Recommend decline</SelectItem>
              </SelectContent>
            </Select>
            <textarea
              aria-label="Executive summary"
              value={executiveSummary}
              onChange={(event) => setExecutiveSummary(event.target.value)}
              placeholder="Executive summary"
              className="min-h-24 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <input
              aria-label="Primary investment thesis"
              value={investmentThesis}
              onChange={(event) => setInvestmentThesis(event.target.value)}
              placeholder="Primary investment thesis"
              className="h-9 w-full bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                aria-label="Key risk"
                value={keyRisk}
                onChange={(event) => setKeyRisk(event.target.value)}
                placeholder="Key risk"
                className="h-9 bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <input
                aria-label="Risk mitigant"
                value={mitigant}
                onChange={(event) => setMitigant(event.target.value)}
                placeholder="Mitigant"
                className="h-9 bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            {recommendation === 'conditional' && (
              <textarea
                aria-label="Recommended approval conditions"
                value={packageConditions}
                onChange={(event) => setPackageConditions(event.target.value)}
                placeholder="Recommended approval conditions — one per line"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            )}
            <div className="space-y-3 border-y border-border py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[-0.025em] text-muted-foreground">Approval checkpoints</p>
                  <p className="mt-1 text-xs text-muted-foreground">Approvals occur in the order shown and remain independently assigned.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckpoints((current) => [
                    ...current,
                    {
                      id: `checkpoint-${Date.now()}`,
                      name: '',
                      requiredRole: '',
                      assignedUserId: '',
                    },
                  ])}
                  className="ui-control-copy px-2 py-1"
                >
                  Add checkpoint
                </button>
              </div>
              {checkpoints.map((checkpoint, index) => (
                <div key={checkpoint.id} className="grid gap-2 sm:grid-cols-[32px_1fr_1fr_1fr_auto] sm:items-center">
                  <span className="text-xs text-muted-foreground">{index + 1}</span>
                  <input
                    aria-label={`Checkpoint ${index + 1} name`}
                    value={checkpoint.name}
                    onChange={(event) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, name: event.target.value } : item
                    )))}
                    placeholder="Checkpoint name"
                    className="h-9 bg-muted px-3 text-sm text-foreground outline-none"
                  />
                  <input
                    aria-label={`Checkpoint ${index + 1} required role`}
                    value={checkpoint.requiredRole}
                    onChange={(event) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, requiredRole: event.target.value } : item
                    )))}
                    placeholder="Required role"
                    className="h-9 bg-muted px-3 text-sm text-foreground outline-none"
                  />
                  <Select
                    value={checkpoint.assignedUserId}
                    onValueChange={(value) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, assignedUserId: value } : item
                    )))}
                  >
                    <SelectTrigger aria-label={`Checkpoint ${index + 1} approver`} className="h-9 w-full rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                      <SelectValue placeholder="Assign approver" />
                    </SelectTrigger>
                    <SelectContent className="border-border">
                      {members.filter((member) => member.is_active).map((member) => (
                        <SelectItem key={member.user_id} value={member.user_id}>
                          {member.name || member.email} · {workspaceRoleLabel(member.role)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    disabled={checkpoints.length === 1}
                    onClick={() => setCheckpoints((current) => current.filter((item) => item.id !== checkpoint.id))}
                    className="ui-control-copy px-2 py-1 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  isCreatingPackage
                  || executiveSummary.trim().length < 50
                  || investmentThesis.trim().length < 3
                  || keyRisk.trim().length < 3
                  || mitigant.trim().length < 3
                  || checkpoints.some((checkpoint) => !checkpoint.name.trim() || !checkpoint.assignedUserId)
                  || (recommendation === 'conditional' && packageConditions.trim().length < 3)
                }
                onClick={() => void createPackage()}
                className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
              >
                {isCreatingPackage ? 'Preparing...' : 'Prepare for committee'}
              </button>
              <button type="button" onClick={() => setShowPackageForm(false)} className="ui-control-copy px-3 py-2  text-muted-foreground">
                Cancel
              </button>
            </div>
            {packageError && <p role="alert" className="text-xs text-red-600">{packageError}</p>}
          </div>
        )}
      </section>
      {!showPackageForm && packages.length > 0 && <div className="flex flex-wrap gap-2"><SearchField aria-label="Search Decisions" placeholder="Search Decisions" value={packageSearch} onChange={(event) => setPackageSearch(event.target.value)} /><DecisionSelect label="Status" value={packageStatus} onChange={setPackageStatus} items={packageStatuses} /><DecisionSelect label="Decision gate" value={gateType} onChange={setGateType} items={gateTypes} /><Select value={assignedApprover} onValueChange={setAssignedApprover}><SelectTrigger aria-label="Assigned approver" className="h-9 min-w-40 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All approvers</SelectItem><SelectItem value="unassigned">Unassigned approver</SelectItem>{members.filter((member) => member.is_active).map((member) => <SelectItem key={member.user_id} value={member.user_id}>{member.name || member.email}</SelectItem>)}</SelectContent></Select><Select value={actionFilter} onValueChange={setActionFilter}><SelectTrigger aria-label="Needs my action" className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any action</SelectItem><SelectItem value="mine">Needs my action</SelectItem><SelectItem value="clear">No action</SelectItem></SelectContent></Select><DecisionSelect label="Professional Work" value={professionalWorkFilter} onChange={setProfessionalWorkFilter} items={professionalWorkIds} /><label className="flex h-9 items-center gap-2 bg-muted px-3 text-xs text-muted-foreground"><span>From</span><input type="date" value={decisionFrom} onChange={(event) => setDecisionFrom(event.target.value)} className="bg-transparent text-foreground outline-none" /></label><label className="flex h-9 items-center gap-2 bg-muted px-3 text-xs text-muted-foreground"><span>To</span><input type="date" value={decisionTo} onChange={(event) => setDecisionTo(event.target.value)} className="bg-transparent text-foreground outline-none" /></label><Select value={outcomeFilter} onValueChange={setOutcomeFilter}><SelectTrigger aria-label="Outcome state" className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All outcomes</SelectItem><SelectItem value="recorded">Outcome recorded</SelectItem><SelectItem value="not_recorded">Outcome not recorded</SelectItem></SelectContent></Select><Select value={packageSort} onValueChange={setPackageSort}><SelectTrigger aria-label="Sort Decisions" className="ml-auto h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="updated_desc">Latest activity</SelectItem><SelectItem value="created_desc">Newest created</SelectItem></SelectContent></Select></div>}
      {packages.length === 0 && !showPackageForm && (
        <p className="py-8 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No decision package has been prepared.
        </p>
      )}
      {packages.length > 0 && filteredPackages.length === 0 && <EmptyState title="No Decisions match these filters" description="Clear or change the filters to see other decision packages." />}
      {filteredPackages.length > 0 && <Table className="min-w-[1500px]"><TableHeader><TableRow>{['Decision requested', 'Gate', 'Recommendation', 'Package status', 'Supporting Work', 'Next checkpoint', 'Required authority', 'Needs my action', 'Final decision', 'Outcome', 'Updated'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{filteredPackages.map((item) => <TableRow key={item.package_id} className="cursor-pointer" onClick={() => navigateWorkspace(dealDecisionPath(dealId, item.package_id))}><TableCell className="max-w-72 px-3 py-3 text-sm text-foreground"><span className="line-clamp-2">{item.executive_summary}</span></TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.decision_gate_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{recommendationLabel(item.recommendation)}</TableCell><TableCell className="px-3 py-3 text-xs">{decisionPackageStatusLabel(item.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.professional_work_ids?.length ? String(item.professional_work_ids.length) : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.next_checkpoint?.name || '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{decisionAuthorityLabel(item.authority, item.next_checkpoint?.required_role)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.needs_my_action ? 'Your action' : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.final_decision ? productFieldLabel(item.final_decision.decision) : '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.outcome_recorded ? 'Recorded' : 'Not recorded'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.updated_at)}</TableCell></TableRow>)}</TableBody></Table>}
      {packageDetail && <section className="grid gap-8 border-b border-border pb-6 lg:grid-cols-2">
        <div>
          <h2 className="text-sm text-foreground">Decision requested</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <DecisionFact label="Decision question" value="Not separately established" />
            <DecisionFact label="Decision-gate type" value={productFieldLabel(packageDetail.package.decision_gate_type)} />
            <DecisionFact label="Recommendation" value={recommendationLabel(packageDetail.package.recommendation)} />
            <DecisionFact label="Package status" value={decisionPackageStatusLabel(packageDetail.package.status)} />
          </div>
          <div className="mt-4"><p className="text-xs text-muted-foreground">Executive summary</p><p className="mt-1 text-sm leading-relaxed text-foreground">{packageDetail.package.executive_summary}</p></div>
          <div className="mt-4"><p className="text-xs text-muted-foreground">Conditions requested</p><p className="mt-1 text-sm text-foreground">{packageDetail.package.conditions.length ? packageDetail.package.conditions.join(' · ') : 'None'}</p></div>
        </div>
        <div>
          <h2 className="text-sm text-foreground">Supporting Work</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <DecisionFact label="Assignments" value={countLabel(selectedListItem?.professional_work_ids?.length, 'assignment')} />
            <DecisionFact label="Analysis" value={packageDetail.package.underwriting_run_id ? 'Approved analysis linked' : 'Not linked'} />
            <DecisionFact label="Diligence" value={packageDetail.package.key_risks.length ? `${packageDetail.package.key_risks.length} material finding${packageDetail.package.key_risks.length === 1 ? '' : 's'}` : 'None linked'} />
            <DecisionFact label="Deliverables" value={countLabel(packageDetail.package.supporting_deliverable_ids?.length, 'deliverable')} />
            <DecisionFact label="Supporting evidence" value={countLabel(packageDetail.package.supporting_deal_document_ids?.length, 'source')} />
          </div>
        </div>
      </section>}
      {experience?.selected && (
        <section className="border-b border-border pb-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Authority</p>
              <h2 className="mt-1 text-sm text-foreground">{experience.selected.authority.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {experience.selected.authority.reason}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Authority status</p>
                <p className="mt-1 text-sm text-foreground">{productFieldLabel(experience.selected.authority.status)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Recorded events</p>
                <p className="mt-1 text-sm text-foreground">{experience.selected.activity.events.length}</p>
              </div>
            </div>
          </div>
          {Object.keys(experience.selected.authority.requirements).length > 0 && (
            <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              {Object.entries(experience.selected.authority.requirements)
                .map(([key, value]) => `${productFieldLabel(key)}: ${formatAuthorityValue(value)}`)
                .join(' · ')}
            </p>
          )}
          {experience.selected.activity.events.length > 0 && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              {experience.selected.activity.events.map((event, index) => (
                <div key={`${event.subject_id}-${event.event_type}-${index}`} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm text-foreground">{productFieldLabel(event.event_type)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{productFieldLabel(event.subject_type)}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{productFieldLabel(event.status)}</p>
                    <p className="mt-1">{formatProductDate(event.occurred_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {packageDetail && (
        <section className="border-b border-border pb-6">
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Approval checkpoints</h2>
          <Table className="mt-4 min-w-[920px]">
            <TableHeader><TableRow>{['Sequence', 'Checkpoint', 'Required role', 'Assigned authority', 'Status', 'Decision', 'Conditions', 'Decided at'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
            {[...packageDetail.checkpoints].sort((left, right) => left.sequence - right.sequence).map((checkpoint) => {
              const member = members.find((item) => item.user_id === checkpoint.assigned_user_id);
              return (
                <TableRow key={checkpoint.checkpoint_id}>
                  <TableCell className="px-3 py-3 text-xs">{checkpoint.sequence}</TableCell>
                  <TableCell className="px-3 py-3 text-sm text-foreground">{checkpoint.name}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{checkpoint.required_role || 'Not established'}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{member?.name || member?.email || 'Unassigned'}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{productFieldLabel(checkpoint.status)}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{checkpoint.status === 'pending' ? '—' : productFieldLabel(checkpoint.status)}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{checkpoint.conditions.length ? checkpoint.conditions.join(' · ') : '—'}</TableCell>
                  <TableCell className="px-3 py-3 text-xs">{formatProductDate(checkpoint.decided_at)}</TableCell>
                </TableRow>
              );
            })}
            </TableBody>
          </Table>
          {!packageDetail.decision && (packageDetail.checkpoints.some((item) => item.status === 'pending') ? (
            <div className="mt-4 max-w-2xl">
              {(() => {
                const pending = packageDetail.checkpoints.find((item) => item.status === 'pending');
                return pending && pending.assigned_user_id !== currentUserId ? (
                  <p className="mb-3 text-xs text-muted-foreground">Waiting for the assigned committee approver.</p>
                ) : null;
              })()}
              <textarea
                aria-label="Committee note"
                value={checkpointNote}
                onChange={(event) => setCheckpointNote(event.target.value)}
                placeholder="Committee note"
                disabled={
                  !packageDetail.capabilities.can_decide_checkpoint
                  || packageDetail.checkpoints.find((item) => item.status === 'pending')?.assigned_user_id !== currentUserId
                }
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              {packageDetail.capabilities.can_decide_checkpoint
                && packageDetail.checkpoints.find((item) => item.status === 'pending')?.assigned_user_id === currentUserId
                && <div className="mt-3 space-y-3">
                <textarea
                  aria-label="Conditional checkpoint approval conditions"
                  value={checkpointConditions}
                  onChange={(event) => setCheckpointConditions(event.target.value)}
                  placeholder="Conditions for a conditional approval — one per line"
                  className="min-h-16 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('approved')}
                  className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
                >
                  Approve checkpoint
                </button>
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('declined')}
                  className="ui-control-copy bg-muted px-3 py-2    text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || checkpointConditions.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('conditional')}
                  className="ui-control-copy bg-muted px-3 py-2 text-muted-foreground disabled:opacity-40"
                >
                  Approve with conditions
                </button>
                </div>
              </div>}
            </div>
          ) : packageDetail.capabilities.can_finalize ? (
            <div className="mt-4 max-w-2xl">
              <textarea
                aria-label="Final decision rationale"
                value={finalRationale}
                onChange={(event) => setFinalRationale(event.target.value)}
                placeholder="Final decision rationale"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <textarea
                aria-label="Final approval conditions"
                value={finalConditions}
                onChange={(event) => setFinalConditions(event.target.value)}
                placeholder="Final approval conditions — one per line"
                className="mt-3 min-h-16 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('approved')}
                  className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
                >
                  Final approval
                </button>
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('declined')}
                  className="ui-control-copy bg-muted px-3 py-2    text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || finalConditions.trim().length < 3 || isSaving}
                  onClick={() => void finalizeDecision('conditional')}
                  className="ui-control-copy bg-muted px-3 py-2 text-muted-foreground disabled:opacity-40"
                >
                  Final approval with conditions
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">Final decision authority is required.</p>
          ))}
        </section>
      )}
      {packageDetail && (packageDetail.policy_evaluations?.length ?? 0) > 0 && (
        <section className="border-b border-border pb-6">
          <h2 className="text-sm text-foreground">Firm Standards</h2>
          <Table className="mt-3 min-w-[760px]"><TableHeader><TableRow>{['Evaluated Standard', 'Result', 'Exception', 'Required authority'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{(packageDetail.policy_evaluations ?? []).flatMap((evaluation) => evaluation.results.length ? evaluation.results.map((result, index) => <TableRow key={`${evaluation.policy_evaluation_id}-${index}`}><TableCell className="px-3 py-3 text-sm text-foreground">{decisionResultField(result, ['standard', 'rule_title', 'title', 'rule_code'], 'Standard evaluation')}</TableCell><TableCell className="px-3 py-3 text-xs">{decisionResultField(result, ['result', 'status', 'passed'], evaluation.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{decisionResultField(result, ['exception', 'exception_state'], '—')}</TableCell><TableCell className="px-3 py-3 text-xs">{decisionResultField(result, ['required_authority', 'required_role'], '—')}</TableCell></TableRow>) : [<TableRow key={evaluation.policy_evaluation_id}><TableCell className="px-3 py-3 text-sm text-foreground">Standard evaluation</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(evaluation.status)}</TableCell><TableCell className="px-3 py-3 text-xs">—</TableCell><TableCell className="px-3 py-3 text-xs">—</TableCell></TableRow>])}</TableBody></Table>
        </section>
      )}
      {packageDetail?.decision && <section className="border-b border-border pb-6">
        <h2 className="text-sm text-foreground">Final decision</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DecisionFact label="Decision" value={productFieldLabel(packageDetail.decision.decision)} />
          <DecisionFact label="Rationale" value={packageDetail.decision.rationale} />
          <DecisionFact label="Conditions" value={packageDetail.decision.conditions.length ? packageDetail.decision.conditions.join(' · ') : 'None'} />
          <DecisionFact label="Decided by" value={members.find((member) => member.user_id === packageDetail.decision?.decided_by_user_id)?.name || packageDetail.decision.decided_by_user_id} />
          <DecisionFact label="Decided at" value={formatProductDate(packageDetail.decision.decided_at)} />
          <DecisionFact label="Authority basis" value={packageDetail.decision.authority_mode || formatAuthorityValue(packageDetail.decision.authority)} />
        </div>
      </section>}
      {packageDetail?.decision && (packageDetail.capabilities.can_record_outcome || selectedListItem?.outcome_recorded) && <section className="border-t border-border pt-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Outcome</h2>
            <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {selectedListItem?.outcome_recorded ? 'Actual performance has been recorded against the approved case.' : 'Record what happened against the approved case.'}
            </p>
          </div>
          {packageDetail.capabilities.can_record_outcome && !selectedListItem?.outcome_recorded && !showOutcome && (
            <button
              type="button"
              onClick={() => setShowOutcome(true)}
              className="ui-control-copy bg-muted px-3 py-2    text-foreground hover:bg-accent"
            >
              Record outcome
            </button>
          )}
        </div>
        {showOutcome && !selectedListItem?.outcome_recorded && (
          <div className="mt-5 max-w-2xl space-y-3">
            <textarea
              aria-label="Actual outcome summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="What happened against the approved case?"
              className="min-h-24 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
                <SelectTrigger aria-label="Outcome status" className="h-9 w-full rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border">
                  <SelectItem value="on_plan">On plan</SelectItem>
                  <SelectItem value="outperforming">Outperforming</SelectItem>
                  <SelectItem value="underperforming">Underperforming</SelectItem>
                  <SelectItem value="realized">Realized</SelectItem>
                </SelectContent>
              </Select>
              {outcomeSchema?.fields.map((field) => (
                <label key={field.name} className="space-y-1">
                  <span className="text-xs text-muted-foreground">{field.label}</span>
                  <span className="flex h-9 items-center bg-muted">
                    <input
                      inputMode="decimal"
                      value={outcomeMetrics[field.name] || ''}
                      onChange={(event) => setOutcomeMetrics((current) => ({
                        ...current,
                        [field.name]: event.target.value,
                      }))}
                      className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-foreground outline-none"
                    />
                    <span className="pr-3 text-xs text-muted-foreground">
                      {field.kind === 'percent' ? '%' : productFieldLabel(field.kind)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {!outcomeSchema && (
              <p className="text-xs text-muted-foreground">The Deal-specific outcome fields could not be loaded.</p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  !summary.trim()
                  || isSaving
                  || !outcomeSchema
                  || !Object.values(outcomeMetrics).some((value) => value.trim() && Number.isFinite(Number(value)))
                }
                onClick={() => void saveOutcome()}
                className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
              >
                {isSaving ? 'Saving...' : 'Save outcome'}
              </button>
              <button
                type="button"
                onClick={() => setShowOutcome(false)}
                className="ui-control-copy px-3 py-2    text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {message && (
          <p role="status" className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{message}</p>
        )}
      </section>}
    </div>
  );
}

function formatAuthorityValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map(formatAuthorityValue).join(', ');
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => `${productFieldLabel(key)} ${formatAuthorityValue(nested)}`)
      .join('; ');
  }
  if (typeof value === 'boolean') return value ? 'Required' : 'Not required';
  return productFieldLabel(String(value));
}

function decisionAuthorityLabel(authority: Record<string, unknown>, fallback?: string | null): string {
  const value = authority.required_role ?? authority.role ?? authority.authority_mode ?? authority.mode;
  return value ? formatAuthorityValue(value) : fallback || 'Not established';
}

function decisionResultField(result: Record<string, unknown>, keys: string[], fallback: string): string {
  for (const key of keys) {
    const value = result[key];
    if (value !== null && value !== undefined && value !== '') return formatAuthorityValue(value);
  }
  return fallback;
}

function countLabel(count: number | undefined, noun: string): string {
  if (!count) return 'None linked';
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function DecisionFact({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>;
}

function DecisionSelect({ label, value, onChange, items }: { label: string; value: string; onChange: (value: string) => void; items: string[] }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="h-9 min-w-32 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{items.map((item) => <SelectItem key={item} value={item}>{productFieldLabel(item)}</SelectItem>)}</SelectContent></Select>;
}
