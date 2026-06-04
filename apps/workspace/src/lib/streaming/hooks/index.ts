/**
 * Cyrenza Streaming Hooks
 *
 * Note: Chat streaming is handled directly via chatStore.sendMessage()
 * using lib/streaming/sse.ts. The previous ``useAgentStream`` hook
 * was a parallel implementation that no component imported; deleted
 * 2026-05-10 along with its underlying ``agentHandler.ts``.
 */

export { useSSE } from './useSSE';
export { useWebSocket } from './useWebSocket';
