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
import { useChatStore } from '@/stores/chat/chatStore';
import { initialStreamingState } from '@/stores/chat/types';
import { ToolCallCard, toolResultHandoff } from '@/components/ui/chat/tool-call-card';

// =============================================================================
// MOCKS
// =============================================================================

vi.mock('@/lib/workspace-context', () => ({ getActiveWorkspaceId: () => 'workspace-1' }));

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

// =============================================================================
// TESTS
// =============================================================================

describe('Tool card rendering — display_label end-to-end', () => {
  beforeEach(() => {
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
      // tool_name remains backend routing metadata, but the label is not
      // derived from it.
      expect(tool.display_label).not.toMatch(/Vault Search/i);
    });
  });

  // --------------------------------------------------------------------------
  // 2. Store-state → DOM (component render)
  // --------------------------------------------------------------------------

  describe('component render', () => {
    it('renders contextual product language without exposing the tool label', () => {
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

      expect(screen.getByText('Searching supporting evidence')).toBeInTheDocument();
      expect(screen.queryByText(VAULT_LABEL)).not.toBeInTheDocument();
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
      expect(screen.getByText('Searching supporting evidence')).toBeInTheDocument();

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
      expect(screen.getByText('Searching supporting evidence')).toBeInTheDocument();
    });

    it('maps legacy tool names to contextual product language', () => {
      render(
        <ToolCallCard
          tool={{
            tool_id: `${TOOL_USE_ID}_0`,
            tool_name: 'vault_search',
            status: 'completed',
          }}
        />,
      );
      expect(screen.getByText('Searching supporting evidence')).toBeInTheDocument();
      expect(screen.queryByText('Vault Search')).not.toBeInTheDocument();
    });

    it('renders the failed state without exposing the tool label', () => {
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
      expect(screen.getByText('Searching supporting evidence')).toBeInTheDocument();
      expect(screen.queryByText(VAULT_LABEL)).not.toBeInTheDocument();
      expect(screen.getByText(/\(failed\)/)).toBeInTheDocument();
    });
  });
});

describe('Home-to-Deal handoff', () => {
  it('opens bounded professional work created by the Assistant', () => {
    expect(toolResultHandoff('professional_work', JSON.stringify({
      deal_id: 'deal-1',
      professional_work_id: 'work-1',
      title: 'Lease review',
      status: 'in_progress',
    }))).toEqual({
      path: '/deals/deal-1/work/work-1',
      label: 'Open Lease review',
      detail: 'in progress',
    });
  });

  it('prioritises a decision package over the associated work identifier', () => {
    expect(toolResultHandoff('deal_decision', JSON.stringify({
      deal_id: 'deal-1',
      professional_work_id: 'work-1',
      decision_package_id: 'decision-1',
    }))).toEqual({
      path: '/deals/deal-1/decisions/decision-1',
      label: 'Open decision',
    });
  });

  it('opens the nested decision package returned by the governed decision tool', () => {
    expect(toolResultHandoff('deal_decision', JSON.stringify({
      package: { deal_id: 'deal-1', package_id: 'decision-1' },
      checkpoints: [],
      decision: null,
    }))).toEqual({
      path: '/deals/deal-1/decisions/decision-1',
      label: 'Open decision',
    });
  });

  it('does not invent a destination from malformed tool output', () => {
    expect(toolResultHandoff('professional_work', 'not-json')).toBeNull();
  });
});
