import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/forms/select';
import {
  creApi,
  type DealCapabilities,
  type ProfessionalWorkSummary,
} from '@/lib/api/cre';
import type { DealWorkExperience } from '@/lib/experience/deals';
import { notify } from '@/lib/notify';
import {
  formatProductDate,
  productFieldLabel,
} from '@/lib/product-language';
import { dealWorkListPath, dealWorkPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { DealAnalysis } from './DealAnalysis';
import { DealDiligence } from './DealDiligence';
import { DealProfessionalWork } from './DealProfessionalWork';
import { DealTabularReviews } from './DealTabularReviews';

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Not stated';
  if (Array.isArray(value)) return value.map(valueLabel).join(' · ');
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return entries.length > 0
      ? entries.map(([key, item]) => `${productFieldLabel(key)}: ${valueLabel(item)}`).join(' · ')
      : 'Not stated';
  }
  return String(value);
}

function assignmentStatusLabel(status: string): string {
  switch (status) {
    case 'scoped':
      return 'Scoped';
    case 'in_progress':
      return 'In progress';
    case 'in_review':
      return 'In review';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return productFieldLabel(status);
  }
}

function WorkFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm text-foreground">{value}</p>
    </div>
  );
}

export function DealWorkList({
  dealId,
  work,
  currentUserId,
  onNewWork,
}: {
  dealId: string;
  work: ProfessionalWorkSummary[];
  currentUserId?: string;
  onNewWork?: () => void;
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [assignmentType, setAssignmentType] = useState('all');
  const [owner, setOwner] = useState('all');
  const [due, setDue] = useState('all');
  const [attention, setAttention] = useState('all');
  const [naturalSurface, setNaturalSurface] = useState('all');
  const [reviewer, setReviewer] = useState('all');
  const [sort, setSort] = useState('updated_desc');
  const [renderedAt] = useState(() => Date.now());
  const filteredWork = useMemo(() => {
    const now = renderedAt;
    const result = work.filter((item) => {
      const query = search.trim().toLowerCase();
      if (query && ![item.title, item.purpose, item.assignment_type, item.subject_type].some((value) => value.toLowerCase().includes(query))) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (assignmentType !== 'all' && item.assignment_type !== assignmentType) return false;
      if (owner === 'unassigned' ? item.owner_user_id : owner !== 'all' && item.owner_user_id !== owner) return false;
      if (reviewer === 'unassigned' ? item.reviewer_user_id : reviewer !== 'all' && item.reviewer_user_id !== reviewer) return false;
      if (attention === 'required' && !item.needs_attention) return false;
      if (attention === 'mine' && item.action_required_by_user_id !== currentUserId) return false;
      if (attention === 'clear' && item.needs_attention) return false;
      if (naturalSurface !== 'all' && item.natural_surface !== naturalSurface) return false;
      if (due === 'none' && item.due_at) return false;
      if (due === 'overdue' && (!item.due_at || new Date(item.due_at).getTime() >= now)) return false;
      if (due === '7_days' && (!item.due_at || new Date(item.due_at).getTime() > now + 7 * 86400000)) return false;
      return true;
    });
    return result.sort((left, right) => {
      if (sort === 'title_asc') return left.title.localeCompare(right.title);
      if (sort === 'created_desc') return Date.parse(right.created_at) - Date.parse(left.created_at);
      if (sort === 'due_asc') return Date.parse(left.due_at || '9999-12-31') - Date.parse(right.due_at || '9999-12-31');
      return Date.parse(right.updated_at) - Date.parse(left.updated_at);
    });
  }, [assignmentType, attention, currentUserId, due, naturalSurface, owner, renderedAt, reviewer, search, sort, status, work]);
  const statuses = Array.from(new Set(work.map((item) => item.status)));
  const assignmentTypes = Array.from(new Set(work.map((item) => item.assignment_type)));
  const owners = Array.from(new Set(work.map((item) => item.owner_user_id).filter(Boolean))) as string[];
  const reviewers = Array.from(new Set(work.map((item) => item.reviewer_user_id).filter(Boolean))) as string[];

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div><h2 className="text-base text-foreground">Work</h2><p className="mt-1 text-sm text-muted-foreground">Bounded professional assignments for this Deal.</p></div>
        <button
          type="button"
          onClick={onNewWork ?? (() => navigateWorkspace('/home'))}
          className="ui-control-copy bg-foreground px-3 py-2 text-background"
        >
          New Work
        </button>
      </div>
      <div className="mb-3 grid gap-2 lg:grid-cols-[minmax(12rem,1fr)_repeat(5,minmax(8rem,auto))]">
        <SearchField aria-label="Search Work" placeholder="Search Work" value={search} onChange={(event) => setSearch(event.target.value)} />
        <WorkSelect label="Status" value={status} onChange={setStatus} items={statuses} />
        <WorkSelect label="Assignment type" value={assignmentType} onChange={setAssignmentType} items={assignmentTypes} />
        <WorkSelect label="Owner" value={owner} onChange={setOwner} items={owners} includeUnassigned />
        <Select value={due} onValueChange={setDue}><SelectTrigger aria-label="Due date" className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any due date</SelectItem><SelectItem value="overdue">Overdue</SelectItem><SelectItem value="7_days">Due in 7 days</SelectItem><SelectItem value="none">No due date</SelectItem></SelectContent></Select>
        <Select value={attention} onValueChange={setAttention}><SelectTrigger aria-label="Attention" className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any attention</SelectItem><SelectItem value="required">Needs attention</SelectItem><SelectItem value="mine">Needs my action</SelectItem><SelectItem value="clear">No attention</SelectItem></SelectContent></Select>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <WorkSelect label="Natural surface" value={naturalSurface} onChange={setNaturalSurface} items={['tabular', 'analysis', 'diligence', 'deliverable']} />
        <WorkSelect label="Reviewer" value={reviewer} onChange={setReviewer} items={reviewers} includeUnassigned />
        <Select value={sort} onValueChange={setSort}><SelectTrigger aria-label="Sort Work" className="h-9 w-44 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="updated_desc">Latest activity</SelectItem><SelectItem value="due_asc">Due date</SelectItem><SelectItem value="created_desc">Created date</SelectItem><SelectItem value="title_asc">Title</SelectItem></SelectContent></Select>
      </div>
      {work.length === 0 ? <EmptyState title="No work has been started" description="Give Cyrenza a bounded CRE instruction from Home to begin Work on this Deal." /> : filteredWork.length === 0 ? <EmptyState title="No Work matches these filters" description="Clear or change the filters to see other assignments." /> : <Table><TableHeader><TableRow>{['Assignment', 'Assignment type', 'Subject', 'Status', 'Owner', 'Reviewer', 'Progress', 'Attention', 'Due', 'Expected output', 'Updated'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{filteredWork.map((item) => <TableRow key={item.professional_work_id}><TableCell className="max-w-64 px-3 py-3"><button type="button" onClick={() => navigateWorkspace(dealWorkPath(dealId, item.professional_work_id))} className="block w-full text-left"><p className="truncate text-sm text-foreground">{item.title}</p><p className="mt-1 truncate text-xs text-muted-foreground">{item.purpose}</p></button></TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.assignment_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.subject_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{assignmentStatusLabel(item.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.owner_user_id || 'Unassigned'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.reviewer_user_id || 'Unassigned'}</TableCell><TableCell className="px-3 py-3 text-xs">{Object.values(item.component_counts).reduce((total, count) => total + count, 0)} component{Object.values(item.component_counts).reduce((total, count) => total + count, 0) === 1 ? '' : 's'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.needs_attention ? item.action_required_by_user_id === currentUserId ? 'Your action' : 'Action required' : ''}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.due_at)}</TableCell><TableCell className="max-w-48 px-3 py-3 text-xs">{valueLabel(item.expected_outputs)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.updated_at)}</TableCell></TableRow>)}</TableBody></Table>}
    </section>
  );
}

function WorkSelect({ label, value, onChange, items, includeUnassigned = false }: { label: string; value: string; onChange: (value: string) => void; items: string[]; includeUnassigned?: boolean }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="h-9 min-w-32 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{includeUnassigned && <SelectItem value="unassigned">Unassigned</SelectItem>}{items.map((item) => <SelectItem key={item} value={item}>{productFieldLabel(item)}</SelectItem>)}</SelectContent></Select>;
}

export function DealWork({
  dealId,
  workspaceId,
  experience,
  currency,
  dealCapabilities,
  onRefresh,
  onRefreshPosition,
  onOpenEvidence,
}: {
  dealId: string;
  workspaceId: string | null;
  experience?: DealWorkExperience;
  currency: string;
  dealCapabilities?: DealCapabilities;
  onRefresh: () => Promise<unknown>;
  onRefreshPosition: () => Promise<unknown>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
}) {
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  if (!experience) {
    return (
      <EmptyState
        title="Work not found"
        description="This assignment may have moved, been archived, or no longer be available."
        action={(
          <button
            type="button"
            onClick={() => navigateWorkspace(dealWorkListPath(dealId))}
            className="ui-control-copy bg-foreground px-3 py-1.5 text-background"
          >
            View Work
          </button>
        )}
      />
    );
  }

  const { work, revisions } = experience;
  const scope = work.scope as Record<string, unknown>;
  const setStatus = async (
    status: 'in_review' | 'completed' | 'cancelled',
    changeSummary: string,
  ) => {
    setIsChangingStatus(true);
    try {
      await creApi.updateProfessionalWork(dealId, work.professional_work_id, {
        expected_version: work.version,
        change_summary: changeSummary,
        status,
      });
      await Promise.all([onRefresh(), onRefreshPosition()]);
      notify.success(status === 'in_review' ? 'Work submitted for review' : status === 'completed' ? 'Work completed' : 'Work cancelled');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The assignment could not be updated.');
    } finally {
      setIsChangingStatus(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="border-b border-border pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs text-muted-foreground">{productFieldLabel(work.assignment_type)}</p>
            <h2 className="mt-2 text-lg text-foreground">{work.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{work.purpose}</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>{assignmentStatusLabel(work.status)}</span>
            <span>v{work.version}</span>
          </div>
        </div>

        {work.needs_attention && (
          <div className="mt-5 flex max-w-3xl items-start gap-2 border-y border-border py-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <div>
              <p className="text-sm text-foreground">Action required</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {work.attention_reason || work.next_action || 'Review the outstanding matter before production can continue.'}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          <WorkFact label="Subject" value={productFieldLabel(work.subject_type)} />
          <WorkFact label="Natural production surface" value={productFieldLabel(work.natural_surface)} />
          <WorkFact label="Status" value={assignmentStatusLabel(work.status)} />
          <WorkFact label="Owner" value={work.owner_user_id || 'Unassigned'} />
          <WorkFact label="Reviewer" value={work.reviewer_user_id || 'Unassigned'} />
          <WorkFact label="Due" value={formatProductDate(work.due_at)} />
          <WorkFact label="Version" value={`v${work.version}`} />
          <WorkFact label="Evidence cut-off" value={formatProductDate(work.source_cutoff_at)} />
        </div>

        <div className="mt-6 grid gap-6 border-t border-border pt-5 lg:grid-cols-2">
          <WorkFact label="Instruction" value={work.instructions || work.purpose} />
          <WorkFact label="Scope" value={valueLabel(work.scope)} />
          <WorkFact label="Expected output" value={valueLabel(work.expected_outputs)} />
          <WorkFact label="Exclusions" value={work.exclusions.length > 0 ? valueLabel(work.exclusions) : 'None recorded'} />
          <WorkFact label="Approved assumptions" value={valueLabel(scope.approved_assumptions)} />
          <WorkFact label="Required review" value={valueLabel(scope.required_review)} />
          <WorkFact label="Completion criteria" value={valueLabel(scope.completion_criteria)} />
        </div>

        {(work.capabilities.can_submit_for_review || work.capabilities.can_complete || work.capabilities.can_cancel) && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
            {work.capabilities.can_submit_for_review && (
              <button type="button" disabled={isChangingStatus} onClick={() => void setStatus('in_review', 'Submitted for professional review')} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">
                Submit for review
              </button>
            )}
            {work.capabilities.can_complete && (
              <button type="button" disabled={isChangingStatus} onClick={() => void setStatus('completed', 'Completed after professional review')} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">
                Complete work
              </button>
            )}
            {work.capabilities.can_cancel && (
              <button type="button" disabled={isChangingStatus} onClick={() => void setStatus('cancelled', 'Cancelled by an authorized user')} className="ui-control-copy px-3 py-2 text-muted-foreground disabled:opacity-40">
                Cancel
              </button>
            )}
            <span className="ml-auto text-xs text-muted-foreground">
              {revisions.length === 0 ? 'Original scope' : `${revisions.length} recorded revision${revisions.length === 1 ? '' : 's'}`}
            </span>
          </div>
        )}
      </section>

      <section><h2 className="mb-3 text-sm text-foreground">Work position</h2><div className="grid gap-x-8 gap-y-5 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4"><WorkFact label="Current component" value={work.components[work.components.length - 1] ? productFieldLabel(work.components[work.components.length - 1].component_type) : 'Not started'} /><WorkFact label="Completed components" value={valueLabel(scope.completed_components ?? work.component_counts)} /><WorkFact label="Remaining components" value={valueLabel(scope.remaining_components)} /><WorkFact label="Material blockers" value={work.needs_attention ? 'Action required' : 'None'} /><WorkFact label="Required evidence" value={valueLabel(scope.required_evidence)} /><WorkFact label="Required professional judgment" value={valueLabel(scope.required_professional_judgment)} /><WorkFact label="Stale-work warning" value={scope.stale ? 'Work may be stale' : 'Current'} /></div></section>

      {revisions.length > 0 && <section><h2 className="mb-3 text-sm text-foreground">Assignment revisions</h2><Table><TableHeader><TableRow>{['Version', 'Change summary', 'Changed by', 'Changed at'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{[...revisions].sort((left, right) => right.version - left.version).map((revision) => <TableRow key={revision.revision_id}><TableCell className="px-3 py-3 text-xs">v{revision.version}</TableCell><TableCell className="px-3 py-3 text-sm text-foreground">{revision.change_summary}</TableCell><TableCell className="px-3 py-3 text-xs">{revision.changed_by_user_id}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(revision.created_at)}</TableCell></TableRow>)}</TableBody></Table></section>}

      {experience.naturalSurface === 'tabular' ? (
        workspaceId ? (
          <DealTabularReviews
            dealId={dealId}
            workspaceId={workspaceId}
            documents={experience.documents}
            reviewIds={experience.reviews.map((review) => review.id)}
            initialReviews={experience.reviews}
            professionalWorkId={work.professional_work_id}
            onWorkRefresh={onRefresh}
          />
        ) : (
          <EmptyState title="Workspace unavailable" description="Select a workspace to open this review." />
        )
      ) : experience.naturalSurface === 'analysis' ? (
        <DealAnalysis
          dealId={dealId}
          runs={experience.runs}
          schema={experience.schema}
          deliverables={experience.deliverables}
          currency={currency}
          capabilities={dealCapabilities}
          onRefresh={onRefresh}
        />
      ) : experience.naturalSurface === 'diligence' ? (
        <DealDiligence
          dealId={dealId}
          issues={experience.issues}
          canManage={dealCapabilities?.can_manage_diligence ?? false}
          onRefresh={onRefresh}
          onOpenEvidence={onOpenEvidence}
        />
      ) : experience.deliverables.length > 0 ? (
        <DealProfessionalWork dealId={dealId} deliverables={experience.deliverables} />
      ) : (
        <EmptyState
          title="The work product is not ready yet"
          description="Cyrenza will place the versioned output here when production is complete."
        />
      )}
    </div>
  );
}
