import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi, navigateWorkspace, notify } = vi.hoisted(() => ({
  creApi: { updateProfessionalWork: vi.fn() },
  navigateWorkspace: vi.fn(),
  notify: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace }));
vi.mock('@/lib/notify', () => ({ notify }));
vi.mock('@/components/workspace/DealAnalysis', () => ({
  DealAnalysis: () => <div>Analysis surface</div>,
}));
vi.mock('@/components/workspace/DealDiligence', () => ({
  DealDiligence: () => <div>Diligence surface</div>,
}));
vi.mock('@/components/workspace/DealProfessionalWork', () => ({
  DealProfessionalWork: () => <div>Deliverable surface</div>,
}));
vi.mock('@/components/workspace/DealTabularReviews', () => ({
  DealTabularReviews: () => <div>Tabular surface</div>,
}));

import { DealWork, DealWorkList } from '@/components/workspace/DealWork';
import type { DealWorkExperience } from '@/lib/experience/deals';

function analysisExperience(): DealWorkExperience {
  return {
    naturalSurface: 'analysis',
    revisions: [{
      revision_id: 'revision-1',
      version: 1,
      change_summary: 'Assignment scoped',
      changed_by_user_id: 'user-1',
      snapshot: {},
      created_at: '2026-08-24T10:00:00Z',
    }],
    work: {
      professional_work_id: 'work-1',
      workspace_id: 'workspace-1',
      deal_id: 'deal-1',
      assignment_type: 'acquisition_underwriting',
      subject_type: 'deal',
      subjects: [],
      title: 'Reconstruct the acquisition underwriting',
      purpose: 'Prepare the reviewed analysis required for the investment decision.',
      instructions: 'Reconcile the property evidence and produce the underwriting.',
      scope: { property: 'Lund Pointe', scenarios: ['base', 'downside'] },
      exclusions: ['Legal opinion'],
      expected_outputs: ['Underwriting model', 'Investment memorandum'],
      source_cutoff_at: '2026-08-24T09:00:00Z',
      due_at: '2026-08-26T17:00:00Z',
      owner_user_id: null,
      reviewer_user_id: null,
      status: 'in_progress',
      version: 4,
      needs_attention: true,
      attention_reason: 'Confirm the market rent assumption.',
      action_required_by_user_id: 'user-1',
      next_action: 'Confirm the assumption',
      natural_surface: 'analysis',
      components: [],
      component_counts: {},
      capabilities: {
        can_edit: true,
        can_submit_for_review: true,
        can_review: false,
        can_complete: false,
        can_cancel: true,
        can_attach_components: true,
      },
      created_by_user_id: 'user-1',
      created_at: '2026-08-24T08:00:00Z',
      updated_at: '2026-08-24T10:00:00Z',
      started_at: '2026-08-24T08:05:00Z',
      completed_at: null,
    },
    runs: [],
    schema: {
      deal_id: 'deal-1',
      title: 'Acquisition underwriting',
      description: 'Deterministic property underwriting.',
      engine: 'acquisition_underwriting',
      fields: [],
      professional_depth: {},
    },
    deliverables: [],
  };
}

describe('Deal Work experience', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists bounded assignments without turning their natural surface into product navigation', () => {
    const experience = analysisExperience();
    render(<DealWorkList dealId="deal-1" work={[experience.work]} />);

    expect(screen.getByText('Reconstruct the acquisition underwriting')).toBeInTheDocument();
    expect(screen.getByText('Acquisition underwriting')).toBeInTheDocument();
    expect(screen.getByText('Action required')).toBeInTheDocument();
    expect(screen.queryByText('Analysis')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reconstruct the acquisition underwriting/i }));
    expect(navigateWorkspace).toHaveBeenCalledWith('/deals/deal-1/work/work-1');
  });

  it('keeps scope, evidence boundary, attention, and lifecycle attached to the assignment', async () => {
    creApi.updateProfessionalWork.mockResolvedValue({ professional_work: {} });
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    const onRefreshPosition = vi.fn().mockResolvedValue(undefined);
    render(
      <DealWork
        dealId="deal-1"
        workspaceId="workspace-1"
        experience={analysisExperience()}
        currency="USD"
        onRefresh={onRefresh}
        onRefreshPosition={onRefreshPosition}
        onOpenEvidence={vi.fn()}
      />,
    );

    expect(screen.getByText('Confirm the market rent assumption.')).toBeInTheDocument();
    expect(screen.getByText(/Property: Lund Pointe/)).toBeInTheDocument();
    expect(screen.getByText(/Underwriting model/)).toBeInTheDocument();
    expect(screen.getByText('Analysis surface')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    await waitFor(() => expect(creApi.updateProfessionalWork).toHaveBeenCalledWith(
      'deal-1',
      'work-1',
      {
        expected_version: 4,
        change_summary: 'Submitted for professional review',
        status: 'in_review',
      },
    ));
    expect(onRefresh).toHaveBeenCalled();
    expect(onRefreshPosition).toHaveBeenCalled();
  });
});
