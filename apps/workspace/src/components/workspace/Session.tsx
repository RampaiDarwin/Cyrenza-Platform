import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { PenLine, Check, X, Copy, XCircle, AlertCircle, CloudUpload, Zap, Loader2, FolderLock, ChevronDown, Search, Bookmark, ImageIcon, FileSpreadsheet, FileCode, FileArchive, Music, Video, File, FileText } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import type { ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import { StreamingText, parseChecklistMarkers } from '@/components/ui/feedback/streaming-text';
import { RichText } from '@/components/ui/feedback/rich-text';
import { SearchProgressPanel } from '@/components/ui/chat/search-progress-panel';
import { SummaryProgressIndicator } from '@/components/ui/chat/summary-progress-indicator';

import { ProvenanceDetailsPanel } from '@/components/ui/chat/provenance-details-panel';
import { ToolCallCard } from '@/components/ui/chat/tool-call-card';
import { ConsultationBubble } from '@/components/ui/chat/consultation-bubble';
import { PlanChecklist } from '@/components/ui/chat/plan-checklist';
import { ReasoningDisclosure } from '@/components/ui/chat/reasoning-disclosure';
import { ArtifactDownloadCard } from '@/components/ui/chat/artifact-download-card';
import { SaveAsWorkflowModal } from '@/components/ui/overlay/save-as-workflow-modal';
// DelegationCard removed — delegation events no longer in SSE protocol
import { SafetyBanner } from '@/components/ui/chat/safety-banner';
import { PhaseProgress } from '@/components/ui/chat/phase-progress';
import { ProviderSwitchBadge } from '@/components/ui/chat/provider-switch-badge';
import { ApprovalCard } from '@/components/ui/chat/approval-card';
import { MessageFooter } from '@/components/ui/chat/message-footer';
import { MessageFeedback } from '@/components/ui/chat/message-feedback';
import { RichTextInput } from '@/components/ui/primitives/rich-text-input';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useWorkspacesStore, useAgentsStore, useAuthStore, useUIStore, useChatStore, useVaultStore } from '@/stores';
import type { Message, ReasoningState, AgentInfo, ToolCallState, StreamingArtifact, ChecklistStep, MessageSegment, SafetyWarning, TokenBreakdown, ProvenanceSource, StreamingState, ConsultationState } from '@/stores/chat/types';
import type { CitationReference } from '@/lib/streaming/types';
import { getAgentGradient, getAgentGradientByIndustry, defaultAgentGradient, gradients } from '@/data/agentGradients';
import { initialReasoningState } from '@/stores/chat/types';

// File type icons — local logos for branded types, Lucide icons for generic types
function getFileTypeIcon(ext: string): { logo?: string; icon: React.ComponentType<{ className?: string }> } {
  if (['doc', 'docx'].includes(ext)) return { logo: '/Logos/microsoft-word.svg', icon: FileText };
  if (['xls', 'xlsx'].includes(ext)) return { logo: '/Logos/microsoft-excel.svg', icon: FileSpreadsheet };
  if (['ppt', 'pptx'].includes(ext)) return { logo: '/Logos/microsoft-powerpoint.svg', icon: FileText };
  if (ext === 'pdf') return { logo: '/Logos/adobe-acrobat.svg', icon: FileText };
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'].includes(ext)) return { icon: ImageIcon };
  if (ext === 'csv') return { icon: FileSpreadsheet };
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'yaml', 'yml', 'md'].includes(ext)) return { icon: FileCode };
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return { icon: FileArchive };
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) return { icon: Music };
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) return { icon: Video };
  if (ext === 'txt') return { icon: FileText };
  return { icon: File };
}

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
  agentId?: string;
  agentName?: string;
  agentType?: string;
  industry?: string;
  className?: string;
}

const AgentAvatar: React.FC<AgentAvatarProps> = ({
  agentId,
  agentName,
  agentType,
  industry,
  className = 'w-7 h-7'
}) => {
  // Fallback: look up agent from store when metadata is missing (e.g. after page refresh)
  const storeAgent = useAgentsStore((state) => agentId ? state.agents.get(agentId) : undefined);
  const resolvedName = agentName || storeAgent?.name;
  const resolvedIndustry = industry || storeAgent?.industry;
  const resolvedType = agentType;

  // Get the gradient for this specific agent
  const gradient = useMemo(() => {
    if (resolvedName) {
      return getAgentGradient(resolvedName, resolvedIndustry);
    }
    // Prefer industry over agentType for gradient lookup
    const typeKey = resolvedIndustry || resolvedType;
    if (typeKey) {
      return getAgentGradientByIndustry(typeKey, resolvedName);
    }
    // If we have an agent_id but no name/industry, hash the ID for a consistent gradient
    // This prevents all unknown agents from showing the same default gradient
    if (agentId) {
      return getAgentGradient(agentId);
    }
    return defaultAgentGradient;
  }, [resolvedName, resolvedType, resolvedIndustry, agentId]);

  return (
    <div
      className={`rounded-full overflow-hidden relative flex-shrink-0 ${className}`}
    >
      <img
        src={gradient}
        alt=""
        className="w-full h-full object-cover rounded-full agent-avatar-drift"
      />
    </div>
  );
};

// =====================================================
// Tool-specific status text for loading indicator
// =====================================================
function getToolStatusText(toolName: string): string {
  switch (toolName) {
    case 'web_search':        return 'Searching the web...';
    case 'rag_query':         return 'Searching your documents...';
    case 'vault_fetch':       return 'Fetching from Vault...';
    case 'calculator':        return 'Calculating...';
    case 'create_artifact':   return 'Creating document...';
    case 'document_extract':  return 'Extracting data...';
    case 'encyclopedia_query': return 'Looking up knowledge...';
    case 'domain_reasoning':  return 'Analyzing...';
    default:                  return 'Working...';
  }
}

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
  agentInfo: AgentInfo | null;
  agentRouting: StreamingState['agentRouting'];
  onCitationClick: (citation: CitationReference) => void;
  // Streaming indicators — only passed for the actively-streaming message
  isCurrentStreamingMsg: boolean;
  reasoningState: ReasoningState;
  toolCalls: ToolCallState[];
  consultations: ConsultationState[];
  artifacts: StreamingArtifact[];
  segments: MessageSegment[];
  openDocPanel: (artifact: StreamingArtifact) => void;
  safetyWarnings: SafetyWarning[];
  tokenBreakdown: TokenBreakdown | null;
  orchestration: import('@/stores/chat/types').OrchestrationState | null;
  tokenBudgetWarning: import('@/stores/chat/types').TokenBudgetWarning | null;
  providerSwitch: import('@/stores/chat/types').ProviderSwitchNotice | null;
  /** True when this assistant message is the last in a user→assistant pair (show separator) */
  showSeparator: boolean;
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
  agentInfo,
  agentRouting,
  onCitationClick,
  isCurrentStreamingMsg,
  reasoningState,
  toolCalls,
  consultations,
  artifacts,
  segments: streamingSegments,
  openDocPanel,
  safetyWarnings,
  tokenBreakdown,
  orchestration,
  tokenBudgetWarning,
  providerSwitch,
  showSeparator,
}: MessageItemProps) {
  const vaultFiles = useVaultStore((state) => state.files);
  const vaultFolders = useVaultStore((state) => state.folders);
  const isStalled = useChatStore((s) => s.streaming.system.isStalled);

  if (msg.role === 'user') {
    return (
      <>
        <div className="group relative">
          {/* User Avatar — positioned outside content flow */}
          <div className="absolute -left-10 top-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-normal bg-foreground/5 border border-border/50 text-foreground">
            {userInitial}
          </div>
          <div className="min-w-0">
            {editingMessageId === msg.message_id ? (
              /* Editing mode - no bubble, borderless, auto-height */
              <div className="space-y-2">
                <RichTextInput
                  ref={editInputRef}
                  value={editedContent}
                  onChange={onEditedContentChange}
                  className="w-full text-body-medium font-normal tracking-[-0.07em] leading-relaxed bg-transparent border-none text-foreground"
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
                    className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    <Check className="w-3 h-3" />
                    Submit
                  </button>
                  <button
                    onClick={onCancelEdit}
                    className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3 h-3" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* Display mode */
              <>
                <p className="text-body-medium font-normal tracking-[-0.07em] leading-relaxed whitespace-pre-wrap text-foreground">
                  <RichText>{msg.content}</RichText>
                </p>
                <div className="mt-2 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground/70 hover:text-foreground hover:bg-muted"
                    onClick={() => {
                      navigator.clipboard.writeText(msg.content);
                    }}
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground/70 hover:text-foreground hover:bg-muted disabled:opacity-50"
                    onClick={() => onStartEdit(msg)}
                    disabled={isStreaming}
                  >
                    <PenLine className="w-3 h-3" />
                    Refine
                  </button>
                </div>
                {/* Attached files — from persisted metadata or vault context */}
                {(() => {
                  // Collect all file names from multiple sources and deduplicate
                  const allFileNames = new Set<string>([
                    ...(msg.metadata?.file_names ?? []),
                    ...(msg.metadata?.inline_file_names ?? []),
                    ...(msg.metadata?.context?.file_names ?? []),
                    ...(msg.metadata?.context?.inline_file_names ?? []),
                  ]);
                  const folderIds = msg.metadata?.context?.vault_folder_ids ?? [];
                  const vaultFileIds = msg.metadata?.context?.vault_file_ids ?? [];
                  // Remove file names that already appear via vault_file_ids
                  const vaultFileNames = new Set(vaultFileIds.map(id => vaultFiles.get(id)?.name).filter(Boolean));
                  const uniqueFileNames = [...allFileNames].filter(n => !vaultFileNames.has(n));

                  if (!uniqueFileNames.length && !folderIds.length && !vaultFileIds.length) return null;

                  const truncateName = (name: string, max = 15) => {
                    if (name.length <= max) return name;
                    const dotIdx = name.lastIndexOf('.');
                    const ext = dotIdx > 0 ? name.substring(dotIdx) : '';
                    const base = dotIdx > 0 ? name.substring(0, dotIdx) : name;
                    const avail = max - ext.length - 3;
                    return avail > 0 ? `${base.substring(0, avail)}...${ext}` : `${name.substring(0, max - 3)}...`;
                  };

                  const pillClass = "inline-flex items-center gap-1.5 px-2 py-1 rounded border max-w-[160px] bg-card text-foreground border-border";

                  return (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {folderIds.map((folderId) => {
                        const folder = vaultFolders.get(folderId);
                        const displayName = folder?.name || `Folder ${folderId.slice(0, 8)}...`;
                        return (
                          <Tooltip key={folderId} content={displayName} position="top">
                            <span className={pillClass}>
                              <FolderLock className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                              <span className="font-normal truncate min-w-0 text-xs tracking-[-0.07em] leading-none">
                                {truncateName(displayName)}
                              </span>
                            </span>
                          </Tooltip>
                        );
                      })}
                      {vaultFileIds.map((fileId) => {
                        const file = vaultFiles.get(fileId);
                        const displayName = file?.name || `File ${fileId.slice(0, 8)}...`;
                        const ext = displayName.split('.').pop()?.toLowerCase() || '';
                        const fileIcon = getFileTypeIcon(ext);
                        const FIcon = fileIcon.icon;
                        return (
                          <Tooltip key={fileId} content={displayName} position="top">
                            <span className={pillClass}>
                              {fileIcon.logo ? (
                                <img src={fileIcon.logo} alt="" className="w-4 h-4 flex-shrink-0 object-contain" />
                              ) : (
                                <FIcon className="w-4 h-4 flex-shrink-0" />
                              )}
                              <span className="font-normal truncate min-w-0 text-xs tracking-[-0.07em] leading-none">
                                {truncateName(displayName)}
                              </span>
                            </span>
                          </Tooltip>
                        );
                      })}
                      {uniqueFileNames.map((name) => {
                        const ext = name.split('.').pop()?.toLowerCase() || '';
                        const fileIcon = getFileTypeIcon(ext);
                        const FIcon = fileIcon.icon;
                        return (
                          <Tooltip key={name} content={name} position="top">
                            <span className={pillClass}>
                              {fileIcon.logo ? (
                                <img src={fileIcon.logo} alt="" className="w-4 h-4 flex-shrink-0 object-contain" />
                              ) : (
                                <FIcon className="w-4 h-4 flex-shrink-0" />
                              )}
                              <span className="font-normal truncate min-w-0 text-xs tracking-[-0.07em] leading-none">
                                {truncateName(name)}
                              </span>
                            </span>
                          </Tooltip>
                        );
                      })}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </div>
        {showSeparator && <div className="mt-4 border-b border-border/40" />}
      </>
    );
  }

  // Assistant message
  // Resolve tool calls / artifacts: live streaming state takes priority,
  // then fall back to persisted metadata (survives after stream ends)
  const resolvedToolCalls = isCurrentStreamingMsg && toolCalls.length > 0
    ? toolCalls.map(tc => ({ tool_id: tc.tool_id, tool_name: tc.tool_name, status: tc.status, description: tc.description, reasoning: tc.reasoning, result_preview: tc.result_preview, error: tc.error, duration_ms: tc.duration_ms, sources: tc.sources, expression: tc.expression, result: tc.result, input: tc.input, output: tc.output, full_size_bytes: tc.full_size_bytes }))
    : (msg.metadata?.tool_calls ?? []);
  
  // Hide no-op “wrapper” tool calls that provide no actionable information.
  // The backend may emit a generic tool_name like "Execute" even for normal chats.
  // We only show it if it's still running/failed, or it has meaningful details.
  const displayToolCalls = resolvedToolCalls.filter((tool) => {
    // Always hide the generic "Execute" wrapper — it's a backend orchestration
    // detail, not an actionable tool call the user needs to see.
    // Case-insensitive to handle any casing from the backend.
    if (tool.tool_name?.toLowerCase() === 'execute') return false;
    return true;
  });

  // Strip failed tool result text from message content — the backend may echo
  // tool errors as content_chunk events, but we already show them in the tool card.
  const failedToolTexts = displayToolCalls
    .filter(tc => tc.status === 'failed')
    .flatMap(tc => [tc.result_preview, tc.error].filter(Boolean) as string[]);
  const displayContent = failedToolTexts.length > 0
    ? failedToolTexts.reduce((content, text) => content.replace(text, '').replace(text, ''), msg.content).trim()
    : msg.content;

  // Build citation map from message metadata for inline citation rendering
  // Handles both CitationReference shape (from finalizeStream) and raw Citation shape (from API)
  const citationMap = useMemo(() => {
    const citations = msg.metadata?.citations;
    if (!citations || citations.length === 0) return undefined;
    const map = new Map<string, CitationReference>();
    citations.forEach((c: any) => {
      // Already in CitationReference format (has marker + location)
      if (c.marker && c.location) {
        map.set(c.marker, c as CitationReference);
        return;
      }
      // Raw Citation format from backend (has source_index + paragraph + source_text)
      if (c.source_index != null && c.paragraph != null) {
        const marker = c.page != null
          ? `[${c.source_index}, p.${c.page}, ¶${c.paragraph}]`
          : `[${c.source_index}, ¶${c.paragraph}]`;
        const ref: CitationReference = {
          marker,
          source_id: c.citation_id || c.source_id || '',
          title: c.filename || c.title || '',
          source_type: 'document',
          location: {
            page: c.page ?? undefined,
            paragraph: c.paragraph,
            text_excerpt: c.source_text || c.location?.text_excerpt || '',
          },
        };
        map.set(marker, ref);
        // Also set simple [N] key for fallback matching
        map.set(`[${c.source_index}]`, ref);
      }
    });
    return map.size > 0 ? map : undefined;
  }, [msg.metadata?.citations]);

  const resolvedArtifacts = isCurrentStreamingMsg && artifacts.length > 0
    ? artifacts
    : (msg.metadata?.artifacts ?? []);

  // Conversational flow (requires_agent=false): skip plan UI, thinking spinner
  const isConversational = false; // All responses show agent avatar

  // Determine if we have agent info (from persisted metadata or live streaming)
  const hasAgentInfo = !!msg.metadata?.agent_name || !!msg.metadata?.agent_id || !!agentInfo;

  return (
    <>
    <div className="relative w-full">
      {/* Agent avatar — positioned outside content flow */}
      {!isConversational && (
        <div className="absolute -left-10 top-0">
          {isCurrentStreamingMsg && isStreaming && !hasAgentInfo ? (
            <div className="w-7 h-7 rounded-full bg-muted animate-shimmer" />
          ) : (
            <AgentAvatar
              agentId={msg.metadata?.agent_id || agentInfo?.agent_id}
              agentName={msg.metadata?.agent_name || agentInfo?.agent_name}
              agentType={msg.metadata?.agent_type || 'general'}
              industry={msg.metadata?.industry || agentInfo?.industry}
              className="w-7 h-7"
            />
          )}
        </div>
      )}
      {/* Agent routing chip — shown for auto-routed messages (not explicit selection) */}
      {isCurrentStreamingMsg && agentRouting && agentRouting.source !== 'explicit' && agentRouting.source !== 'conversation_continuation' && (
        <div className="mb-2">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-normal tracking-[-0.07em] ${
            agentRouting.source === 'fallback'
              ? 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30'
              : 'text-muted-foreground bg-muted/50'
          }`}>
            {agentRouting.source === 'fallback'
              ? `No strong match — using ${agentRouting.agent_name}`
              : `Routed to ${agentRouting.agent_name}`}
          </span>
        </div>
      )}
      {/* Phase progress — shown during orchestrated multi-phase execution */}
      {isCurrentStreamingMsg && isStreaming && orchestration && (
        <PhaseProgress orchestration={orchestration} />
      )}
      {/* Phase progress — persisted on historical messages (v4 April 2026) */}
      {!isCurrentStreamingMsg && msg.metadata?.orchestration_state && (
        <PhaseProgress orchestration={msg.metadata.orchestration_state} />
      )}
      {/* Provider switch notice — live stream */}
      {isCurrentStreamingMsg && isStreaming && providerSwitch && (
        <ProviderSwitchBadge notice={providerSwitch} />
      )}
      {/* Provider switch notice — persisted on historical messages */}
      {!isCurrentStreamingMsg && msg.metadata?.provider_switch && (
        <ProviderSwitchBadge notice={msg.metadata.provider_switch} />
      )}
      {/* Approval gate history — persisted on historical messages (v4 April 2026) */}
      {!isCurrentStreamingMsg && msg.metadata?.approval_history && msg.metadata.approval_history.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {msg.metadata.approval_history.map((entry, i) => {
            const tone =
              entry.decision === 'approve'
                ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40'
                : entry.decision === 'reject'
                  ? 'text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40'
                  : 'text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/40';
            const label =
              entry.decision === 'approve'
                ? 'Approved'
                : entry.decision === 'reject'
                  ? 'Rejected'
                  : 'Feedback';
            return (
              <span
                key={`approval-${i}`}
                className={`inline-flex items-center px-2 py-0.5 text-[11px] font-normal tracking-[-0.07em] rounded-sm ${tone}`}
                title={entry.feedback || entry.summary}
              >
                {label}{entry.phase_id ? ` · ${entry.phase_id}` : ''}
              </span>
            );
          })}
        </div>
      )}
      {/* Loading indicator — vertically centered with avatar, before any content */}
      {isCurrentStreamingMsg && isStreaming && !orchestration && !streamingSegments.some(s => s.type === 'content' && s.content) && !reasoningState?.content && (
        <div className="space-y-2.5 animate-pulse">
          <div className="h-3 bg-muted/60 rounded w-full" />
          <div className="h-3 bg-muted/50 rounded w-full" />
          <div className="h-3 bg-muted/40 rounded w-2/3" />
        </div>
      )}

      {/* Message content + inline indicators */}
      <div className="min-w-0 space-y-3">
        {/* Safety warnings — above content */}
        {isCurrentStreamingMsg && safetyWarnings.length > 0 && safetyWarnings.map((w, i) => (
          <SafetyBanner key={`safety-${i}`} warning={w} />
        ))}
        {/* Persisted safety warnings for past messages */}
        {!isCurrentStreamingMsg && msg.metadata?.safety_warnings?.map((w, i) => (
          <SafetyBanner key={`safety-${i}`} warning={w} />
        ))}

        {/* Reasoning disclosure — persisted for past messages (no inline segments) */}
        {!isCurrentStreamingMsg && msg.metadata?.reasoning && !msg.metadata?.segments?.some((s: any) => s.type === 'reasoning') && (() => {
          // Handle per-block object format and legacy single-string format
          const raw = msg.metadata.reasoning;
          if (typeof raw === 'object' && raw !== null) {
            return Object.entries(raw as Record<string, string>).map(([id, content]) =>
              content ? (
                <ReasoningDisclosure
                  key={`fallback-reasoning-${id}`}
                  label={content.split(/[.!?]\s/)[0]?.slice(0, 80) || 'Reasoning'}
                  content={content}
                  isStreaming={false}
                  tokenCount={msg.metadata?.reasoning_tokens as number | undefined}
                />
              ) : null
            );
          }
          return (
            <ReasoningDisclosure
              label={msg.metadata.reasoning_label || (raw as string).split(/[.!?]\s/)[0]?.slice(0, 80) || 'Reasoning'}
              content={raw as string}
              isStreaming={false}
              tokenCount={msg.metadata?.reasoning_tokens as number | undefined}
            />
          );
        })()}

        {/* Plan steps — persisted for past messages */}
        {!isCurrentStreamingMsg && msg.metadata?.plan_steps && msg.metadata.plan_steps.length > 0 && (
          <PlanChecklist steps={msg.metadata.plan_steps} />
        )}

        {/* Tool calls and content — interleaved in stream order */}
        {(() => {
          const toolCallMap = new Map(displayToolCalls.map(tc => [tc.tool_id, tc]));

          // Consultation state — live during streaming, persisted after
          const persistedConsultations: ConsultationState[] =
            (msg.metadata?.consultations as ConsultationState[] | undefined) ?? [];
          const activeConsultations = isCurrentStreamingMsg ? consultations : persistedConsultations;
          const consultationMap = new Map(
            activeConsultations.map((c) => [c.consultation_id, c]),
          );

          // Tool-use IDs that are "swallowed" by a consultation — their raw
          // tool_use card should be hidden in favor of the consultation bubble.
          const suppressedToolIds = new Set(
            activeConsultations
              .map((c) => c.parent_tool_use_id)
              .filter((id): id is string => typeof id === 'string' && id.length > 0),
          );

          // Tool rendering — v3 pipeline: show inline indicators for all tools.
          // Only persisted assistant messages can fetch the full tool output
          // (requires conversation_id + stable message_id); currently-streaming
          // messages have neither a persisted message_id nor an endpoint to hit.
          const toolConversationId = !isCurrentStreamingMsg ? msg.conversation_id : undefined;
          const toolMessageId = !isCurrentStreamingMsg ? msg.message_id : undefined;
          const renderTool = (tool: Pick<ToolCallState, 'tool_id' | 'tool_name' | 'status' | 'description' | 'reasoning' | 'duration_ms' | 'result_preview' | 'error' | 'sources' | 'expression' | 'result' | 'progress' | 'input' | 'output' | 'full_size_bytes'>, key: string) => {
            const name = tool.tool_name?.toLowerCase() || '';

            // create_artifact — skip tool card, artifact card renders separately
            if (name === 'create_artifact') return null;

            // batch_process — show progress bar via full ToolCallCard
            if (name === 'batch_process') {
              return <ToolCallCard key={key} tool={tool} conversationId={toolConversationId} messageId={toolMessageId} />;
            }

            // All other tools — inline collapsible indicator
            return <ToolCallCard key={key} tool={tool} conversationId={toolConversationId} messageId={toolMessageId} />;
          };

          // During streaming
          if (isCurrentStreamingMsg && isStreaming) {
            return (
              <>
                {streamingSegments.map((seg, idx) => {
                  if (seg.type === 'tool_call') {
                    if (suppressedToolIds.has(seg.tool_id)) return null;
                    const tool = toolCallMap.get(seg.tool_id);
                    if (!tool) return null;
                    return renderTool(tool, `seg-tool-${seg.tool_id}`);
                  }
                  if (seg.type === 'consultation') {
                    const consultation = consultationMap.get(seg.consultation_id);
                    if (!consultation) return null;
                    return (
                      <ConsultationBubble
                        key={`seg-consultation-${seg.consultation_id}`}
                        consultation={consultation}
                      />
                    );
                  }
                  if (seg.type === 'reasoning') {
                    const block = reasoningState?.blocks?.get(seg.reasoning_id);
                    if (!block?.content) return null;
                    return (
                      <ReasoningDisclosure
                        key={`seg-reasoning-${seg.reasoning_id}`}
                        label={block.isStreaming ? 'Thinking...' : (block.content.split(/[.!?]\s/)[0]?.slice(0, 80) || 'Reasoning')}
                        content={block.content}
                        isStreaming={block.isStreaming}
                      />
                    );
                  }
                  if (!seg.content?.trim()) return null;
                  const isLastContentSeg = idx === streamingSegments.map((s, i) => s.type === 'content' ? i : -1).filter(i => i >= 0).pop();
                  return (
                    <div key={`seg-content-${idx}`} className="text-sm md:text-base font-normal tracking-[-0.07em] leading-relaxed text-foreground">
                      <StreamingText content={seg.content} isStreaming={isLastContentSeg} inlineCitations={citationMap} onCitationClick={onCitationClick} />
                    </div>
                  );
                })}
              </>
            );
          }

          // Persisted messages
          const persistedSegments: MessageSegment[] = msg.metadata?.segments ?? [];

          if (persistedSegments.length > 0) {
            return persistedSegments.map((seg, idx) => {
              if (seg.type === 'tool_call') {
                if (suppressedToolIds.has(seg.tool_id)) return null;
                const tool = toolCallMap.get(seg.tool_id);
                if (!tool) return null;
                return renderTool(tool, `seg-tool-${seg.tool_id}`);
              }
              if (seg.type === 'consultation') {
                const consultation = consultationMap.get(seg.consultation_id);
                if (!consultation) return null;
                return (
                  <ConsultationBubble
                    key={`seg-consultation-${seg.consultation_id}`}
                    consultation={consultation}
                  />
                );
              }
              if (seg.type === 'reasoning') {
                // reasoning can be a per-block object { "reasoning-0": "...", ... }
                // or a legacy string (old messages persisted before this fix).
                const rawReasoning = msg.metadata?.reasoning;
                const reasoningContent = typeof rawReasoning === 'object' && rawReasoning !== null
                  ? (rawReasoning as Record<string, string>)[seg.reasoning_id] || ''
                  : rawReasoning;
                if (!reasoningContent) return null;
                const label = typeof reasoningContent === 'string'
                  ? reasoningContent.split(/[.!?]\s/)[0]?.slice(0, 80) || 'Reasoning'
                  : 'Reasoning';
                return (
                  <ReasoningDisclosure
                    key={`seg-reasoning-${idx}`}
                    label={label}
                    content={reasoningContent}
                    isStreaming={false}
                    tokenCount={msg.metadata?.reasoning_tokens as number | undefined}
                  />
                );
              }
              if (!seg.content?.trim()) return null;
              return (
                <div key={`seg-content-${idx}`} className="text-sm md:text-base font-normal tracking-[-0.07em] leading-relaxed text-foreground">
                  <StreamingText content={seg.content} isStreaming={false} inlineCitations={citationMap} onCitationClick={onCitationClick} />
                </div>
              );
            });
          }

          // Fallback: no segments
          return (
            <>
              {displayToolCalls.length > 0 && (
                <div className="space-y-1.5">
                  {displayToolCalls.map((tool, idx) =>
                    renderTool(tool, tool.tool_id || `tool-${idx}`),
                  )}
                </div>
              )}
              {displayContent && (
                <div className="text-sm md:text-base font-normal tracking-[-0.07em] leading-relaxed text-foreground">
                  <StreamingText content={displayContent} isStreaming={false} inlineCitations={citationMap} onCitationClick={onCitationClick} />
                </div>
              )}
            </>
          );
        })()}

        {/* Stream error — shown when message failed */}
        {msg.status === 'failed' && msg.metadata?.error && (
          <div className="flex items-start gap-2 px-3 py-2 bg-red-500/5 border border-red-500/10">
            <XCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs font-normal tracking-[-0.07em] text-red-500 leading-relaxed">
              {typeof msg.metadata.error === 'string' ? msg.metadata.error : JSON.stringify(msg.metadata.error)}
            </p>
          </div>
        )}

        {/* Artifacts — download cards for completed artifacts, inline buttons for streaming */}
        {resolvedArtifacts.length > 0 && (
          <div className="space-y-1.5">
            {resolvedArtifacts.map((artifact, idx) => {
              const downloadUrl = (artifact as StreamingArtifact).download_url || artifact.download_url;
              const synthesis =
                (artifact as StreamingArtifact).synthesis
                ?? (artifact as { synthesis?: import('@/lib/api/types').ArtifactSynthesis }).synthesis;
              // Render download card for artifacts with a download URL
              if (downloadUrl && !(artifact as StreamingArtifact).isStreaming) {
                return (
                  <ArtifactDownloadCard
                    key={`artifact-dl-${artifact.artifact_id}-${idx}`}
                    artifact_id={artifact.artifact_id}
                    title={artifact.title || artifact.type}
                    format={artifact.format || 'markdown'}
                    download_url={downloadUrl}
                    size_bytes={(artifact as StreamingArtifact).size_bytes ?? (artifact as { size_bytes?: number }).size_bytes}
                    synthesis={synthesis}
                  />
                );
              }
              // Streaming artifact — don't show anything, content streams into DocPanel
              // Non-downloadable artifact — show as a card anyway
              if ((artifact as StreamingArtifact).isStreaming) return null;
              return (
                <ArtifactDownloadCard
                  key={`artifact-nd-${artifact.artifact_id}-${idx}`}
                  artifact_id={artifact.artifact_id}
                  title={artifact.title || artifact.type}
                  format={artifact.format || 'markdown'}
                  synthesis={synthesis}
                />
              );
            })}
          </div>
        )}

        {/* Message footer + feedback — visible after stream completes */}
        {!isStreaming && msg.status === 'sent' && (
          <>
            <MessageFooter
              agentName={msg.metadata?.agent_name || agentInfo?.agent_name}
              model={msg.metadata?.model}
              outputTokens={msg.metadata?.token_breakdown?.output_tokens ?? (msg.metadata as any)?.usage?.output_tokens ?? msg.metadata?.tokens_used}
              durationMs={msg.metadata?.token_breakdown?.duration_ms ?? (msg.metadata as any)?.usage?.duration_ms ?? msg.metadata?.duration_ms}
              finishReason={msg.metadata?.finish_reason ?? msg.metadata?.stop_reason}
            />
            <MessageFeedback
              conversationId={msg.conversation_id}
              messageId={msg.message_id}
              className="mt-2"
            />
          </>
        )}

      </div>
      {/* Token budget warning — subtle context limit notice */}
      {tokenBudgetWarning && (
        <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-normal tracking-[-0.07em] text-amber-600 dark:text-amber-400 bg-amber-500/5 border border-amber-500/10">
          This conversation is using {Math.round(tokenBudgetWarning.usage_pct * 100)}% of its context window. Starting a new conversation may improve response quality.
        </div>
      )}
    </div>
    {/* Separator after completed assistant messages — marks the end of a turn */}
    {showSeparator && <div className="mt-4 border-b border-border/40" />}
    </>
  );
}, (prevProps, nextProps) => {
  // Custom comparator: skip re-render for unchanged messages.
  if (prevProps.msg !== nextProps.msg) return false;

  // Check edit state for this specific message
  const wasEditing = prevProps.editingMessageId === prevProps.msg.message_id;
  const isEditing = nextProps.editingMessageId === nextProps.msg.message_id;
  if (wasEditing !== isEditing) return false;
  if (isEditing && prevProps.editedContent !== nextProps.editedContent) return false;

  // Streaming indicator props — only matters for the active streaming message
  if (prevProps.showSeparator !== nextProps.showSeparator) return false;
  if (prevProps.isCurrentStreamingMsg !== nextProps.isCurrentStreamingMsg) return false;
  if (nextProps.isCurrentStreamingMsg) {
    // Re-render the streaming message when any streaming data changes
    if (prevProps.segments !== nextProps.segments) return false;
    if (prevProps.reasoningState !== nextProps.reasoningState) return false;
    if (prevProps.toolCalls !== nextProps.toolCalls) return false;
    if (prevProps.artifacts !== nextProps.artifacts) return false;
    if (prevProps.isStreaming !== nextProps.isStreaming) return false;
    if (prevProps.safetyWarnings !== nextProps.safetyWarnings) return false;
    if (prevProps.tokenBreakdown !== nextProps.tokenBreakdown) return false;
    if (prevProps.orchestration !== nextProps.orchestration) return false;
    if (prevProps.tokenBudgetWarning !== nextProps.tokenBudgetWarning) return false;
    if (prevProps.providerSwitch !== nextProps.providerSwitch) return false;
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
  const user = useAuthStore((s) => s.user);
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  // Random greeting and question - deferred to client to avoid hydration mismatch
  // Re-randomize when workspace changes so the user sees a visual transition
  const [greetingData, setGreetingData] = useState({ greeting: '', question: '' });
  useEffect(() => {
    const greetingIndex = Math.floor(Math.random() * greetingVariations.length);
    const questionIndex = Math.floor(Math.random() * questionVariations.length);
    const firstName = user?.name?.split(' ')[0];
    setGreetingData({
      greeting: greetingVariations[greetingIndex](firstName),
      question: questionVariations[questionIndex]
    });
  }, [user?.name, currentWorkspaceId]);
  const { greeting, question } = greetingData;
  
  // State for editing user prompts
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const editInputRef = useRef<HTMLDivElement>(null);
  
  // State for selected source in sources card
  const [selectedSource, setSelectedSource] = useState<CitationReference | null>(null);

  // Save as workflow modal state
  const [showSaveAsWorkflow, setShowSaveAsWorkflow] = useState(false);

  // Drag-and-drop file state
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const dragCounter = useRef(0);
  
  // Use the chat store for messages and streaming — granular selectors
  // to avoid re-renders from unrelated streaming state changes (heartbeats, lastEventId, etc.)
  const currentConversationId = useChatStore((s) => s.currentConversationId);
  const chatMessages = useChatStore((s) => {
    const id = s.currentConversationId;
    return id ? s.messagesByConversation.get(id) : undefined;
  });
  const chatIsStreaming = useChatStore((s) => s.streaming.isStreaming);
  const chatIsStalled = useChatStore((s) => s.streaming.system.isStalled);
  const chatStreamedContent = useChatStore((s) => s.streaming.streamedContent);
  const chatStreamingSegments = useChatStore((s) => s.streaming.segments);
  const chatStreamingToolCalls = useChatStore((s) => s.streaming.toolCalls);
  const chatStreamingConsultations = useChatStore((s) => s.streaming.consultations);
  const chatStreamingArtifacts = useChatStore((s) => s.streaming.artifacts);
  const chatStreamingAgentInfo = useChatStore((s) => s.streaming.agentInfo);
  const chatStreamingAgentRouting = useChatStore((s) => s.streaming.agentRouting);
  const chatStreamingReasoning = useChatStore((s) => s.streaming.reasoning);
  const chatStreamingSafetyWarnings = useChatStore((s) => s.streaming.safetyWarnings);
  // activeDelegation removed — delegation events no longer in SSE protocol
  const chatStreamingTokenBreakdown = useChatStore((s) => s.streaming.tokenBreakdown);
  const chatStreamingOrchestration = useChatStore((s) => s.streaming.orchestration);
  const chatStreamingTokenBudgetWarning = useChatStore((s) => s.streaming.tokenBudgetWarning);
  const chatStreamingProviderSwitch = useChatStore((s) => s.streaming.providerSwitch);
  const chatPendingApproval = useChatStore((s) => s.streaming.pendingApproval);
  const resumeFromApproval = useChatStore((s) => s.resumeFromApproval);
  const chatRateLimitRetryAfter = useChatStore((s) => s.rateLimitRetryAfter);
  const sendMessageAction = useChatStore((s) => s.sendMessage);
  const editMessage = useChatStore((s) => s.editMessage);

  // Messages for the current conversation (deduplicated + system-notice filtered)
  const messages = useMemo(() => {
    if (!currentConversationId) return [];
    const raw = chatMessages || [];
    // v4 Tranche 6 (April 2026) — the backend's stream-layer routing guard
    // injects messages prefixed with `SYSTEM NOTICE (stream-layer routing
    // guard):` into history so the agent sees them next round. They're
    // backend plumbing — users should never see them in the transcript.
    const ROUTING_GUARD_PREFIX = 'SYSTEM NOTICE (stream-layer routing guard):';
    // Deduplicate consecutive assistant messages with identical content
    // (can happen when backend echoes delegated agent output)
    return raw.filter((msg, idx) => {
      if (msg.content?.trimStart().startsWith(ROUTING_GUARD_PREFIX)) return false;
      if (idx === 0 || msg.role !== 'assistant' || !msg.content) return true;
      const prev = raw[idx - 1];
      return !(prev.role === 'assistant' && prev.content === msg.content);
    });
  }, [currentConversationId, chatMessages]);

  const isStreaming = chatIsStreaming;
  const reasoningState: ReasoningState = chatStreamingReasoning ?? initialReasoningState;
  const toolCalls = chatStreamingToolCalls ?? [];
  const artifacts = chatStreamingArtifacts ?? [];
  const agentInfo = chatStreamingAgentInfo;

  // Active plan steps — parsed from streaming content or last message metadata
  const activePlanSteps = useMemo(() => {
    if (isStreaming && chatStreamedContent) {
      const { steps } = parseChecklistMarkers(chatStreamedContent);
      if (steps.length > 0) return steps;
    }
    // Check latest assistant message for persisted plan steps
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const meta = msg.metadata as Record<string, unknown> | undefined;
      if (msg.role === 'assistant' && meta?.plan_steps && Array.isArray(meta.plan_steps) && meta.plan_steps.length > 0) {
        return meta.plan_steps as ChecklistStep[];
      }
    }
    return [];
  }, [isStreaming, chatStreamedContent, messages]);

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
  
  // Auto-scroll — only scroll if user hasn't scrolled up.
  // Uses 'instant' behavior so smooth animation can't fight user scrolling.
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isUserNearBottomRef = useRef(true);
  const scrollRafRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef(false);

  // Track whether user is near bottom — ignore programmatic scrolls
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const onScroll = () => {
      // Skip detection during our own programmatic scrolls
      if (programmaticScrollRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = container;
      isUserNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 80;
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to bottom during streaming — instant, no animation to fight user
  useEffect(() => {
    if (!isUserNearBottomRef.current) return;
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (container) {
        programmaticScrollRef.current = true;
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
        // Reset flag after smooth scroll animation completes (~300ms)
        setTimeout(() => { programmaticScrollRef.current = false; }, 350);
      }
      scrollRafRef.current = null;
    });
    return () => {
      if (scrollRafRef.current) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [messages.length, chatStreamedContent, chatStreamingToolCalls, chatStreamingReasoning, chatStreamingArtifacts]);

  // Always snap to bottom when user sends a new message
  const prevMessageCountRef = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      isUserNearBottomRef.current = true;
      const container = scrollContainerRef.current;
      if (container) {
        requestAnimationFrame(() => {
          container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
        });
      }
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length]);
  
  // Handle when user sends a message with context (vault folders, etc.)
  const handleAIMessageWithContext = useCallback(async (data: ChatMessageWithContext) => {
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
  }, [sendMessageAction, selectedAgent?.agent_id, currentWorkspace?.workspace_id]);

  // Simple message handler — delegates to handleAIMessageWithContext so model/context is never dropped
  const handleAIMessage = useCallback(async (message: string) => {
    await handleAIMessageWithContext({ message });
  }, [handleAIMessageWithContext]);

  // Handle citation click — open CitationPanel with source details
  const openCitationPanel = useUIStore((state) => state.openCitationPanel);
  const handleCitationClick = useCallback((citation: CitationReference) => {
    setSelectedSource(citation);
    openCitationPanel({
      text: citation.location?.text_excerpt || '',
      source_id: citation.source_id,
      source_title: citation.title,
      page: citation.location?.page,
    });
  }, [openCitationPanel]);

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
      setDroppedFiles(files);
    }
  }, []);

  // Check if we have an active conversation
  const hasConversation = messages.length > 0;
  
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
            <span className="text-sm font-normal tracking-[-0.07em]">Drop to attach</span>
          </div>
        </div>
      )}
      
      {hasConversation ? (
        /* Conversation View - Chat messages + input */
        <div className="h-full flex flex-col relative">
          {/* Top gradient fade */}
          <div className="absolute top-0 left-0 right-0 h-8 z-10 pointer-events-none bg-gradient-to-b from-background via-background/50 to-transparent" />

          {/* Messages Area (scrollable) - extends behind gradients */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 overscroll-none">
            <div className="flex justify-center gap-6">
              {/* Main chat content */}
              <div className="w-full max-w-[48rem] pl-10 pr-4 pt-12 pb-52 space-y-8">
              {messages.map((msg: Message, idx: number) => {
                // Show separator after every completed message that is followed by a different role.
                // This places a line after user prompts (before assistant response) and after
                // assistant messages (before next user prompt). Skip during active streaming.
                const nextMsg = messages[idx + 1];
                const isStreamingThis = isStreaming && msg.status === 'streaming';
                const hasRoleChange = nextMsg && nextMsg.role !== msg.role;
                const showSeparator = hasRoleChange && !isStreamingThis;

                return (
                <MessageItem
                  key={msg.message_id || idx}
                  msg={msg}
                  userInitial={user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                  editingMessageId={editingMessageId}
                  editedContent={editedContent}
                  editInputRef={editInputRef}
                  isStreaming={isStreaming}
                  onStartEdit={handleStartEdit}
                  onCancelEdit={handleCancelEdit}
                  onSubmitEdit={handleSubmitEdit}
                  onEditedContentChange={setEditedContent}
                  agentInfo={agentInfo}
                  agentRouting={isStreamingThis ? chatStreamingAgentRouting : null}
                  onCitationClick={handleCitationClick}
                  isCurrentStreamingMsg={isStreamingThis}
                  reasoningState={reasoningState}
                  toolCalls={toolCalls}
                  consultations={isStreamingThis ? chatStreamingConsultations : []}
                  artifacts={artifacts}
                  segments={isStreamingThis ? chatStreamingSegments : []}
                  openDocPanel={openDocPanel}
                  safetyWarnings={isStreamingThis ? chatStreamingSafetyWarnings : []}
                  tokenBreakdown={isStreamingThis ? chatStreamingTokenBreakdown : null}
                  orchestration={isStreamingThis ? chatStreamingOrchestration : null}
                  tokenBudgetWarning={isStreamingThis ? chatStreamingTokenBudgetWarning : null}
                  providerSwitch={isStreamingThis ? chatStreamingProviderSwitch : null}
                  showSeparator={showSeparator}
                />
                );
              })}
              
              {/* Approval gate — v4 April 2026 human-in-the-loop.
                  Rendered when the backend has paused the stream at an
                  approval_gate phase. The stream has already ended cleanly;
                  resumeFromApproval() re-enters the SSE loop with the decision. */}
              {chatPendingApproval && (
                <ApprovalCard
                  approval={chatPendingApproval}
                  disabled={isStreaming}
                  onDecision={async (decision, feedback) => {
                    await resumeFromApproval(decision, feedback);
                  }}
                />
              )}

              {/* Rate limit banner for chat */}
              {chatRateLimitRetryAfter && (
                <div className="px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-200 text-xs font-normal tracking-[-0.07em] flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Too many requests. Please wait before sending another message.
                </div>
              )}

              {/* Save as workflow CTA — shown after at least one assistant response */}
              {messages.some(m => m.role === 'assistant') && !isStreaming && currentConversationId && (
                <div className="mt-2 flex justify-start">
                  <button
                    onClick={() => setShowSaveAsWorkflow(true)}
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground/70 hover:text-foreground hover:bg-muted"
                  >
                    <Bookmark className="w-3 h-3" />
                    Save as workflow
                  </button>
                </div>
              )}

              </div>

              {/* Sources Card - positioned on the right, reads from last assistant message metadata */}
              {(() => {
                const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant');
                const metaSources = (lastAssistant?.metadata && 'sources' in lastAssistant.metadata ? lastAssistant.metadata.sources : undefined) ?? [];
                if (metaSources.length === 0 && !selectedSource) return null;
                return (
                  <div className="hidden xl:block w-52 flex-shrink-0 pt-10">
                    <div className="sticky top-10">
                      {selectedSource ? (
                        <div className="space-y-3">
                          <button
                            onClick={() => setSelectedSource(null)}
                            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                          >
                            ← Back
                          </button>
                          <p className="text-sm font-normal text-foreground">
                            {selectedSource.title}
                          </p>
                          {selectedSource.location?.text_excerpt && (
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              "{selectedSource.location.text_excerpt}"
                            </p>
                          )}
                          {selectedSource.location?.page && (
                            <p className="text-xs text-muted-foreground/70">
                              Page {selectedSource.location.page}
                            </p>
                          )}
                          {selectedSource.deep_link_uri && (
                            <a
                              href={selectedSource.deep_link_uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                              Open source →
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs font-normal text-muted-foreground mb-2">Sources</p>
                          {metaSources.map((source: ProvenanceSource, idx: number) => (
                            <button
                              key={`${source.source_id}-${idx}`}
                              onClick={() => handleCitationClick({
                                marker: `[${idx + 1}]`,
                                source_id: source.source_id,
                                title: source.title,
                                source_type: source.source_type,
                                location: source.location || { text_excerpt: '' },
                              })}
                              className="w-full text-left p-2 hover:bg-muted/50 transition-colors group"
                            >
                              <p className="text-xs font-normal text-foreground truncate group-hover:text-foreground">
                                {source.title}
                              </p>
                              {source.location?.text_excerpt && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {source.location.text_excerpt}
                                </p>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
          
          {/* Chat Input - fixed at bottom with peek-through effect */}
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="pointer-events-auto">
              {/* Gradient overlay — extends above the input for a soft fade */}
              <div className="absolute inset-0 -top-8 bg-gradient-to-t from-background via-background/60 to-transparent" />
              <div className="relative max-w-[48rem] mx-auto pl-10 pr-4 pt-6 pb-6">
                {activePlanSteps.length > 0 ? (
                  /* Shared container: plan + chat input as one element */
                  <div className="border border-border bg-muted/90 backdrop-blur-xl shadow-sm overflow-hidden">
                    <div className="border-b border-border/60">
                      <PlanChecklist steps={activePlanSteps} />
                    </div>
                    <AnimatedAIChat
                      onMessage={handleAIMessage}
                      onMessageWithContext={handleAIMessageWithContext}
                      placeholder="Continue conversation..."
                      isStreaming={isStreaming}
                      onStop={() => useChatStore.getState().cancelStream()}
                      isThinking={reasoningState.isStreaming}
                      currentThought={reasoningState.content || null}
                      droppedFiles={droppedFiles}
                      onDroppedFilesConsumed={() => setDroppedFiles([])}
                      menuOpensUp
                      className="rounded-none border-0 shadow-none bg-transparent"
                      disabled={!!chatRateLimitRetryAfter}
                    />
                  </div>
                ) : (
                  <AnimatedAIChat
                    onMessage={handleAIMessage}
                    onMessageWithContext={handleAIMessageWithContext}
                    placeholder="Continue conversation..."
                    isStreaming={isStreaming}
                    onStop={() => useChatStore.getState().cancelStream()}
                    isThinking={reasoningState.isStreaming}
                    currentThought={reasoningState.content || null}
                    droppedFiles={droppedFiles}
                    onDroppedFilesConsumed={() => setDroppedFiles([])}
                    menuOpensUp
                    disabled={!!chatRateLimitRetryAfter}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <div className="w-full max-w-[48rem] pl-10 pr-4">
            {/* Greeting and Question - aligned with chat input */}
            <div className="flex items-start gap-3 mb-4 select-none pointer-events-none pl-1">
              <AnimatedGreetingAvatar className="w-7 h-7" />
              <div className="flex flex-col">
                <span className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                  {greeting}
                </span>
                <span className="text-base font-normal tracking-[-0.07em] text-foreground">
                  {question}
                </span>
              </div>
            </div>
            <AnimatedAIChat
              onMessage={handleAIMessage}
              onMessageWithContext={handleAIMessageWithContext}
              isStreaming={isStreaming}
              onStop={() => useChatStore.getState().cancelStream()}
              isThinking={reasoningState.isStreaming}
              currentThought={reasoningState.content || null}
              droppedFiles={droppedFiles}
              onDroppedFilesConsumed={() => setDroppedFiles([])}
              disabled={!!chatRateLimitRetryAfter}
            />
          </div>
        </div>
      )}

      {/* Save as Workflow Modal */}
      {currentConversationId && (
        <SaveAsWorkflowModal
          isOpen={showSaveAsWorkflow}
          onClose={() => setShowSaveAsWorkflow(false)}
          conversationId={currentConversationId}
        />
      )}
    </div>
  );
};
