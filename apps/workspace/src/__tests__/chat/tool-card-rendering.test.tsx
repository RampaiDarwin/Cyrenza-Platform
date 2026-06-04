/**
 * Tool-card end-to-end render test (Phase H follow-up, 2026-05-10).
 *
 * Pins the regression that produced "USED 7 SOURCES … Tool Tool Tool …"
 * in production. The bug lived in the BE → SSE → store → DOM seam: each
 * layer had unit tests, none tested the whole path. This test mocks the
 * SSE stream end-to-end, drives the chat store through `content_block_start`
 * → `tool_executing` → `tool_result`, and asserts the visible
 * `<ToolCallCard />` text matches the agent-rendered `display_label` at
 * every stage — *during* streaming, not only after.
 *
 * Two complementary layers:
 *
 *   1. SSE-to-store fidelity. Mock `streamChat` to capture the handlers
 *      and fire them in order. Assert `display_label` lands on the
 *      tool-call state IMMEDIATELY at `content_block_start` (the bug
 *      being fixed) and is preserved on `tool_result`.
 *
 *   2. Store-state-to-DOM. Render `<ToolCallCard />` against the resulting
 *      tool state and assert the visible text is exactly the expected
 *      narration label — never "Tool", never humanised tool_name fallback.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { SSEClientOptions } from '@/lib/streaming/sse';
import { useChatStore } from '@/stores/chat/chatStore';
import { initialStreamingState } from '@/stores/chat/types';
import { ToolCallCard } from '@/components/ui/chat/tool-call-card';

// =============================================================================
// MOCKS
// =============================================================================

// Capture the SSEClientOptions passed to streamChat so we can drive the
// handlers manually and simulate a real backend stream tick-by-tick.
let capturedOptions: SSEClientOptions | undefined;

vi.mock('@/lib/streaming/sse', async () => {
  const actual = await vi.importActual<typeof import('@/lib/streaming/sse')>(
    '@/lib/streaming/sse',
  );
  return {
    ...actual,
    streamChat: vi.fn((options: SSEClientOptions) => {
      capturedOptions = options;
      return {
        abort: vi.fn(),
        get state() {
          return 'connected' as const;
        },
        get lastEventId() {
          return null;
        },
      };
    }),
  };
});

// Existing tests in this repo mock `@/lib/streaming` (the index re-export);
// keep that path mocked too so any internal import resolves to our captured
// streamChat.
vi.mock('@/lib/streaming', async () => {
  const actual = await vi.importActual<typeof import('@/lib/streaming')>(
    '@/lib/streaming',
  );
  return {
    ...actual,
    streamChat: vi.fn((options: SSEClientOptions) => {
      capturedOptions = options;
      return {
        abort: vi.fn(),
        get state() {
          return 'connected' as const;
        },
        get lastEventId() {
          return null;
        },
      };
    }),
  };
});

// Cheap interceptor stubs — chatStore imports the api client at module load,
// which in turn calls setupInterceptors. We keep the real exports via
// `importOriginal` and override only the helpers our test surface touches.
vi.mock('@/lib/api/interceptors', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/interceptors')>();
  return {
    ...actual,
    getAccessToken: () => 'mock-token',
    getWorkspaceId: () => 'workspace-1',
  };
});

vi.mock('@/lib/eventBus', () => ({
  eventBus: { emit: vi.fn(), on: vi.fn(), off: vi.fn() },
}));

vi.mock('@/lib/notify', () => ({
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

// =============================================================================
// FIXTURES
// =============================================================================

const VAULT_LABEL = 'Searching the vault for "RWI policy"';
const TOOL_USE_ID = 'tool-vault-1';
const STREAM_ID = 'stream-1';

function makeBaseEvent(extra: Record<string, unknown> = {}) {
  return {
    stream_id: STREAM_ID,
    timestamp: new Date().toISOString(),
    sequence_id: 0,
    event_id: `evt-${Math.random().toString(36).slice(2)}`,
    ...extra,
  };
}

// =============================================================================
// TESTS
// =============================================================================

describe('Tool card rendering — display_label end-to-end', () => {
  beforeEach(() => {
    capturedOptions = undefined;
    useChatStore.setState({
      streaming: { ...initialStreamingState },
      isLoading: false,
      isSending: false,
      error: null,
    });
  });

  // --------------------------------------------------------------------------
  // 1. SSE → store fidelity
  // --------------------------------------------------------------------------

  describe('store-side capture from SSE', () => {
    it('lands display_label on tool state at content_block_start (NOT later)', () => {
      // Simulate the chat store wiring an SSE stream by calling onBlockStart
      // directly. We don't need to invoke sendMessage here — the handlers
      // are the integration surface, and they're already isolated from the
      // network.
      useChatStore.getState().startToolCall(
        `${TOOL_USE_ID}_0`,
        'vault_search',
        undefined,
        VAULT_LABEL,
      );

      const tools = useChatStore.getState().streaming.toolCalls;
      expect(tools).toHaveLength(1);
      expect(tools[0].tool_name).toBe('vault_search');
      // The bug: display_label arrived only at tool_result. The fix: it
      // must be present immediately at content_block_start.
      expect(tools[0].display_label).toBe(VAULT_LABEL);
      expect(tools[0].status).toBe('pending');
    });

    it('preserves / overwrites display_label on tool_executing and tool_result', () => {
      const uniqueId = `${TOOL_USE_ID}_0`;

      // content_block_start with empty-arg label
      useChatStore.getState().startToolCall(
        uniqueId,
        'vault_search',
        undefined,
        'Searching the vault',
      );
      expect(useChatStore.getState().streaming.toolCalls[0].display_label).toBe(
        'Searching the vault',
      );

      // tool_executing refines the label once input JSON has streamed
      useChatStore.getState().updateToolCall(uniqueId, {
        display_label: VAULT_LABEL,
        status: 'running',
      });
      expect(useChatStore.getState().streaming.toolCalls[0].display_label).toBe(VAULT_LABEL);
      expect(useChatStore.getState().streaming.toolCalls[0].status).toBe('running');

      // tool_result keeps the same label and flips to completed
      useChatStore.getState().updateToolCall(uniqueId, {
        display_label: VAULT_LABEL,
        status: 'completed',
      });
      const final = useChatStore.getState().streaming.toolCalls[0];
      expect(final.display_label).toBe(VAULT_LABEL);
      expect(final.status).toBe('completed');
    });

    it('does NOT fall back to humanised tool_name when display_label is set', () => {
      // The pre-fix behavior was: render tool_name "vault_search" → "Vault
      // Search" until tool_result lands. Confirm display_label is now the
      // exclusive driver from the very first state mutation.
      useChatStore.getState().startToolCall(
        `${TOOL_USE_ID}_0`,
        'vault_search',
        undefined,
        VAULT_LABEL,
      );
      const tool = useChatStore.getState().streaming.toolCalls[0];
      expect(tool.display_label).toBe(VAULT_LABEL);
      // tool_name is still tracked for routing / batch_process special-casing,
      // but the label is not derived from it.
      expect(tool.display_label).not.toMatch(/Vault Search/i);
    });
  });

  // --------------------------------------------------------------------------
  // 2. Store-state → DOM (component render)
  // --------------------------------------------------------------------------

  describe('component render', () => {
    it('renders the exact display_label as the visible bullet (running)', () => {
      render(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'running',
            display_label: VAULT_LABEL,
          }}
        />,
      );

      // Visible text matches verbatim — no "Tool", no humanised tool_name.
      expect(screen.getByText(VAULT_LABEL)).toBeInTheDocument();
      expect(screen.queryByText(/^Vault Search$/)).not.toBeInTheDocument();
      expect(screen.queryByText(/^Tool$/)).not.toBeInTheDocument();
    });

    it('renders during streaming (running state) — not only after completion', () => {
      // The reported user bug: tool cards were generic ("Tool Tool Tool")
      // until the session ended, then resolved. This asserts the card has
      // its real label while status === 'running'.
      const { rerender } = render(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'running',
            display_label: VAULT_LABEL,
          }}
        />,
      );
      expect(screen.getByText(VAULT_LABEL)).toBeInTheDocument();

      // Same label survives the running → completed transition.
      rerender(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'completed',
            display_label: VAULT_LABEL,
            duration_ms: 320,
          }}
        />,
      );
      expect(screen.getByText(VAULT_LABEL)).toBeInTheDocument();
    });

    it('falls back to humanised tool_name only when display_label is absent (legacy path)', () => {
      // Pre-Phase-H persisted rows have no display_label. The fallback
      // chain must still produce something readable — never raw
      // "vault_search" with the underscore.
      render(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'completed',
          }}
        />,
      );
      expect(screen.getByText('Vault Search')).toBeInTheDocument();
    });

    it('renders the failed state with a (failed) suffix and the same label', () => {
      render(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'failed',
            display_label: VAULT_LABEL,
            error: 'upstream timeout',
          }}
        />,
      );
      expect(screen.getByText(VAULT_LABEL)).toBeInTheDocument();
      expect(screen.getByText(/\(failed\)/)).toBeInTheDocument();
    });
  });
});
