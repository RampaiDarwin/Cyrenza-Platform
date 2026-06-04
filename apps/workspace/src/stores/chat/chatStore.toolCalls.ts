/**
 * Tool-calls slice — extracted from chatStore.ts 2026-05-10 (Tier 2C, slice
 * #2 after the artifacts proof-of-concept).
 *
 * The seven actions in this slice are the lifecycle of a streaming
 * tool-use card:
 *   addToolCall       — initial dedupe + segment append
 *   updateToolCall    — partial patch (used everywhere status / display_label
 *                       / input / output etc. need to refresh)
 *   startToolCall     — addToolCall convenience wrapper for content_block_start
 *                       (tool_use)
 *   markToolExecuting — pending → running on tool_executing
 *   endToolCall       — running → completed/failed on tool_result, with a
 *                       defensive create-if-missing path for streams that
 *                       lost content_block_start
 *   appendToolResult  — accumulate streamed result chunks
 *   setToolProgress   — staged-progress (`tool_progress` event) for
 *                       long-running tools
 *
 * No external deps — these are pure state mutations against `streaming`,
 * so the factory only takes `set` + `get`. Same factory shape as
 * `createArtifactsSlice` in chatStore.artifacts.ts; chatStore.ts spreads
 * the returned object in its main `create()` callback.
 */

import type { StoreApi } from 'zustand';
import type { ChatStore, ToolCallState } from './types';

type ChatSet = StoreApi<ChatStore>['setState'];
type ChatGet = StoreApi<ChatStore>['getState'];

export interface ToolCallsSlice {
  addToolCall: ChatStore['addToolCall'];
  updateToolCall: ChatStore['updateToolCall'];
  startToolCall: ChatStore['startToolCall'];
  markToolExecuting: ChatStore['markToolExecuting'];
  endToolCall: ChatStore['endToolCall'];
  appendToolResult: ChatStore['appendToolResult'];
  setToolProgress: ChatStore['setToolProgress'];
}

export function createToolCallsSlice(
  set: ChatSet,
  get: ChatGet,
): ToolCallsSlice {
  return {
    addToolCall: (toolCall) => {
      // Deduplicate — same tool_id should not appear twice. If we see one,
      // we still mark it as the active tool so subsequent updates flow.
      if (get().streaming.toolCalls.some((tc) => tc.tool_id === toolCall.tool_id)) {
        set((state) => ({
          streaming: { ...state.streaming, activeToolId: toolCall.tool_id },
        }));
        return;
      }
      const newTool: ToolCallState = {
        tool_id: toolCall.tool_id,
        tool_name: toolCall.tool_name,
        status: toolCall.status,
        started_at: toolCall.started_at,
        description: toolCall.description,
        reasoning: toolCall.reasoning,
        result_chunks: [],
        // v4 May 2026 — display_label arrives on content_block_start now,
        // not just tool_executing/tool_result. Carry it onto the initial
        // tool state so the bullet renders the agent narration from the
        // moment the card opens (no "Tool"/"Vault Search" placeholder).
        display_label: toolCall.display_label,
      };
      set((state) => ({
        streaming: {
          ...state.streaming,
          toolCalls: [...state.streaming.toolCalls, newTool],
          activeToolId: toolCall.tool_id,
          segments: [
            ...state.streaming.segments,
            { type: 'tool_call' as const, tool_id: toolCall.tool_id },
          ],
        },
      }));
    },

    updateToolCall: (toolId, updates) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          toolCalls: state.streaming.toolCalls.map((tc) =>
            tc.tool_id === toolId ? { ...tc, ...updates } : tc,
          ),
        },
      }));
    },

    startToolCall: (toolId, toolName, description, displayLabel) => {
      get().addToolCall({
        tool_id: toolId,
        tool_name: toolName,
        status: 'pending',
        started_at: new Date().toISOString(),
        description,
        // v4 May 2026 — display_label arrives on content_block_start now
        // (computed from tool_name + narration_templates with empty args),
        // so tool cards have the agent-specific bullet from the moment
        // the tool block opens. tool_executing / tool_result may overwrite
        // with a refined label once input JSON has fully streamed.
        ...(displayLabel && { display_label: displayLabel }),
      });
    },

    markToolExecuting: (toolUseId) => {
      const match = get().streaming.toolCalls.find((tc) =>
        tc.tool_id.startsWith(toolUseId),
      );
      if (match && match.status === 'pending') {
        get().updateToolCall(match.tool_id, { status: 'running' });
      }
    },

    endToolCall: (toolId, success, resultPreview, error, durationMs) => {
      // Defensive: if content_block_start was missed, create a retroactive
      // tool card so the result has somewhere to land. This guards against
      // SSE truncation between content_block_start and tool_result.
      const exists = get().streaming.toolCalls.some(
        (tc) => tc.tool_id === toolId,
      );
      if (!exists) {
        get().addToolCall({
          tool_id: toolId,
          tool_name: 'unknown_tool',
          status: 'running',
          started_at: new Date().toISOString(),
        });
      }
      get().updateToolCall(toolId, {
        status: success ? 'completed' : 'failed',
        result_preview: resultPreview,
        error,
        duration_ms: durationMs,
      });
    },

    appendToolResult: (toolId, content) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          toolCalls: state.streaming.toolCalls.map((tc) =>
            tc.tool_id === toolId
              ? { ...tc, result_chunks: [...(tc.result_chunks || []), content] }
              : tc,
          ),
        },
      }));
    },

    setToolProgress: (toolUseId, progress) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          toolCalls: state.streaming.toolCalls.map((tc) =>
            tc.tool_id.startsWith(toolUseId)
              ? { ...tc, stagedProgress: progress }
              : tc,
          ),
        },
      }));
    },
  };
}
