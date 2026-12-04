import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { Artifacts } from '@/components/ui/chat/message-item/Artifacts';
import { ArtifactVersionsModal } from '@/components/workspace/ArtifactVersionsModal';

const mocks = vi.hoisted(() => ({ download: vi.fn(), preview: vi.fn(), notice: vi.fn() }));
vi.mock('@/lib/api', () => ({ artifactsApi: { download: mocks.download, getPreview: mocks.preview }, getApiBaseUrl: () => '/api/backend/v1' }));
vi.mock('@/lib/notify', () => ({ notify: { error: mocks.notice } }));
vi.mock('@/hooks/useArtifacts', () => ({ useDeleteArtifact: () => ({ mutateAsync: vi.fn(), isPending: false }), useArtifactVersions: () => ({
  data: [{ artifact_id: 'retained-v1', version: 1, is_latest: false, size_bytes: 20, created_at: '2026-10-01T00:00:00Z' }], isLoading: false, error: null,
}) }));
vi.mock('@/components/ui/chat/artifact-citations-drawer', () => ({ ArtifactCitationsDrawer: () => null }));
vi.mock('@/components/workspace/ArtifactFullViewModal', () => ({ ArtifactFullViewModal: () => null }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.preview.mockResolvedValue({ has_preview: false });
  mocks.download.mockResolvedValue(new Blob(['Retained original bytes']));
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  URL.createObjectURL = vi.fn(() => 'blob:controlled-version');
  URL.revokeObjectURL = vi.fn();
});

it('cannot restore filing controls or private review panels from historical metadata', async () => {
  render(<Artifacts artifacts={[{ artifact_id: 'saved', type: 'document', title: 'Saved recommendation', format: 'pdf', download_url: '/v1/artifacts/saved/download',
    actions: ['save_to_vault', 'connect_to_deal'], synthesis: { review_status: 'passed', quality_notes: ['PRIVATE REVIEW'], format_suggestion: { to: 'docx', reason: 'PRIVATE SUGGESTION' } } as never }]} />);
  await userEvent.click(screen.getByTitle('More'));
  expect(screen.getByRole('menuitem', { name: 'Versions' })).toBeVisible();
  expect(screen.queryByText(/Save to Vault|Continue in a Deal|Quality notes|Reviewed|Re-render|PRIVATE REVIEW/)).not.toBeInTheDocument();
});

it('downloads the selected retained artifact rather than the current artifact', async () => {
  render(<ArtifactVersionsModal artifactId="current-v2" artifactTitle="Recommendation" open onOpenChange={vi.fn()} />);
  await userEvent.click(screen.getByTitle('Download this version'));
  await waitFor(() => expect(mocks.download).toHaveBeenCalledWith('retained-v1'));
  expect(mocks.download).not.toHaveBeenCalledWith('current-v2');
});
