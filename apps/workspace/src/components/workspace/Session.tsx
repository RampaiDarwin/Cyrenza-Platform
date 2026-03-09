import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { PenLine, Check, X, Copy, ArrowLeft, Play, Pause, XCircle, CheckCircle2, AlertCircle, MessageSquare, FileCheck, CloudUpload } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import type { ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import { StreamingText } from '@/components/ui/feedback/streaming-text';
import { RichText } from '@/components/ui/feedback/rich-text';
import { ReasoningPanel } from '@/components/ui/chat/reasoning-panel';
import { RichTextInput } from '@/components/ui/primitives/rich-text-input';
import { useWorkspacesStore, useAgentsStore, useAuthStore, useUIStore, useChatStore, useWorkflowsStore } from '@/stores';
import type { Message, ThinkingState, ReasoningState, MessageStatus, AgentRouting, PlanState, ToolCallState, StreamingArtifact, CitationState } from '@/stores/chat/types';
import type { CitationReference } from '@/lib/streaming/types';
import type { Checkpoint, WorkflowMessage } from '@/stores/workflows/types';
import { getAgentGradient, getAgentGradientByIndustry, defaultAgentGradient, gradients } from '@/data/agentGradients';
import { initialThinkingState, initialReasoningState } from '@/stores/chat/types';

// Greeting variations - personalized greetings
const greetingVariations = [
  (name?: string) => name ? `Hello, ${name}` : 'Hello',
  (name?: string) => name ? `Hey, ${name}` : 'Hey there',
  (name?: string) => name ? `Hi, ${name}` : 'Hi',
  (name?: string) => name ? `Welcome back, ${name}` : 'Welcome back',
  (name?: string) => name ? `Good to see you, ${name}` : 'Good to see you',
];

// Question variations - what we ask after greeting
const questionVariations = [
  'What can we help with?',
  'What are we working on?',
  'How can we assist?',
  'What do you need?',
  'What can we do for you?',
  'How can we help today?',
  "What's the task?",
  'What would you like to work on?',
  'Tell us what you need',
];

// Animated greeting avatar — two fixed layers ping-pong so the hidden
// layer's src is swapped while invisible, producing a seamless wave.
const FADE_MS = 1200;   // quick but buttery crossfade
const DWELL_MS = 3400;  // pause between transitions

const AnimatedGreetingAvatar: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => {
  // Use the first gradient as a stable SSR default so server & client match.
  // The random shuffle is deferred to a client-only useEffect.
  const [shuffled, setShuffled] = useState<string[]>([gradients[0], gradients[1]]);

  // Two permanent layers (A on bottom, B on top). We only toggle B's opacity.
  const [srcA, setSrcA] = useState(gradients[0]);
  const [srcB, setSrcB] = useState(gradients[1]);
  const [showB, setShowB] = useState(false);
  const stepRef = useRef(2);
  const showBRef = useRef(false);

  // Shuffle on mount (client only) — avoids hydration mismatch from Math.random()
  useEffect(() => {
    const s = [...gradients].sort(() => Math.random() - 0.5).slice(0, 16);
    setShuffled(s);
    setSrcA(s[0]);
    setSrcB(s[1]);
    stepRef.current = 2;
  }, []);

  useEffect(() => {
    if (shuffled.length <= 2) return; // wait for client shuffle

    const tick = () => {
      const nextShowB = !showBRef.current;
      showBRef.current = nextShowB;
      setShowB(nextShowB);

      setTimeout(() => {
        const idx = stepRef.current % shuffled.length;
        stepRef.current += 1;

        if (nextShowB) {
          setSrcA(shuffled[idx]);
        } else {
          setSrcB(shuffled[idx]);
        }
      }, FADE_MS + 50);
    };

    const id = setInterval(tick, DWELL_MS + FADE_MS);
    return () => clearInterval(id);
  }, [shuffled]);

  const transitionStyle = `opacity ${FADE_MS}ms cubic-bezier(.4,0,.2,1)`;

  return (
    <div className={`rounded-full overflow-hidden relative flex-shrink-0 ${className}`}>
      {/* Layer A — always mounted, always full opacity */}
      <img
        src={srcA}
        alt=""
        className="absolute inset-0 w-full h-full object-cover rounded-full"
      />
      {/* Layer B — fades in/out over A */}
      <img
        src={srcB}
        alt=""
        className="absolute inset-0 w-full h-full object-cover rounded-full"
        style={{ opacity: showB ? 1 : 0, transition: transitionStyle }}
      />
    </div>
  );
};

// Static agent avatar - shows the specific gradient for each agent
interface AgentAvatarProps {
  agentName?: string;
  agentType?: string;
  className?: string;
}

const AgentAvatar: React.FC<AgentAvatarProps> = ({ 
  agentName, 
  agentType, 
  className = 'w-7 h-7' 
}) => {
  
  // Get the gradient for this specific agent
  const gradient = useMemo(() => {
    if (agentName) {
      return getAgentGradient(agentName);
    }
    if (agentType) {
      return getAgentGradientByIndustry(agentType);
    }
    return defaultAgentGradient;
  }, [agentName, agentType]);

  return (
    <div 
      className={`rounded-full overflow-hidden relative flex-shrink-0 ${className}`}
    >
      <img
        src={gradient}
        alt=""
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
};

// Checkpoint type icons
const checkpointIcons: Record<Checkpoint['type'], React.FC<{ className?: string }>> = {
  approval: CheckCircle2,
  decision: AlertCircle,
  validation: FileCheck,
  input: MessageSquare,
  review: FileCheck,
};

// Inline checkpoint actions - appears as part of message flow
interface InlineCheckpointProps {
  checkpoint: Checkpoint;
  onRespond: (checkpointId: string, request: import('@/stores/workflows/types').RespondToCheckpointRequest) => void;
  isDisabled?: boolean;
}

const InlineCheckpoint: React.FC<InlineCheckpointProps> = ({ checkpoint, onRespond, isDisabled }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  const Icon = checkpointIcons[checkpoint.type] || AlertCircle;
  
  // Input type uses the regular chat input - no special UI needed
  if (checkpoint.type === 'input') {
    return (
      <div className="flex items-start gap-3 animate-fade-in">
        <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-muted/50">
          <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0 pt-1">
          <p className="text-sm text-foreground">{checkpoint.title}</p>
          {checkpoint.description && (
            <p className="text-xs text-muted-foreground mt-0.5">{checkpoint.description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1 italic">Type your response below...</p>
        </div>
      </div>
    );
  }
  
  // Review type - prompt to type in chat
  if (checkpoint.type === 'review') {
    return (
      <div className="flex items-start gap-3 animate-fade-in">
        <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-muted/50">
          <FileCheck className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0 pt-1">
          <p className="text-sm text-foreground">{checkpoint.title}</p>
          {checkpoint.description && (
            <p className="text-xs text-muted-foreground mt-0.5">{checkpoint.description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1 italic">Type your review feedback below...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-muted/50">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0 pt-1">
        <p className="text-sm text-foreground">{checkpoint.title}</p>
        {checkpoint.description && (
          <p className="text-xs text-muted-foreground mt-0.5">{checkpoint.description}</p>
        )}
        
        {/* Approval type - inline Approve/Reject buttons */}
        {checkpoint.type === 'approval' && (
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => onRespond(checkpoint.checkpoint_id, { decision: 'approve' })}
              disabled={isDisabled}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Check className="w-3 h-3" />
              Approve
            </button>
            <button
              onClick={() => onRespond(checkpoint.checkpoint_id, { decision: 'reject' })}
              disabled={isDisabled}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-border text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              <X className="w-3 h-3" />
              Reject
            </button>
          </div>
        )}
        
        {/* Decision type - inline option buttons */}
        {checkpoint.type === 'decision' && checkpoint.options && (
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {checkpoint.options.map((option) => (
              <button
                key={option.option_id}
                onClick={() => {
                  setSelectedOption(option.option_id);
                  onRespond(checkpoint.checkpoint_id, { decision: 'select', selected_option_id: option.option_id });
                }}
                disabled={isDisabled}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors disabled:opacity-50 ${
                  selectedOption === option.option_id
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border text-foreground hover:bg-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        
        {/* Validation type - inline Valid/Invalid buttons */}
        {checkpoint.type === 'validation' && (
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => onRespond(checkpoint.checkpoint_id, { decision: 'approve' })}
              disabled={isDisabled}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Check className="w-3 h-3" />
              Valid
            </button>
            <button
              onClick={() => onRespond(checkpoint.checkpoint_id, { decision: 'reject' })}
              disabled={isDisabled}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-border text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              <X className="w-3 h-3" />
              Invalid
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// =====================================================
// MessageItem — memoized per-message component
// Past messages skip re-renders; only the streaming/editing message re-renders.
// =====================================================

interface MessageItemProps {
  msg: Message;
  userInitial: string;
  editingMessageId: string | null;
  editedContent: string;
  editInputRef: React.RefObject<HTMLDivElement | null>;
  isStreaming: boolean;
  onStartEdit: (msg: Message) => void;
  onCancelEdit: () => void;
  onSubmitEdit: () => void;
  onEditedContentChange: (content: string) => void;
  agentRouting: AgentRouting | null;
  citationState: CitationState | null;
  onCitationClick: (citation: CitationReference) => void;
  // Streaming indicators — only passed for the actively-streaming message
  isCurrentStreamingMsg: boolean;
  plan: PlanState | null;
  thinkingState: ThinkingState;
  reasoningState: ReasoningState;
  toolCalls: ToolCallState[];
  artifacts: StreamingArtifact[];
  openDocPanel: (artifact: StreamingArtifact) => void;
}

const MessageItem = React.memo(function MessageItem({
  msg,
  userInitial,
  editingMessageId,
  editedContent,
  editInputRef,
  isStreaming,
  onStartEdit,
  onCancelEdit,
  onSubmitEdit,
  onEditedContentChange,
  agentRouting,
  citationState,
  onCitationClick,
  isCurrentStreamingMsg,
  plan,
  thinkingState,
  reasoningState,
  toolCalls,
  artifacts,
  openDocPanel,
}: MessageItemProps) {
  if (msg.role === 'user') {
    return (
      <>
        <div className="flex items-start gap-3">
          {/* User Avatar */}
          <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium bg-muted text-foreground">
            {userInitial}
          </div>
          <div className="flex-1 min-w-0">
            {editingMessageId === msg.message_id ? (
              /* Editing mode - no bubble, borderless, auto-height */
              <div className="space-y-2">
                <RichTextInput
                  ref={editInputRef}
                  value={editedContent}
                  onChange={onEditedContentChange}
                  className="w-full text-body-small font-normal tracking-tighter leading-relaxed bg-transparent border-none text-foreground"
                  style={{ minHeight: '1.5em' }}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      onSubmitEdit();
                    }
                    if (e.key === 'Escape') {
                      onCancelEdit();
                    }
                  }}
                  showRing={false}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={onSubmitEdit}
                    disabled={!editedContent.trim() || isStreaming}
                    className="flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    <Check className="w-3 h-3" />
                    Submit
                  </button>
                  <button
                    onClick={onCancelEdit}
                    className="flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3 h-3" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* Display mode */
              <>
                <p className="text-body-small font-normal tracking-tighter leading-relaxed whitespace-pre-wrap text-foreground">
                  <RichText>{msg.content}</RichText>
                </p>
                {/* Action options */}
                <div className="mt-2 flex items-center gap-3">
                  {/* Copy option */}
                  <button
                    className="flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      navigator.clipboard.writeText(msg.content);
                    }}
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                  {/* Refine Instructions option */}
                  <button
                    className="flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                    onClick={() => onStartEdit(msg)}
                    disabled={isStreaming}
                  >
                    <PenLine className="w-3 h-3" />
                    Refine Instructions
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        {/* Separator line after user message */}
        <div className="mt-4 border-b border-border" />
      </>
    );
  }

  // Assistant message
  // Resolve tool calls / artifacts: live streaming state takes priority,
  // then fall back to persisted metadata (survives after stream ends)
  const resolvedToolCalls = isCurrentStreamingMsg && toolCalls.length > 0
    ? toolCalls.map(tc => ({ tool_id: tc.tool_id, tool_name: tc.tool_name, status: tc.status }))
    : (msg.metadata?.tool_calls ?? []);
  const resolvedArtifacts = isCurrentStreamingMsg && artifacts.length > 0
    ? artifacts
    : (msg.metadata?.artifacts ?? []);

  const isThinking = thinkingState.isThinking;
  const showReasoning = isCurrentStreamingMsg && (plan || isThinking || reasoningState?.isStreaming);
  const showAgentBadge = isCurrentStreamingMsg && agentRouting?.selectedAgent && !agentRouting.isRouting && isStreaming && !isThinking && !plan;

  return (
    <div className="flex items-start gap-3 w-full">
      {/* Agent avatar - specific to this agent */}
      <div className="flex-shrink-0">
        <AgentAvatar 
          agentName={msg.metadata?.agent_name}
          agentType={msg.metadata?.agent_type || agentRouting?.selectedAgent?.agent_type}
          className="w-7 h-7" 
        />
      </div>
      {/* Message content + inline indicators */}
      <div className="flex-1 min-w-0 space-y-3">
        {/* Agent name badge (while streaming, before content starts) */}
        {showAgentBadge && (
          <span className="text-xs font-normal tracking-tighter text-muted-foreground animate-fade-in">
            {agentRouting!.selectedAgent!.agent_name}
          </span>
        )}
        
        {/* Reasoning/plan panel (while streaming) */}
        {showReasoning && (
          <div className="animate-fade-in">
            <ReasoningPanel
              plan={plan}
              thinking={thinkingState}
              reasoning={reasoningState}
              isStreaming={isStreaming}
            />
          </div>
        )}
        
        {/* Main message content */}
        <div className="text-body-small font-normal tracking-tighter leading-relaxed text-foreground">
          <StreamingText 
            content={msg.content}
            isStreaming={isStreaming && msg.status === 'streaming'}
            charsPerSecond={45}
            inlineCitations={citationState?.inlineCitations}
            onCitationClick={onCitationClick}
          />
        </div>

        {/* Tool calls — shown during streaming AND persisted after */}
        {resolvedToolCalls.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {resolvedToolCalls.map((tool) => (
              <span
                key={tool.tool_id}
                className="inline-flex items-center gap-1 text-xs font-normal tracking-tighter text-muted-foreground"
              >
                {tool.status === 'running' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                ) : tool.status === 'completed' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500/60" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
                )}
                {tool.tool_name}
              </span>
            ))}
          </div>
        )}

        {/* Artifacts — shown during streaming AND persisted after */}
        {resolvedArtifacts.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {resolvedArtifacts.map((artifact) => (
              <button
                key={artifact.artifact_id}
                onClick={() => openDocPanel(artifact as StreamingArtifact)}
                className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tighter px-2 py-1 rounded transition-colors bg-muted text-muted-foreground hover:text-foreground"
              >
                <span className="w-1.5 h-1.5 rounded-sm bg-current opacity-50" />
                {artifact.title || artifact.type}
              </button>
            ))}
          </div>
        )}

        {/* Show sources if available */}
        {msg.metadata?.sources && msg.metadata.sources.length > 0 && (
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-caption text-gray-500 mb-1.5">Sources:</p>
            <div className="flex flex-wrap gap-1.5">
              {msg.metadata.sources.map((source) => (
                <span 
                  key={source.source_id}
                  className="text-caption px-2 py-1 rounded bg-muted text-foreground"
                >
                  {source.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparator: skip re-render for unchanged messages.
  // The streaming message gets a new `msg` ref each token → always re-renders.
  // Past messages keep the same ref → always skipped.
  if (prevProps.msg !== nextProps.msg) return false;

  // Check edit state for this specific message
  const wasEditing = prevProps.editingMessageId === prevProps.msg.message_id;
  const isEditing = nextProps.editingMessageId === nextProps.msg.message_id;
  if (wasEditing !== isEditing) return false;
  if (isEditing && prevProps.editedContent !== nextProps.editedContent) return false;

  // Streaming indicator props — only matters for the active streaming message
  if (prevProps.isCurrentStreamingMsg !== nextProps.isCurrentStreamingMsg) return false;
  if (nextProps.isCurrentStreamingMsg) {
    // Always re-render the streaming message when indicators change
    if (prevProps.plan !== nextProps.plan) return false;
    if (prevProps.thinkingState !== nextProps.thinkingState) return false;
    if (prevProps.reasoningState !== nextProps.reasoningState) return false;
    if (prevProps.toolCalls !== nextProps.toolCalls) return false;
    if (prevProps.artifacts !== nextProps.artifacts) return false;
    if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  }

  // No relevant changes — skip re-render
  return true;
});

export const Session: React.FC = () => {
  const currentWorkspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);
  const currentWorkspace = useWorkspacesStore((state) => 
    currentWorkspaceId ? state.workspaces.get(currentWorkspaceId) : null
  );
  const selectedAgentId = useAgentsStore((state) => state.selectedAgentId);
  const selectedAgent = useAgentsStore((state) => 
    selectedAgentId ? state.agents.get(selectedAgentId) : null
  );
  const { user } = useAuthStore();
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Random greeting and question - deferred to client to avoid hydration mismatch
  const [greetingData, setGreetingData] = useState({ greeting: '', question: '' });
  useEffect(() => {
    const greetingIndex = Math.floor(Math.random() * greetingVariations.length);
    const questionIndex = Math.floor(Math.random() * questionVariations.length);
    const firstName = user?.name?.split(' ')[0];
    setGreetingData({
      greeting: greetingVariations[greetingIndex](firstName),
      question: questionVariations[questionIndex]
    });
  }, [user?.name]);
  const { greeting, question } = greetingData;
  
  // State for editing user prompts
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const editInputRef = useRef<HTMLDivElement>(null);
  
  // State for selected source in sources card
  const [selectedSource, setSelectedSource] = useState<CitationReference | null>(null);
  
  // Drag-and-drop file state
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const dragCounter = useRef(0);
  
  // Use the chat store for messages and streaming
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const streaming = useChatStore((state) => state.streaming);
  const sendMessageAction = useChatStore((state) => state.sendMessage);
  const editMessage = useChatStore((state) => state.editMessage);
  
  // Use the workflow store for workflow runs
  const currentRunId = useWorkflowsStore((state) => state.currentRunId);
  const runs = useWorkflowsStore((state) => state.runs);
  const templates = useWorkflowsStore((state) => state.templates);
  const workflowStreaming = useWorkflowsStore((state) => state.streaming);
  const sendWorkflowMessage = useWorkflowsStore((state) => state.sendMessage);
  const respondToCheckpoint = useWorkflowsStore((state) => state.respondToCheckpoint);
  const pauseRun = useWorkflowsStore((state) => state.pauseRun);
  const resumeRun = useWorkflowsStore((state) => state.resumeRun);
  const cancelRun = useWorkflowsStore((state) => state.cancelRun);
  const clearCurrentRun = useWorkflowsStore((state) => state.clearCurrentRun);
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  
  // Get current workflow run and template if active
  const currentRun = currentRunId ? runs.get(currentRunId) : null;
  const currentTemplate = currentRun ? templates.get(currentRun.template_id) : null;
  const isWorkflowMode = !!currentRun;
  
  // Get active checkpoint if awaiting input
  const activeCheckpoint = useMemo(() => {
    if (!currentRun || currentRun.status !== 'awaiting_input') return null;
    return currentRun.pending_checkpoints?.find((cp: Checkpoint) => cp.status === 'pending');
  }, [currentRun]);
  
  // Get messages for current conversation OR workflow run
  const messages = useMemo(() => {
    if (isWorkflowMode && currentRun) {
      // Convert workflow messages to chat Message format for rendering
      return currentRun.messages?.map((wm: WorkflowMessage) => ({
        message_id: wm.message_id,
        conversation_id: currentRunId!,
        role: wm.role as 'user' | 'assistant' | 'system',
        content: wm.content,
        created_at: wm.created_at,
        status: 'delivered' as MessageStatus,
        metadata: {
          agent_name: wm.agent_name,
        }
      })) || [];
    }
    if (!currentConversationId) return [];
    return messagesByConversation.get(currentConversationId) || [];
  }, [isWorkflowMode, currentRun, currentRunId, currentConversationId, messagesByConversation]);
  
  // Streaming state - use workflow streaming when in workflow mode
  // For chat mode, use full streaming state; for workflow mode, use simplified state
  const isStreaming = isWorkflowMode ? workflowStreaming.isStreaming : streaming.isStreaming;
  
  // New thinking state structure (chat mode only, workflow has simpler thinking)
  const thinkingState: ThinkingState = isWorkflowMode 
    ? { 
        isThinking: !!workflowStreaming.thinking, 
        phase: null, 
        text: typeof workflowStreaming.thinking === 'string' ? workflowStreaming.thinking : null, 
        progress: null 
      }
    : (streaming.thinking ?? initialThinkingState);
  const isThinking = thinkingState.isThinking;
  const currentThought = thinkingState.text;
  
  // New reasoning state (chat mode only)
  const reasoningState: ReasoningState = isWorkflowMode ? initialReasoningState : (streaming.reasoning ?? initialReasoningState);
  
  // Other streaming states (chat mode only, with safe fallbacks)
  const toolCalls = isWorkflowMode ? [] : (streaming.toolCalls ?? []);
  const artifacts = isWorkflowMode ? [] : (streaming.artifacts ?? []);
  const citationState = isWorkflowMode ? null : streaming.citations;
  const agentRouting = isWorkflowMode ? null : streaming.agentRouting;
  const plan = isWorkflowMode ? null : streaming.plan;
  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  
  // Focus input when editing starts
  useEffect(() => {
    if (editingMessageId && editInputRef.current) {
      const input = editInputRef.current;
      input.focus();
      // Move cursor to end
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(input);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [editingMessageId]);
  
  // Handle starting edit mode
  const handleStartEdit = (msg: Message) => {
    setEditingMessageId(msg.message_id);
    setEditedContent(msg.content);
  };
  
  // Handle canceling edit
  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Handle submitting edited prompt - replaces original and resends
  const handleSubmitEdit = useCallback(async () => {
    if (!editedContent.trim() || isStreaming || !editingMessageId) return;
    
    // Edit the message and resend
    await editMessage(editingMessageId, editedContent.trim());
    
    // Clear edit state
    setEditingMessageId(null);
    setEditedContent('');
  }, [editedContent, isStreaming, editingMessageId, editMessage]);
  
  // Auto-scroll to bottom — throttled to ~7fps to avoid scroll jank during streaming
  const lastScrollTimeRef = useRef(0);
  const trailingScrollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const doScroll = () => {
      lastScrollTimeRef.current = Date.now();
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    if (Date.now() - lastScrollTimeRef.current >= 150) {
      doScroll();
    }
    // Trailing edge — ensures the final update triggers a scroll
    if (trailingScrollRef.current) clearTimeout(trailingScrollRef.current);
    trailingScrollRef.current = setTimeout(doScroll, 160);
    return () => {
      if (trailingScrollRef.current) {
        clearTimeout(trailingScrollRef.current);
        trailingScrollRef.current = null;
      }
    };
  }, [messages.length, lastMessage?.content]);
  
  // Handle when user sends a message
  const handleAIMessage = useCallback(async (message: string) => {
    console.log('💬 User sent message:', message, isWorkflowMode ? '(workflow mode)' : '(chat mode)');
    
    // Check if responding to an input/review checkpoint
    if (activeCheckpoint && currentRunId && (activeCheckpoint.type === 'input' || activeCheckpoint.type === 'review')) {
      const decision = activeCheckpoint.type === 'input' ? 'provide' : 'revise';
      respondToCheckpoint(currentRunId, activeCheckpoint.checkpoint_id, { 
        decision, 
        provided_value: message,
        feedback: activeCheckpoint.type === 'review' ? message : undefined 
      });
      return;
    }
    
    if (isWorkflowMode && currentRunId) {
      // Send message through workflow store
      await sendWorkflowMessage(currentRunId, { message });
    } else {
      // Send message through chat store
      await sendMessageAction({
        content: message,
        agent_id: selectedAgent?.agent_id,
        context: currentWorkspace?.workspace_id ? {
          source_ids: [currentWorkspace.workspace_id],
        } : undefined,
      });
    }
  }, [activeCheckpoint, respondToCheckpoint, isWorkflowMode, currentRunId, sendWorkflowMessage, sendMessageAction, selectedAgent?.agent_id, currentWorkspace?.workspace_id]);
  
  // Handle when user sends a message with context (vault folders, etc.)
  const handleAIMessageWithContext = useCallback(async (data: ChatMessageWithContext) => {
    console.log('💬 User sent message with context:', data.message, data.context, isWorkflowMode ? '(workflow mode)' : '(chat mode)');
    
    // Check if responding to an input/review checkpoint
    if (activeCheckpoint && currentRunId && (activeCheckpoint.type === 'input' || activeCheckpoint.type === 'review')) {
      const decision = activeCheckpoint.type === 'input' ? 'provide' : 'revise';
      respondToCheckpoint(currentRunId, activeCheckpoint.checkpoint_id, { 
        decision, 
        provided_value: data.message,
        feedback: activeCheckpoint.type === 'review' ? data.message : undefined 
      });
      return;
    }
    
    if (isWorkflowMode && currentRunId) {
      // Send message through workflow store
      await sendWorkflowMessage(currentRunId, { message: data.message });
    } else {
      // Send message through chat store with full context
      await sendMessageAction({
        content: data.message,
        agent_id: selectedAgent?.agent_id,
        model: data.model,
        context: {
          // Merge user-selected context with workspace defaults
          ...data.context,
          source_ids: currentWorkspace?.workspace_id 
            ? [currentWorkspace.workspace_id, ...(data.context?.source_ids || [])]
            : data.context?.source_ids,
        },
      });
    }
  }, [activeCheckpoint, respondToCheckpoint, isWorkflowMode, currentRunId, sendWorkflowMessage, sendMessageAction, selectedAgent?.agent_id, currentWorkspace?.workspace_id]);
  
  // Handle exiting workflow mode
  const handleExitWorkflow = useCallback(() => {
    clearCurrentRun();
    setCurrentRoute('workflows');
  }, [clearCurrentRun, setCurrentRoute]);
  
  // Handle workflow run controls
  const handlePauseRun = useCallback(() => {
    if (currentRunId) pauseRun(currentRunId);
  }, [currentRunId, pauseRun]);
  
  const handleResumeRun = useCallback(() => {
    if (currentRunId) resumeRun(currentRunId);
  }, [currentRunId, resumeRun]);
  
  const handleCancelRun = useCallback(() => {
    if (currentRunId) {
      cancelRun(currentRunId);
      handleExitWorkflow();
    }
  }, [currentRunId, cancelRun, handleExitWorkflow]);

  // Handle citation click from inline citation markers - updates sources card
  const handleCitationClick = useCallback((citation: CitationReference) => {
    setSelectedSource(citation);
  }, []);

  // Drag-and-drop file handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.types.includes('Files')) {
      setIsDraggingFile(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDraggingFile(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDraggingFile(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      // Log dropped files for now - will integrate with chat input later
      console.log('📁 Files dropped:', files.map(f => f.name));
      // TODO: Pass files to chat input component
    }
  }, []);

  // Check if we have an active conversation or workflow
  const hasConversation = messages.length > 0 || isWorkflowMode;
  
  return (
    <div 
      className="h-full flex flex-col overflow-hidden overscroll-none transition-colors duration-200 bg-background relative"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* File Drop Zone Overlay */}
      {isDraggingFile && (
        <div className="absolute inset-0 z-50 backdrop-blur-sm bg-background/60 flex items-center justify-center transition-all duration-150">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CloudUpload className="w-4 h-4" />
            <span className="text-sm font-normal tracking-tighter">Drop to attach</span>
          </div>
        </div>
      )}
      
      {hasConversation ? (
        /* Conversation View - Chat messages + input */
        <div className="h-full flex flex-col relative">
          {/* Workflow Header - only shown when running a workflow */}
          {isWorkflowMode && currentRun && currentTemplate && (
            <div className="flex-shrink-0 border-b border-border/50 bg-background z-20">
              <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleExitWorkflow}
                    className="flex items-center gap-1 text-xs font-normal tracking-tighter text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                  <div className="w-px h-4 bg-border" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">{currentTemplate.name}</span>
                    <span className="text-xs text-muted-foreground capitalize">
                      {currentRun.status.replace('_', ' ')}
                      {currentRun.current_phase && ` · ${currentRun.current_phase}`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {currentRun.status === 'in_progress' && (
                    <button
                      onClick={handlePauseRun}
                      className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-tighter rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                    >
                      <Pause className="w-3 h-3" />
                      Pause
                    </button>
                  )}
                  {currentRun.status === 'paused' && (
                    <button
                      onClick={handleResumeRun}
                      className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-tighter rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      Resume
                    </button>
                  )}
                  {(currentRun.status === 'in_progress' || currentRun.status === 'paused' || currentRun.status === 'awaiting_input') && (
                    <button
                      onClick={handleCancelRun}
                      className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-tighter rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <XCircle className="w-3 h-3" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Top gradient fade */}
          <div className="absolute top-0 left-0 right-0 h-8 z-10 pointer-events-none bg-gradient-to-b from-background via-background/50 to-transparent" style={isWorkflowMode ? { top: '52px' } : undefined} />
          
          {/* Messages Area (scrollable) - extends behind gradients */}
          <div className="flex-1 overflow-y-auto px-4 overscroll-none">
            <div className="flex justify-center gap-6">
              {/* Main chat content */}
              <div className="w-full max-w-2xl pt-10 pb-32 space-y-6">
              {messages.map((msg: Message) => (
                <MessageItem
                  key={msg.message_id}
                  msg={msg}
                  userInitial={user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  editingMessageId={editingMessageId}
                  editedContent={editedContent}
                  editInputRef={editInputRef}
                  isStreaming={isStreaming}
                  onStartEdit={handleStartEdit}
                  onCancelEdit={handleCancelEdit}
                  onSubmitEdit={handleSubmitEdit}
                  onEditedContentChange={setEditedContent}
                  agentRouting={agentRouting}
                  citationState={citationState}
                  onCitationClick={handleCitationClick}
                  isCurrentStreamingMsg={isStreaming && msg.status === 'streaming'}
                  plan={plan}
                  thinkingState={thinkingState}
                  reasoningState={reasoningState}
                  toolCalls={toolCalls}
                  artifacts={artifacts}
                  openDocPanel={openDocPanel}
                />
              ))}
              
              {/* Inline Checkpoint - shown in message flow when workflow is awaiting input */}
              {activeCheckpoint && currentRunId && (
                <InlineCheckpoint
                  checkpoint={activeCheckpoint}
                  onRespond={(checkpointId, request) => respondToCheckpoint(currentRunId, checkpointId, request)}
                  isDisabled={isStreaming}
                />
              )}
              
              <div ref={messagesEndRef} />
              </div>
              
              {/* Sources Card - positioned on the right */}
              {(citationState?.sources && citationState.sources.length > 0) || selectedSource ? (
                <div className="hidden xl:block w-52 flex-shrink-0 pt-10">
                  <div className="sticky top-10">
                    {selectedSource ? (
                      /* Selected source detail view */
                      <div className="space-y-3">
                        <button
                          onClick={() => setSelectedSource(null)}
                          className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                        >
                          ← Back
                        </button>
                        <p className="text-sm font-medium text-foreground">
                          {selectedSource.title}
                        </p>
                        {selectedSource.location?.text_excerpt && (
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            "{selectedSource.location.text_excerpt}"
                          </p>
                        )}
                        {selectedSource.location?.page && (
                          <p className="text-[11px] text-muted-foreground/70">
                            Page {selectedSource.location.page}
                          </p>
                        )}
                        {selectedSource.deep_link_uri && (
                          <a 
                            href={selectedSource.deep_link_uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Open source →
                          </a>
                        )}
                      </div>
                    ) : (
                      /* Sources list view */
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground mb-2">Sources</p>
                        {citationState?.sources?.map((source, idx) => (
                          <button
                            key={`${source.source_id}-${idx}`}
                            onClick={() => handleCitationClick({
                              marker: `[${idx + 1}]`,
                              source_id: source.source_id,
                              title: source.title,
                              source_type: source.source_type,
                              location: source.location || { start: 0, end: 0 },
                            })}
                            className="w-full text-left p-2 rounded hover:bg-muted/50 transition-colors group"
                          >
                            <p className="text-xs font-medium text-foreground truncate group-hover:text-foreground">
                              {source.title}
                            </p>
                            {source.location?.text_excerpt && (
                              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                                {source.location.text_excerpt}
                              </p>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
          
          {/* Chat Input - fixed at bottom with peek-through effect */}
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="pointer-events-auto">
              {/* Gradient overlay behind padding */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/30 to-transparent" />
              <div className="relative max-w-3xl mx-auto px-4 py-4">
                <AnimatedAIChat 
                  onMessage={handleAIMessage}
                  onMessageWithContext={handleAIMessageWithContext}
                  placeholder={
                    activeCheckpoint?.type === 'input' 
                      ? "Enter your input..." 
                      : activeCheckpoint?.type === 'review'
                        ? "Enter your review feedback..."
                        : isWorkflowMode 
                          ? "Send instructions to workflow..." 
                          : "Continue conversation..."
                  }
                  isStreaming={isStreaming}
                  isThinking={isThinking}
                  currentThought={currentThought}
                  menuOpensUp
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <div className="w-full max-w-3xl">
            {/* Greeting and Question - aligned with chat input */}
            <div className="flex items-start gap-3 mb-4 select-none pointer-events-none pl-1">
              <AnimatedGreetingAvatar className="w-7 h-7" />
              <div className="flex flex-col">
                <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                  {greeting}
                </span>
                <span className="text-base font-normal tracking-tighter text-foreground">
                  {question}
                </span>
              </div>
            </div>
            <AnimatedAIChat 
              onMessage={handleAIMessage}
              onMessageWithContext={handleAIMessageWithContext}
              isStreaming={isStreaming}
              isThinking={isThinking}
              currentThought={currentThought}
            />
          </div>
        </div>
      )}
    </div>
  );
};
