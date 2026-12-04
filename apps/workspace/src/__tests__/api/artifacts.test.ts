import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, download, get } = vi.hoisted(() => ({
  del: vi.fn(),
  download: vi.fn(),
  get: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, download, get }));

import { artifactsApi } from '@/lib/api/artifacts';

describe('CRE work-product frontend contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses the backend-owned workspace pagination envelope', async () => {
    get.mockResolvedValue({ items: [], total: 0, limit: 50, offset: 0 });

    const response = await artifactsApi.listByWorkspace('workspace-1', {
      artifact_type: 'underwriting_model',
      limit: 50,
      offset: 0,
    });

    expect(get).toHaveBeenCalledWith('/workspaces/workspace-1/artifacts', {
      artifact_type: 'underwriting_model',
      limit: 50,
      offset: 0,
    });
    expect(response).toEqual({ items: [], total: 0, limit: 50, offset: 0 });
  });

  it('returns revision transitions from the typed revision envelope', async () => {
    const transition = {
      from_artifact_id: 'artifact-v1',
      to_artifact_id: 'artifact-v2',
      from_version: 1,
      to_version: 2,
      size_bytes_delta: 100,
      quality_score_delta: 0.1,
      review_status_transition: 'not_reviewed → passed',
      review_issue_count_delta: -1,
      title_changed: false,
    };
    get.mockResolvedValue({
      artifact_id: 'artifact-v2',
      chain_length: 2,
      transitions: [transition],
    });

    await expect(artifactsApi.getRevisionsDiff('artifact-v2')).resolves.toEqual([
      transition,
    ]);
    expect(get).toHaveBeenCalledWith('/artifacts/artifact-v2/revisions-diff');
  });

  it('downloads work products through the authenticated BFF route', async () => {
    const blob = new Blob(['model']);
    download.mockResolvedValue(blob);

    await expect(artifactsApi.download('artifact-1')).resolves.toBe(blob);
    expect(download).toHaveBeenCalledWith('/artifacts/artifact-1/download');
  });
});
