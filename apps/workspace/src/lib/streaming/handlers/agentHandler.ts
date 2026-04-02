/**
 * Cyrenza Agent Stream Handler — Content-Block Model
 *
 * Handles SSE streaming for agent execution using the Anthropic-aligned
 * content-block model (message_start, content_block_start/delta/stop,
 * message_delta, message_stop).
 *
 * Tracks text content from `text_delta` blocks, thinking from `thinking_delta`
 * blocks, tool calls from `tool_use` blocks, and artifacts from `artifact` blocks.
 */

import { useAgentsStore } from '@/stores';
import { getApiUrl } from '@/lib/env';
import { eventBus } from '@/lib/eventBus';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type {
  MessageStartEvent,
  ContentBlockStartEvent,
  ContentBlockDeltaEvent,
  ContentBlockStopEvent,
  MessageDeltaEvent,
  StreamErrorEvent,
  ConnectionState,
  ContentBlock,
} from '../types';

// =============================================================================
// TYPES
// =============================================================================

export interface AgentExecuteRequest {
  agentId: string;
  input: string;
  context?: Record<string, unknown>;
  conversationId?: string;
  workspaceId?: string;
  tools?: string[];
}

export interface ArtifactInfo {
  id?: string;
  type: string;
  title: string;
  downloadUrl?: string;
  sizeBytes?: number;
}

export interface AgentStreamCallbacks {
  onStart?: (executionId: string) => void;
  onToken?: (token: string, fullContent: string) => void;
  onThinking?: (thought: string) => void;
  onToolCall?: (tool: string, status: 'start' | 'end', data: unknown) => void;
  /** Fired on content_block_start for artifact blocks */
  onArtifact?: (artifact: ArtifactInfo) => void;
  /** Fired on each artifact_content_delta — use to stream into preview panel */
  onArtifactContent?: (artifact: ArtifactInfo, chunk: string, fullContent: string) => void;
  /** Fired on content_block_stop for artifact blocks — metadata has artifact_id, download_url */
  onArtifactComplete?: (artifact: ArtifactInfo, fullContent: string, metadata: Record<string, unknown>) => void;
  onDone?: (result: AgentExecuteResult) => void;
  onError?: (error: Error) => void;
}

export interface AgentExecuteResult {
  executionId: string;
  output: string;
  artifacts: ArtifactInfo[];
  metadata: {
    durationMs: number;
    tokensUsed: number;
    model: string;
    stopReason?: string;
  };
}

// =============================================================================
// TRACKED CONTENT BLOCK (internal)
// =============================================================================

interface TrackedBlock {
  type: ContentBlock['type'];
  /** Accumulated text for text/thinking blocks */
  text: string;
  /** Accumulated partial JSON for tool_use blocks */
  partialJson: string;
  /** Tool name (tool_use blocks only) */
  toolName?: string;
  /** Tool call ID (tool_use blocks only) */
  toolId?: string;
  /** Artifact metadata (artifact blocks only) */
  artifact?: ArtifactInfo;
}

// =============================================================================
// AGENT STREAM HANDLER
// =============================================================================

export class AgentStreamHandler {
  private connection: SSEConnection | null = null;
  private callbacks: AgentStreamCallbacks;
  private executionId: string = '';
  private content: string = '';
  private artifacts: ArtifactInfo[] = [];
  private startTime: number = 0;
  private model: string = '';
  private tokensUsed: number = 0;
  private stopReason: string = '';

  /** Tracked content blocks by index */
  private blocks: Map<number, TrackedBlock> = new Map();

  constructor(callbacks: AgentStreamCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * Start agent execution stream
   */
  start(request: AgentExecuteRequest): void {
    this.reset();
    this.startTime = Date.now();

    const url = `${getApiUrl()}/v1/agents/${request.agentId}/execute/stream`;

    useAgentsStore.setState({ isExecuting: true });

    this.connection = streamChat({
      url,
      body: {
        input: request.input,
        context: request.context,
        conversation_id: request.conversationId,
        workspace_id: request.workspaceId,
        tools: request.tools,
        stream: true,
      },

      // ── message_start ──
      onMessageStart: (event: MessageStartEvent) => {
        this.model = event.message?.model || '';
        this.executionId = event.message?.id || `exec-${Date.now()}`;
        this.callbacks.onStart?.(this.executionId);
      },

      // ── content_block_start ──
      onBlockStart: (event: ContentBlockStartEvent) => {
        const block = event.content_block;
        const tracked: TrackedBlock = {
          type: block.type,
          text: '',
          partialJson: '',
        };

        if (block.type === 'tool_use') {
          tracked.toolName = block.name;
          tracked.toolId = block.id;
          this.callbacks.onToolCall?.(block.name, 'start', { id: block.id });
        }

        if (block.type === 'artifact') {
          tracked.artifact = {
            id: block.artifact_id, // may be undefined — assigned in content_block_stop
            type: block.artifact_type,
            title: block.title,
          };
          this.artifacts.push(tracked.artifact);
          this.callbacks.onArtifact?.(tracked.artifact);
        }

        this.blocks.set(event.index, tracked);
      },

      // ── content_block_delta ──
      onBlockDelta: (event: ContentBlockDeltaEvent) => {
        const tracked = this.blocks.get(event.index);
        if (!tracked) return;

        const delta = event.delta;

        if (delta.type === 'text_delta') {
          tracked.text += delta.text;
          this.content += delta.text;
          this.callbacks.onToken?.(delta.text, this.content);
        }

        if (delta.type === 'thinking_delta') {
          tracked.text += delta.thinking;
          this.callbacks.onThinking?.(delta.thinking);
        }

        if (delta.type === 'input_json_delta') {
          tracked.partialJson += delta.partial_json;
        }

        if (delta.type === 'artifact_content_delta') {
          tracked.text += delta.content;
          if (tracked.artifact) {
            this.callbacks.onArtifactContent?.(tracked.artifact, delta.content, tracked.text);
          }
        }
      },

      // ── content_block_stop ──
      onBlockStop: (event: ContentBlockStopEvent) => {
        const tracked = this.blocks.get(event.index);
        if (!tracked) return;

        if (tracked.type === 'tool_use' && tracked.toolName) {
          // Parse accumulated JSON into tool args
          let toolArgs: unknown = undefined;
          if (tracked.partialJson) {
            try {
              toolArgs = JSON.parse(tracked.partialJson);
            } catch {
              toolArgs = tracked.partialJson;
            }
          }
          this.callbacks.onToolCall?.(tracked.toolName, 'end', toolArgs);
        }

        if (tracked.type === 'artifact' && tracked.artifact) {
          // content_block_stop metadata carries artifact_id, download_url, etc.
          const meta = event.metadata || {};
          if (meta.artifact_id) tracked.artifact.id = meta.artifact_id as string;
          tracked.artifact.downloadUrl = meta.download_url as string | undefined;
          tracked.artifact.sizeBytes = meta.size_bytes as number | undefined;
          this.callbacks.onArtifactComplete?.(tracked.artifact, tracked.text, meta);
        }

        this.blocks.delete(event.index);
      },

      // ── message_delta (usage + stop_reason) ──
      onMessageDelta: (event: MessageDeltaEvent) => {
        this.stopReason = event.delta?.stop_reason || '';
        const usage = event.usage;
        if (usage) {
          this.tokensUsed = (usage.input_tokens || 0) + (usage.output_tokens || 0);
        }
      },

      // ── message_stop ──
      onMessageStop: () => {
        const durationMs = Date.now() - this.startTime;

        const result: AgentExecuteResult = {
          executionId: this.executionId,
          output: this.content,
          artifacts: this.artifacts,
          metadata: {
            durationMs,
            tokensUsed: this.tokensUsed,
            model: this.model || 'unknown',
            stopReason: this.stopReason || undefined,
          },
        };

        this.callbacks.onDone?.(result);
        useAgentsStore.setState({ isExecuting: false });

        // Emit artifact event for the first artifact
        if (this.artifacts.length > 0) {
          eventBus.emit('artifact:created', {
            artifactId: this.artifacts[0].id || '',
            type: this.artifacts[0].type,
          });
        }
      },

      // ── error ──
      onError: (error: StreamErrorEvent) => {
        const err = new Error(error.error_message);
        this.callbacks.onError?.(err);
        useAgentsStore.setState({ isExecuting: false, error: error.error_message });
      },

      // ── connection lifecycle ──
      onStateChange: (state: ConnectionState) => {
        if (state === 'connected' && !this.executionId) {
          // Fallback: if message_start hasn't arrived yet, generate an ID
          this.executionId = `exec-${Date.now()}`;
          this.callbacks.onStart?.(this.executionId);
        }
      },
    });
  }

  /**
   * Cancel execution
   */
  cancel(): void {
    if (this.connection) {
      this.connection.abort();
      this.connection = null;
    }
    useAgentsStore.setState({ isExecuting: false });
  }

  /**
   * Clean up
   */
  destroy(): void {
    this.cancel();
  }

  // ===========================================================================
  // PRIVATE METHODS
  // ===========================================================================

  private reset(): void {
    this.executionId = '';
    this.content = '';
    this.artifacts = [];
    this.startTime = 0;
    this.model = '';
    this.tokensUsed = 0;
    this.stopReason = '';
    this.blocks.clear();
  }
}

// =============================================================================
// CONVENIENCE FUNCTION
// =============================================================================

export function executeAgentStream(
  request: AgentExecuteRequest,
  callbacks?: AgentStreamCallbacks
): AgentStreamHandler {
  const handler = new AgentStreamHandler(callbacks);
  handler.start(request);
  return handler;
}
