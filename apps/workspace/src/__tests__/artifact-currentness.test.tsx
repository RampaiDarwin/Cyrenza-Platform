import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { ApiError } from '@/lib/api/errors';

const api = vi.hoisted(() => ({ get: vi.fn(), getViewBlob: vi.fn() }));
vi.mock('@/lib/api', () => ({ artifactsApi: api }));
vi.mock('@/components/ui/overlay/dotted-dialog', () => ({
  Dialog: ({ open, children }: { open: boolean; children: React.ReactNode }) => open ? <div>{children}</div> : null,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));
vi.mock('@/components/workspace/DocumentRenderer', () => ({
  DocumentRenderer: ({ blob, error }: { blob: Blob | null; error: string | null }) => (
    <div>{error ? <p role="alert">{error}</p> : blob ? <p>Document bytes</p> : <p>Loading</p>}</div>
  ),
}));

const props = { artifactId: 'draft-a', title: 'Lender comparison', format: 'docx', open: true, onOpenChange: vi.fn() };

describe('document currentness', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.get.mockResolvedValue({ metadata: { is_stale: false } });
    api.getViewBlob.mockResolvedValue(new Blob(['Preserved draft']));
  });

  it('shows the preserved document with its out-of-date warning', async () => {
    api.get.mockResolvedValue({ metadata: { is_stale: true } });
    render(<ArtifactFullViewModal {...props} />);
    expect(await screen.findByRole('status')).toHaveTextContent('Out of date');
    expect(screen.getByText('Document bytes')).toBeInTheDocument();
    expect(api.getViewBlob).toHaveBeenCalledWith('draft-a');
  });

  it('rechecks currentness on reopen', async () => {
    const view = render(<ArtifactFullViewModal {...props} />);
    await screen.findByText('Document bytes');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    view.rerender(<ArtifactFullViewModal {...props} open={false} />);
    api.get.mockResolvedValue({ metadata: { is_stale: true } });
    view.rerender(<ArtifactFullViewModal {...props} />);
    expect(await screen.findByRole('status')).toHaveTextContent('preserved earlier version');
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('does not show cached inline content after access fails', async () => {
    api.get.mockRejectedValue(new ApiError('Resource not found', 'NOT_FOUND', 404));
    render(<ArtifactFullViewModal {...props} inlineContent="Previously available private content" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('no longer available');
    expect(screen.queryByText('Document bytes')).not.toBeInTheDocument();
    expect(api.getViewBlob).not.toHaveBeenCalled();
  });

  it('ignores a late response for a different document', async () => {
    let resolveOld!: (value: { metadata: { is_stale: boolean } }) => void;
    api.get.mockReturnValueOnce(new Promise((resolve) => { resolveOld = resolve; }));
    const view = render(<ArtifactFullViewModal {...props} />);
    view.rerender(<ArtifactFullViewModal {...props} artifactId="draft-b" />);
    await screen.findByText('Document bytes');
    await act(async () => resolveOld({ metadata: { is_stale: true } }));
    await waitFor(() => expect(api.getViewBlob).toHaveBeenCalledTimes(1));
    expect(api.getViewBlob).toHaveBeenCalledWith('draft-b');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
