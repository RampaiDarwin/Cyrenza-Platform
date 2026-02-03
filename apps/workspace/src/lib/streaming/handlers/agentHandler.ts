/**
 * Cyrenza Agent Stream Handler
 *
 * Handles SSE streaming for agent execution with tool calls and artifacts.
 */

import { useAgentsStore } from '@/stores';
import { eventBus } from '@/lib/eventBus';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type { SourceReference } from '../types';
import type { ChunkEvent, ThinkingEvent, ToolCallData, ArtifactEventData, CitationEvent, StreamEndEvent, StreamErrorEvent, ConnectionState } from '../types';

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

export interface AgentStreamCallbacks {
  onStart?: (executionId: string) => void;
  onToken?: (token: string, fullContent: string) => void;
  onThinking?: (thought: string) => void;
  onToolCall?: (tool: string, status: 'start' | 'end', data: unknown) => void;
  onArtifact?: (artifact: { id: string; type: string; title: string }) => void;
  onDone?: (result: AgentExecuteResult) => void;
  onError?: (error: Error) => void;
}

export interface AgentExecuteResult {
  executionId: string;
  output: string;
  artifacts: { id: string; type: string; title: string }[];
  sources: SourceReference[];
  metadata: {
    durationMs: number;
    tokensUsed: number;
    model: string;
  };
}

// =============================================================================
// AGENT STREAM HANDLER
// =============================================================================

export class AgentStreamHandler {
  private connection: SSEConnection | null = null;
  private callbacks: AgentStreamCallbacks;
  private executionId: string = '';
  private content: string = '';
  private artifacts: { id: string; type: string; title: string }[] = [];
  private sources: SourceReference[] = [];
  private startTime: number = 0;
  private model: string = '';

  constructor(callbacks: AgentStreamCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * Start agent execution stream
   */
  start(request: AgentExecuteRequest): void {
    this.reset();
    this.startTime = Date.now();

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.cyrenza.com';
    const url = `${baseUrl}/v1/agents/${request.agentId}/execute/stream`;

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
      onChunk: (chunk: ChunkEvent) => {
        this.content += chunk.content;
        this.callbacks.onToken?.(chunk.content, this.content);
      },
      onThinking: (thinking: ThinkingEvent) => {
        if (thinking.text) {
          this.callbacks.onThinking?.(thinking.text);
        }
      },
      onToolStart: (tool: ToolCallData) => {
        this.callbacks.onToolCall?.(tool.tool_name, 'start', tool.input);
      },
      onToolEnd: (tool: ToolCallData) => {
        this.callbacks.onToolCall?.(tool.tool_name, 'end', tool.output);
      },
      onArtifact: (artifact: ArtifactEventData) => {
        const art = { id: artifact.artifact_id, type: artifact.type, title: artifact.title };
        this.artifacts.push(art);
        this.callbacks.onArtifact?.(art);
      },
      onCitation: (citation: CitationEvent) => {
        this.sources.push({
          source_id: citation.source_id,
          title: citation.source_title,
          snippet: citation.text,
        });
      },
      onDone: (done: StreamEndEvent) => {
        const durationMs = Date.now() - this.startTime;

        const result: AgentExecuteResult = {
          executionId: this.executionId,
          output: this.content,
          artifacts: this.artifacts,
          sources: this.sources,
          metadata: {
            durationMs,
            tokensUsed: done.tokens_used || 0,
            model: this.model || 'unknown',
          },
        };

        this.callbacks.onDone?.(result);
        useAgentsStore.setState({ isExecuting: false });

        // Emit artifact event
        if (this.artifacts.length > 0) {
          eventBus.emit('artifact:created', { 
            artifactId: this.artifacts[0].id,
            type: this.artifacts[0].type 
          });
        }
      },
      onError: (error: StreamErrorEvent) => {
        const err = new Error(error.message);
        this.callbacks.onError?.(err);
        useAgentsStore.setState({ isExecuting: false, error: error.message });
      },
      onStateChange: (state: ConnectionState) => {
        if (state === 'connected') {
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
    this.sources = [];
    this.startTime = 0;
    this.model = '';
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
