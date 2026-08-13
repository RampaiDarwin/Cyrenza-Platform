import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { listFiles } = vi.hoisted(() => ({ listFiles: vi.fn() }));

vi.mock('@/lib/api', () => ({
  authApi: {},
  workspacesApi: {},
  vaultApi: {
    listFiles,
  },
}));

vi.mock('@/lib/eventBus', () => ({
  eventBus: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

import { useVaultFiles } from '@/hooks/useVault';
import { useAuthStore } from '@/stores/auth/authStore';

describe('Vault BFF authentication', () => {
  beforeEach(() => {
    listFiles.mockReset();
    listFiles.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      page_size: 100,
      has_more: false,
      next_cursor: null,
    });
    useAuthStore.setState({ currentWorkspaceId: 'workspace-1' });
  });

  it('loads Vault files when a workspace exists without requiring a browser bearer token', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    renderHook(() => useVaultFiles(), { wrapper });

    await waitFor(() => expect(listFiles).toHaveBeenCalledTimes(1));
  });
});
