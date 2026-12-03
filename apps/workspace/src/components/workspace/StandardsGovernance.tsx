import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { creApi } from '@/lib/api/cre';
import { useAuthStore, useWorkspacesStore } from '@/stores';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { Textarea } from '@/components/ui/primitives/textarea';
import { Button } from '@/components/ui/primitives/button';
import { canReviewStandardProposals } from './firm-intelligence-navigation';

export function StandardsGovernance() {
  const user = useAuthStore((state) => state.user);
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const workspaceRole = useWorkspacesStore((state) => state.workspaces.get(workspaceId)?.user_role);
  const canReview = canReviewStandardProposals(user?.roles, workspaceRole);
  const [offset, setOffset] = useState(0);
  const [note, setNote] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected' | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const query = useQuery({ queryKey: ['standards-governance', user?.tenant_id, workspaceId, offset], queryFn: () => creApi.listStandardCandidates({ workspace_id: workspaceId, offset, limit: 25 }), enabled: Boolean(workspaceId && canReview) });
  const candidate = query.data?.candidates.find((item) => item.candidate_id === selected);
  async function review() {
    if (!candidate || !decision) return;
    setBusy(true);
    setReviewError('');
    try {
      await creApi.reviewStandardCandidate(candidate.candidate_id, { decision, note: note.trim() });
      setDecision(null); setNote(''); setSelected(null);
      await query.refetch();
      notify.success('Review recorded. A review does not activate a Firm Standard.');
    } catch (error) { setReviewError(error instanceof Error ? error.message : 'Could not record the review.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="space-y-1">
      <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
        Read the reasoning behind proposed changes before recording a review. Approval here does not publish or activate a Standard.
      </p>
      <section className="border border-border/40 bg-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Standards governance</h2>
          <Button variant="outline" size="sm" onClick={() => navigateWorkspace('/firm-intelligence/standards')}>
            {canReview ? 'Read published Standards' : 'Read Standards'}
          </Button>
        </div>
        {!canReview ? (
          <p className="text-sm text-muted-foreground">An authorized firm administrator can review proposed changes. You can read the firm’s published Standards.</p>
        ) : query.isLoading ? (
          <p role="status" className="text-sm text-muted-foreground">Loading proposals…</p>
        ) : query.isError ? (
          <div role="alert" className="text-sm text-muted-foreground">
            Could not load proposals. <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>Try again</Button>
          </div>
        ) : query.data?.candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No proposed changes.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {query.data?.candidates.map((item) => (
              <li key={item.candidate_id} className="py-4">
                <button
                  type="button"
                  className="w-full text-left"
                  aria-expanded={selected === item.candidate_id}
                  onClick={() => { setSelected(selected === item.candidate_id ? null : item.candidate_id); setNote(''); }}
                >
                  <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">{item.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.status === 'proposed' ? 'Awaiting review' : item.status === 'approved' ? 'Reviewed — not yet published' : item.status === 'promoted' ? 'Included in a draft Standard' : item.status}
                  </p>
                </button>
                {selected === item.candidate_id && (
                  <div className="mt-4 space-y-4 text-sm text-foreground">
                    <p className="whitespace-pre-wrap">{item.rationale}</p>
                    {typeof item.proposed_rule.description === 'string' && <p className="whitespace-pre-wrap text-muted-foreground">{item.proposed_rule.description}</p>}
                    {item.review_note && <p className="text-muted-foreground">Review: {item.review_note}</p>}
                    {item.status === 'proposed' && (
                      <>
                        <label className="block text-xs text-muted-foreground">
                          Review note
                          <Textarea aria-label="Review note" className="mt-1.5 min-h-24" value={note} onChange={(event) => setNote(event.target.value)} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" disabled={busy || note.trim().length < 3} onClick={() => setDecision('approved')}>Approve proposal</Button>
                          <Button variant="outline" size="sm" disabled={busy || note.trim().length < 3} onClick={() => setDecision('rejected')}>Reject proposal</Button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {canReview && (offset > 0 || query.data?.has_more) && (
          <nav className="flex gap-2" aria-label="Proposal pages">
            <Button variant="outline" size="sm" disabled={!offset} onClick={() => { setOffset(Math.max(0, offset - 25)); setSelected(null); }}>Previous</Button>
            <Button variant="outline" size="sm" disabled={!query.data?.has_more} onClick={() => { setOffset(offset + 25); setSelected(null); }}>Next</Button>
          </nav>
        )}
      </section>
      <EditMenuDialog open={Boolean(decision)} onClose={() => { if (!busy) setDecision(null); }} busy={busy}
        title={decision === 'approved' ? 'Approve this proposal?' : 'Reject this proposal?'} description="This records your review. It does not activate firm policy.">
        {reviewError && <p role="alert" className="text-sm text-destructive">{reviewError}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setDecision(null)}>Cancel</Button>
          <Button type="button" size="sm" disabled={busy} onClick={() => { void review(); }}>{busy ? 'Recording…' : 'Record review'}</Button></div>
      </EditMenuDialog>
    </div>
  );
}
