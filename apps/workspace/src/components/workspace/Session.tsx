import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { PenLine, Check, X, Copy, XCircle, AlertCircle, CloudUpload, FolderLock, Bookmark, ImageIcon, FileSpreadsheet, FileCode, FileArchive, Music, Video, File, FileText, ArrowDown, PanelRight } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import type { ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import { StreamingText, parseChecklistMarkers } from '@/components/ui/feedback/streaming-text';
import { RichText } from '@/components/ui/feedback/rich-text';
// 2026-05-10 (Tier 2D) — `<ToolCallCard>`, `<ConsultationBubble>`,
// `<ThinkingBlock>`, and `<WorkingLog>` are now consumed inside
// `MessageItem.WorkingLog.tsx`; Session.tsx no longer imports them
// directly. `<PlanChecklist>` stays — it renders persisted plan
// checklists outside the working-log surface.
import { PlanChecklist } from '@/components/ui/chat/plan-checklist';
import { MessageHeader } from '@/components/ui/chat/message-header';
// FlagsLine + MessageFooter + MessageFeedback moved into the
// `Footer` subcomponent (Tier 2D extraction 2026-05-10).
import { StalenessBadge } from '@/components/ui/chat/staleness-badge';
// AudienceChip moved into the Prose subcomponent (Tier 2D 2026-05-10).
import { ConversationInspector } from '@/components/workspace/ConversationInspector';
import { WorkingLog as MessageItemWorkingLog } from '@/components/ui/chat/message-item/WorkingLog';
// ArtifactDownloadCard + ArtifactSynthesisPlaceholder moved into the
// `Artifacts` subcomponent (Tier 2D extraction 2026-05-10).
import { SaveAsWorkflowModal } from '@/components/ui/overlay/save-as-workflow-modal';
// DelegationCard removed — delegation events no longer in SSE protocol
import { SafetyBanners } from '@/components/ui/chat/message-item/SafetyBanners';
import { Presence, LiveElapsed } from '@/components/ui/chat/message-item/Presence';
import { DealRoomGoldenPath } from '@/components/workspace/DealRoomGoldenPath';
import { RoutingChip } from '@/components/ui/chat/message-item/RoutingChip';
import { Artifacts, type ResolvedArtifact } from '@/components/ui/chat/message-item/Artifacts';
import { Footer } from '@/components/ui/chat/message-item/Footer';
import { Prose } from '@/components/ui/chat/message-item/Prose';
import { PhaseProgress } from '@/components/ui/chat/phase-progress';
import { ProviderSwitchBadge } from '@/components/ui/chat/provider-switch-badge';
// PlanCard + hasProposedPlanHeading moved into the Prose subcomponent
// (Tier 2D 2026-05-10).
import { CheckpointComposer } from '@/components/workspace/CheckpointComposer';
import { parseFlags } from '@/lib/conversation/flags';
import { resolveMessageState } from '@/lib/conversation/messageState';
import { buildEnrichedCitationMap } from '@/lib/conversation/enrichedCitations';
import { ApprovalCard } from '@/components/ui/chat/approval-card';
import { ChoicePicker } from '@/components/ui/chat/choice-picker';
// MessageFooter + MessageFeedback moved (see Footer subcomponent).
import { RichTextInput } from '@/components/ui/primitives/rich-text-input';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useWorkspacesStore, useAgentsStore, useAuthStore, useUIStore, useChatStore, useVaultStore, useMattersStore } from '@/stores';
import type { Message, ReasoningState, AgentInfo, ToolCallState, StreamingArtifact, ChecklistStep, MessageSegment, SafetyWarning, StreamingState, ConsultationState } from '@/stores/chat/types';
import type { CitationReference, PlanModePhase } from '@/lib/streaming/types';
import { getAgentGradient, getAgentGradientByIndustry, defaultAgentGradient, gradients } from '@/data/agentGradients';
import { initialReasoningState } from '@/stores/chat/types';
import { cn } from '@/lib/utils';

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

// Question variations - what we ask after greeting (CRE deal-desk framing)
const questionVariations = [
  'What are we working on?',
  'What deal are we working on?',
  'Which property are we looking at?',
  'What can we help you analyze?',
  'What would you like to work on?',
  "What's on the deal desk today?",
  'How can we help today?',
];

// Stable empty array so MessageItem's memo sees a constant `followOns` identity
// for parents with no follow-ons (a fresh [] each render would re-render them).
const EMPTY_FOLLOW_ONS: Message[] = [];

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
// MessageItem — memoized per-message component
// Past messages skip re-renders; only the streaming/editing message re-renders.
// =====================================================

interface MessageItemProps {
  msg: Message;
  /** Phase H.6 — follow-on messages that point to `msg.message_id` as parent.
   *  Rendered indented under the parent's prose. */
  followOns?: Message[];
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
  safetyWarnings: SafetyWarning[];
  orchestration: import('@/stores/chat/types').OrchestrationState | null;
  tokenBudgetWarning: import('@/stores/chat/types').TokenBudgetWarning | null;
  providerSwitch: import('@/stores/chat/types').ProviderSwitchNotice | null;
  /** Plan mode (live, only meaningful for the streaming message) */
  streamingPlanMode: boolean;
  streamingPlanPhase: PlanModePhase;
  /** v4 May 2026 — live enriched citations (only set for the streaming msg).
   *  Persisted messages read msg.metadata.enriched_citations directly. */
  liveEnrichedCitations: import('@/lib/streaming/types').EnrichedCitation[] | null;
  /** True when this assistant message is the last in a user→assistant pair (show separator) */
  showSeparator: boolean;
  /**
   * True when this message is the last in the conversation (nothing after it).
   * Drives whether the plan-card / checkpoint affordances inside the message
   * are still actionable.
   */
  isLastMessage: boolean;
}

// AttachedFilePills — the file/folder chips under a user prompt. Extracted from
// MessageItem and given its OWN useVaultStore subscription so a vault mutation
// (upload/rename/delete, which replaces the files/folders Map identity) re-renders
// only these pills, not every MessageItem in the thread (P5.2). Memoized on
// `metadata` identity; only user messages that reference vault context render it.
const AttachedFilePills = React.memo(function AttachedFilePills({
  metadata,
}: {
  metadata: Message['metadata'];
}) {
  const vaultFiles = useVaultStore((state) => state.files);
  const vaultFolders = useVaultStore((state) => state.folders);

  // Collect all file names from multiple sources and deduplicate
  const allFileNames = new Set<string>([
    ...(metadata?.file_names ?? []),
    ...(metadata?.inline_file_names ?? []),
    ...(metadata?.context?.file_names ?? []),
    ...(metadata?.context?.inline_file_names ?? []),
  ]);
  const folderIds = metadata?.context?.vault_folder_ids ?? [];
  const vaultFileIds = metadata?.context?.vault_file_ids ?? [];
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
    <div className="mt-2 flex flex-wrap gap-1.5 justify-end">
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
});

const MessageItem = React.memo(function MessageItem({
  msg,
  followOns = [],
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
  safetyWarnings,
  orchestration,
  tokenBudgetWarning,
  providerSwitch,
  streamingPlanMode,
  streamingPlanPhase,
  liveEnrichedCitations,
  showSeparator,
  isLastMessage,
}: MessageItemProps) {
  // 2026-05-11 — audience-variant override state removed along with
  // the audience-variants feature. The plumbing existed end-to-end
  // but had no composer-side UI affordance; per CLAUDE.md principle
  // #1 ("if it doesn't run, it doesn't exist"), the feature was
  // ripped out across BE + FE.

  // Citation map — built unconditionally so React Hooks order stays stable
  // across user / assistant branches. Returns undefined for user messages,
  // which simply means no inline citation rendering downstream.
  //
  // Precedence:
  //   1. **Live enriched** (`liveEnrichedCitations`) for the actively-streaming
  //      message — flips each `[^N]` from grayed placeholder to active marker
  //      the moment its `citation_delta` arrives.
  //   2. **Persisted enriched** (`msg.metadata.enriched_citations`) — the same
  //      shape, persisted at finalize so reload from REST keeps fidelity.
  //   3. **Legacy** (`msg.metadata.citations`) — pre-2026-05 stored history
  //      with paragraph/source_index markers (`[1, ¶14]` etc.). Bracket-tag
  //      lookup AND a bare `[N]` lookup so both rendering paths resolve.
  const citationMap = useMemo(() => {
    // 1 + 2: enriched (live preferred over persisted for the streaming msg)
    const enriched = liveEnrichedCitations && liveEnrichedCitations.length > 0
      ? liveEnrichedCitations
      : msg.metadata?.enriched_citations;
    const enrichedMap = buildEnrichedCitationMap(enriched);
    if (enrichedMap) return enrichedMap;

    // 3: legacy (paragraph/source_index)
    const citations = msg.metadata?.citations;
    if (!citations || citations.length === 0) return undefined;
    const map = new Map<string, CitationReference>();
    citations.forEach((c: any) => {
      if (c.marker && c.location) {
        map.set(c.marker, c as CitationReference);
        return;
      }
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
        map.set(`[${c.source_index}]`, ref);
      }
    });
    return map.size > 0 ? map : undefined;
  }, [liveEnrichedCitations, msg.metadata?.enriched_citations, msg.metadata?.citations]);

  if (msg.role === 'user') {
    return (
      <>
        {/* Right-aligned user prompt — chat-app pattern (Claude.ai / ChatGPT).
            The bubble carries the identity (no avatar in the thread) and a
            subtle bg + rounded corners separate it visually from the agent's
            full-width response below. The flex justify-end pushes everything
            in this row to the right; the inner column is capped at ~78% so
            long prompts wrap before reaching the agent's left edge. */}
        <div className="group relative flex justify-end">
          <div className="min-w-0 max-w-[78%] flex flex-col items-end">
            {editingMessageId === msg.message_id ? (
              /* Editing mode — borderless inline edit, still right-aligned */
              <div className="space-y-2 w-full">
                <RichTextInput
                  ref={editInputRef}
                  value={editedContent}
                  onChange={onEditedContentChange}
                  className="w-full text-body-medium font-normal tracking-[-0.07em] leading-relaxed bg-transparent border-none text-foreground text-right"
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
                <div className="flex items-center justify-end gap-2">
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
              /* Display mode — bubble matches the sidebar surface so user
                  prompts read as a small "card" lifted off the canvas.
                  Fully rounded on all four corners (no asymmetric tail). */
              <>
                <div className="bg-[hsl(var(--sidebar-bg))] border border-border/60 rounded-lg px-4 py-2.5">
                  <p className="text-body-medium font-normal tracking-[-0.07em] leading-relaxed whitespace-pre-wrap text-foreground">
                    <RichText>{msg.content}</RichText>
                  </p>
                </div>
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
                {/* Attached files — from persisted metadata or vault context.
                    Owns its own vault subscription (P5.2) so vault mutations
                    don't re-render the thread. */}
                <AttachedFilePills metadata={msg.metadata} />
              </>
            )}
          </div>
        </div>
        {showSeparator && <div className="mt-4 border-b border-border/40" />}
      </>
    );
  }

  // Assistant message
  // Tool calls + artifacts: resolved through the central
  // ``resolveMessageState`` helper. Live streaming state passes
  // through verbatim during stream — no explicit-field re-map (the
  // 2026-05-09 ``display_label`` bug came from exactly that pattern;
  // see lib/conversation/messageState.ts header for the rationale).
  // Persisted metadata used after stream completion.
  const resolvedState = resolveMessageState({
    msg,
    isCurrentStreamingMsg,
    liveToolCalls: toolCalls,
    liveArtifacts: artifacts,
  });
  const resolvedToolCalls = resolvedState.toolCalls;
  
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
  const rawDisplayContent = failedToolTexts.length > 0
    ? failedToolTexts.reduce((content, text) => content.replace(text, '').replace(text, ''), msg.content).trim()
    : msg.content;

  // Strip the trailing `Flags: …` line so it can render as a pinned chip
  // group below the message. v4 May 2026 — substantive deliverables always
  // end with this line (or "Flags: none."); rendering chips out-of-flow
  // keeps it visually distinct from the formal artifact body. Empty case
  // still surfaces a "No flags" chip so stable presence reads as a trust
  // signal across messages.
  const { content: displayContent, flags: parsedFlags } = parseFlags(rawDisplayContent);

  const resolvedArtifacts = resolvedState.artifacts;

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
        <RoutingChip routing={agentRouting} />
      )}
      {/* Phase progress + provider switch — live during stream,
          persisted from metadata after. Resolved in one place each. */}
      {(() => {
        const live = isCurrentStreamingMsg && isStreaming;
        const orch = live ? orchestration : msg.metadata?.orchestration_state;
        const psw = live ? providerSwitch : msg.metadata?.provider_switch;
        return (
          <>
            {orch && <PhaseProgress orchestration={orch} />}
            {psw && <ProviderSwitchBadge notice={psw} />}
          </>
        );
      })()}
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
      {/* Message body — header → working log → response prose → artifact → flags → footer */}
      <div className="min-w-0 space-y-3">
        {/* Identity strip + Phase H badges (staleness, followup status). */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <MessageHeader
              agentName={msg.metadata?.agent_name || agentInfo?.agent_name}
              modelLabel={msg.metadata?.model}
              planMode={isCurrentStreamingMsg ? streamingPlanMode : (msg.metadata?.plan_mode ?? false)}
              planPhase={isCurrentStreamingMsg ? streamingPlanPhase : (msg.metadata?.plan_phase ?? 'off')}
            />
          </div>
          {/* Phase H.6 — staleness pill. Only renders for matter-anchored,
              persisted messages where the workplan has moved since this
              response. Pure-read polling under the hood. */}
          {!isCurrentStreamingMsg && msg.matter_revision_at_write != null && (
            <StalenessBadge
              conversationId={msg.conversation_id}
              messageId={msg.message_id}
              hasMatterRevision={true}
              className="flex-shrink-0"
            />
          )}
          {/* Phase H.6 — followup_status badge on parents that promised a
              follow-on (multi-stage / incomplete / re-evaluate). */}
          {msg.followup_status && (
            <span
              className={cn(
                'flex-shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-normal tracking-[-0.07em]',
                msg.followup_status === 'pending' && 'bg-muted text-muted-foreground',
                msg.followup_status === 'delivered' && 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
                msg.followup_status === 'failed' && 'bg-red-500/10 text-red-700 dark:text-red-400',
              )}
              title={
                msg.followup_status === 'pending'
                  ? 'Follow-on in flight'
                  : msg.followup_status === 'delivered'
                    ? 'All promised follow-ons delivered'
                    : 'Promised follow-on did not come through'
              }
            >
              {msg.followup_status === 'pending' && 'Follow-on pending'}
              {msg.followup_status === 'delivered' && 'Follow-on delivered'}
              {msg.followup_status === 'failed' && 'Follow-on failed'}
            </span>
          )}
        </div>

        {/* Safety warnings — live + persisted resolved through one component. */}
        <SafetyBanners
          warnings={
            isCurrentStreamingMsg
              ? safetyWarnings
              : (msg.metadata?.safety_warnings ?? [])
          }
        />


        {/* Persisted plan checklist */}
        {!isCurrentStreamingMsg && msg.metadata?.plan_steps && msg.metadata.plan_steps.length > 0 && (
          <PlanChecklist steps={msg.metadata.plan_steps} />
        )}

        {/* Working log + response prose */}
        {(() => {
          const isLive = isCurrentStreamingMsg && isStreaming;
          const persistedSegments: MessageSegment[] = msg.metadata?.segments ?? [];
          const segments: MessageSegment[] = isLive ? streamingSegments : persistedSegments;

          const persistedConsultations: ConsultationState[] =
            (msg.metadata?.consultations as ConsultationState[] | undefined) ?? [];
          const activeConsultations = isCurrentStreamingMsg ? consultations : persistedConsultations;

          const toolConversationId = !isCurrentStreamingMsg ? msg.conversation_id : undefined;
          const toolMessageId = !isCurrentStreamingMsg ? msg.message_id : undefined;

          // Mental-model split: the leading run of working segments
          // (thinking + tool + consultation) goes inside <WorkingLog />.
          // Everything from the first prose segment onward is the response.
          // The actual children build + render lives in MessageItemWorkingLog
          // (Tier 2D extraction) — this IIFE keeps the segment split + prose
          // computation because both halves share `firstProseIdx`.
          const firstProseIdx = segments.findIndex(
            s => s.type === 'content' && (s.content?.trim().length ?? 0) > 0,
          );
          const workingSegs = firstProseIdx === -1 ? segments : segments.slice(0, firstProseIdx);
          const proseSegs = firstProseIdx === -1 ? [] : segments.slice(firstProseIdx);

          // Resolve prose content. Segmented path concats content segs;
          // legacy fallback uses displayContent.
          const baseProseContent =
            proseSegs.length > 0
              ? proseSegs
                  .filter(s => s.type === 'content')
                  .map(s => (s as { type: 'content'; content: string }).content)
                  .join('')
              : (segments.length === 0 ? displayContent : '');

          // 2026-05-11 — audience-variant override logic removed.
          const proseContent = baseProseContent;

          // Presence — only when nothing has landed on a live stream.
          // `workingHasContent` here is a coarse "did anything land in the
          // working log" heuristic that mirrors what
          // MessageItemWorkingLog answers internally; we need it locally
          // to decide whether to show the typing-shimmer fallback.
          const workingHasContent =
            workingSegs.length > 0 ||
            (segments.length === 0 &&
              (displayToolCalls.length > 0 || !!msg.metadata?.reasoning));
          const hasAnyContent = workingHasContent || proseContent.length > 0;

          return (
            <>
              {isLive && !hasAnyContent && <Presence />}

              <MessageItemWorkingLog
                isLive={isLive}
                segments={segments}
                workingSegs={workingSegs}
                displayToolCalls={displayToolCalls}
                consultations={activeConsultations}
                reasoningState={reasoningState}
                persistedReasoning={msg.metadata?.reasoning}
                toolConversationId={toolConversationId}
                toolMessageId={toolMessageId}
              />


              <Prose
                proseContent={proseContent}
                isLive={isLive}
                isLastMessage={isLastMessage}
                streamingPlanPhase={isLive ? streamingPlanPhase : null}
                msg={msg}
                citationMap={citationMap}
                onCitationClick={onCitationClick}
              />

              {/* Phase 3 (2026-06-10) — long-turn heartbeat. Once content has
                  landed, the elapsed clock keeps a 10–15 min memo turn
                  visibly alive between events. */}
              {isLive && hasAnyContent && <LiveElapsed />}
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

        {/* Artifacts — download cards / synthesis placeholders / fallback */}
        <Artifacts artifacts={resolvedArtifacts as ResolvedArtifact[]} />


        {/* Phase H.6 — threaded follow-ons. Renders compact indented cards
            for any messages with `parent_message_id === this.message_id`.
            Multi-stage plans surface "Stage X of N"; incomplete-followups
            surface "Continued". Each card uses the same StreamingText
            renderer so citation markers and inline footnotes still work. */}
        {followOns.length > 0 && (
          <div className="ml-4 pl-3 border-l border-border/60 space-y-3">
            {followOns
              .slice()
              .sort((a, b) => {
                const ai = a.stage_index ?? Number.MAX_SAFE_INTEGER;
                const bi = b.stage_index ?? Number.MAX_SAFE_INTEGER;
                if (ai !== bi) return ai - bi;
                return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
              })
              .map((child) => (
                <div key={child.message_id} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
                    {child.stage_index != null ? (
                      <span>Stage {child.stage_index}</span>
                    ) : (
                      <span>Follow-on</span>
                    )}
                    {child.audience && (
                      <span className="text-muted-foreground/60">· {child.audience}</span>
                    )}
                  </div>
                  <div className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-foreground">
                    <StreamingText
                      content={child.content}
                      isStreaming={false}
                      inlineCitations={citationMap}
                      onCitationClick={onCitationClick}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Product audit (2026-06-07) — the per-message memory panel was
            removed. Memory belongs woven into the response + inline [FIRM:…]
            citations (a colleague references prior work in a sentence, not a
            layer-accounting receipt). The honest manifest is still persisted
            on the message for an on-demand "why did it say that?" affordance;
            it is no longer a standing panel. */}

        <Footer
          msg={msg}
          agentName={msg.metadata?.agent_name || agentInfo?.agent_name}
          flags={parsedFlags}
          isLiveTurn={isCurrentStreamingMsg && isStreaming}
        />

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
  if (prevProps.followOns !== nextProps.followOns) return false;
  if (prevProps.isCurrentStreamingMsg !== nextProps.isCurrentStreamingMsg) return false;
  if (nextProps.isCurrentStreamingMsg) {
    // Re-render the streaming message when any streaming data changes
    if (prevProps.segments !== nextProps.segments) return false;
    if (prevProps.reasoningState !== nextProps.reasoningState) return false;
    if (prevProps.toolCalls !== nextProps.toolCalls) return false;
    if (prevProps.artifacts !== nextProps.artifacts) return false;
    if (prevProps.isStreaming !== nextProps.isStreaming) return false;
    if (prevProps.safetyWarnings !== nextProps.safetyWarnings) return false;
    if (prevProps.orchestration !== nextProps.orchestration) return false;
    if (prevProps.tokenBudgetWarning !== nextProps.tokenBudgetWarning) return false;
    if (prevProps.providerSwitch !== nextProps.providerSwitch) return false;
    if (prevProps.streamingPlanMode !== nextProps.streamingPlanMode) return false;
    if (prevProps.streamingPlanPhase !== nextProps.streamingPlanPhase) return false;
    // v4 May 2026 — enriched citations land mid-stream and each one flips a
    // `[^N]` from grayed placeholder to active marker. Reference change is
    // the right trigger: the streamHandler upserts immutably, so a new
    // citation OR a re-upsert always produces a new array reference.
    if (prevProps.liveEnrichedCitations !== nextProps.liveEnrichedCitations) return false;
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
  const chatStreamingOrchestration = useChatStore((s) => s.streaming.orchestration);
  const chatStreamingTokenBudgetWarning = useChatStore((s) => s.streaming.tokenBudgetWarning);
  const chatStreamingProviderSwitch = useChatStore((s) => s.streaming.providerSwitch);
  const chatStreamingPlanMode = useChatStore((s) => s.streaming.planMode);
  const chatStreamingPlanPhase = useChatStore((s) => s.streaming.planPhase);
  // v4 May 2026 — enriched per-marker citations. Upserted mid-stream from
  // `citation_delta` events; reconciled from `message_delta.citations`. The
  // map projection is keyed by the rendered footnote-ref (`[^N]` / `[^WN]`
  // / `[^FN]`) so the existing markdown citation renderer flips each `[^N]`
  // from grayed placeholder to active marker as soon as its delta arrives.
  const chatStreamingEnrichedCitations = useChatStore((s) => s.streaming.enrichedCitations);
  const chatPendingApproval = useChatStore((s) => s.streaming.pendingApproval);
  const resumeFromApproval = useChatStore((s) => s.resumeFromApproval);
  // 2026-05-11 — structured-decision picker. Same shape as the
  // approval gate: when the BE emits a `choice` SSE event the
  // stream ends cleanly + we render buttons inline beneath the
  // paused assistant message. Clicking submits the next turn
  // with structured (choice_id, option_id) metadata.
  const chatPendingChoice = useChatStore((s) => s.streaming.pendingChoice);
  const submitChoice = useChatStore((s) => s.submitChoice);
  const chatRateLimitRetryAfter = useChatStore((s) => s.rateLimitRetryAfter);
  // 2026-05-11 — surface stream-stall state. The onStall handler in
  // chatStore.streamHandlers sets isStalled=true when the SSE stream
  // sends no events within its timeout; previously this state was
  // captured on `state.streaming.system.isStalled` but never
  // rendered, so users saw a frozen message with no recovery
  // affordance. Renders a banner with a refresh hint during a
  // stalled live turn.
  const isStalled = useChatStore((s) => s.streaming.system?.isStalled ?? false);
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
  
  // ===========================================================================
  // AUTO-SCROLL — sticky-bottom + new-content pill
  //
  // The disengage signal is the user's INPUT GESTURE (wheel-up / touch-drag),
  // never the scroll position. A programmatic tail-pin emits scroll events of
  // its own, and the metered streaming batcher grows scrollHeight between the
  // pin and the (async) scroll event — so any position-based "is the user near
  // the bottom?" test misfires and silently kills autoscroll mid-stream. That
  // was the "I have to scroll manually while it streams" bug. Gestures can't be
  // forged by a programmatic scroll, so they're an unambiguous intent signal.
  //
  // Behavior:
  //   - Engaged (default): every streaming update pins to the tail.
  //   - User scrolls up (wheel/touch): disengage; render a "Jump to latest"
  //     pill instead of yanking them back.
  //   - Any scroll landing back near the bottom: re-engage, clear the pill.
  //   - Sending a new message always re-engages and snaps to bottom.
  // ===========================================================================
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [hasUnseenContent, setHasUnseenContent] = useState(false);

  // Within this band of the bottom we consider the user "caught up" and
  // re-engage. It only needs to absorb sub-pixel rounding and the gradient
  // overlay nudge — it is NOT load-bearing for disengage detection anymore,
  // so it can be tight.
  const REENGAGE_THRESHOLD_PX = 120;

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const distanceFromBottom = () =>
      container.scrollHeight - container.scrollTop - container.clientHeight;

    // Upward wheel / trackpad gesture = the user wants to read back. A
    // programmatic scrollTop assignment never produces a wheel event, so this
    // is unambiguous.
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) stickToBottomRef.current = false;
    };
    let lastTouchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastTouchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      // Finger dragging downward scrolls the content up → reading back.
      if (y - lastTouchY > 4) stickToBottomRef.current = false;
      lastTouchY = y;
    };

    // Re-engage whenever a scroll (user momentum, jump, or our own pin) lands
    // back at the bottom, and dismiss the unseen-content pill.
    const onScroll = () => {
      if (distanceFromBottom() <= REENGAGE_THRESHOLD_PX) {
        stickToBottomRef.current = true;
        setHasUnseenContent(false);
      }
    };

    container.addEventListener('wheel', onWheel, { passive: true });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Pin to the streaming tail in a LAYOUT effect: it runs after the DOM has
  // grown but before paint, so the new content and the scroll snap land in the
  // same frame (no visible lag), and crucially before the browser computes the
  // scroll event for this mutation — so onScroll always observes the pinned
  // position rather than a stale one.
  useLayoutEffect(() => {
    if (!stickToBottomRef.current) {
      setHasUnseenContent(true);
      return;
    }
    const container = scrollContainerRef.current;
    if (!container) return;
    // Direct assignment, no smooth behavior: rapid token bursts would queue
    // dozens of competing 300ms animations that visibly lag the tail.
    container.scrollTop = container.scrollHeight;
  }, [
    messages.length,
    chatStreamedContent,
    // The new chat shape renders prose from streaming segments; including
    // it as a dep guards against tool / consultation segment additions
    // that mutate the segment list without growing streamedContent.
    chatStreamingSegments,
    chatStreamingToolCalls,
    chatStreamingReasoning,
    chatStreamingArtifacts,
  ]);

  // Always snap to bottom when user sends a new message — they expect to see
  // their own message at the bottom and the assistant's reply streaming in.
  const prevMessageCountRef = useRef(messages.length);
  useLayoutEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      stickToBottomRef.current = true;
      setHasUnseenContent(false);
      const container = scrollContainerRef.current;
      if (container) container.scrollTop = container.scrollHeight;
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length]);

  // Pill click handler — smooth scroll to bottom and re-engage sticky mode.
  // Uses 'smooth' here because the user explicitly asked to jump; the
  // animation gives spatial context that they're catching up. onScroll
  // re-engages and clears the pill once the momentum lands at the bottom.
  const jumpToLatest = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    stickToBottomRef.current = true;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, []);
  
  // Handle when user sends a message with context (vault folders, etc.)
  const showThinkingPref = useUIStore((s) => s.showThinking);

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
      // Forward the user's per-user "show reasoning" preference (May 2026).
      // Only set when the user has opted out so the backend default (true)
      // continues to apply otherwise.
      ...(showThinkingPref === false && { show_thinking: false }),
    });
  }, [sendMessageAction, selectedAgent?.agent_id, currentWorkspace?.workspace_id, showThinkingPref]);

  // Simple message handler — delegates to handleAIMessageWithContext so model/context is never dropped
  const handleAIMessage = useCallback(async (message: string) => {
    await handleAIMessageWithContext({ message });
  }, [handleAIMessageWithContext]);

  // Handle citation click — open the side panel with full source detail.
  // CitationReference is the wire shape from `message_delta.citations`;
  // we forward every field so the panel can render type-aware content
  // (web / vault / firm / consultation / fact / domain-native). The
  // `marker` field flows through so the panel can paint an anchor
  // highlight on the matching footnote in the chat.
  const openCitationPanel = useUIStore((state) => state.openCitationPanel);
  const handleCitationClick = useCallback((citation: CitationReference) => {
    const cit = citation as CitationReference & {
      // Optional fields from extended source types — present on the wire
      // payload but not on the base CitationReference type.
      artifact_id?: string;
      matter_or_topic?: string;
      from_agent?: string;
      to_agent?: string;
      to_agent_name?: string;
      sub_question?: string;
      answer?: string;
      duration_ms?: number;
      url?: string;
      query?: string;
    };
    openCitationPanel({
      marker: cit.marker,
      source_id: cit.source_id,
      source_type:
        cit.source_type === 'document' ||
        cit.source_type === 'web' ||
        cit.source_type === 'database' ||
        cit.source_type === 'knowledge_base' ||
        cit.source_type === 'runtime_financial' ||
        cit.source_type === 'runtime_legal' ||
        cit.source_type === 'runtime_realestate'
          ? cit.source_type
          : 'document',
      title: cit.title,
      text: cit.location?.text_excerpt || '',
      source_title: cit.title,
      page: cit.location?.page,
      url: cit.url ?? cit.deep_link_uri,
      domain: cit.domain,
      published_at: cit.published_at,
      trust_tier: cit.trust_tier,
      trust_label: cit.trust_label,
      artifact_id: cit.artifact_id,
      matter_or_topic: cit.matter_or_topic,
      from_agent: cit.from_agent,
      to_agent: cit.to_agent,
      to_agent_name: cit.to_agent_name,
      sub_question: cit.sub_question,
      answer: cit.answer,
      duration_ms: cit.duration_ms,
      deep_link_uri: cit.deep_link_uri,
      connector: cit.connector,
      query: cit.query,
      // Enriched citation fields (v4 May 2026) — passed straight through
      // so the panel reads first-class data instead of decoding it from
      // legacy fields.
      kind: cit.kind,
      filename: cit.filename,
      section_path: cit.section_path,
      preview: cit.preview,
      source_file_id: cit.source_file_id,
      chunk_id: cit.chunk_id,
      kind_subtype: cit.kind_subtype,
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

  // ===========================================================================
  // PHASE H — engagement inspector (right rail).
  //
  // Per the 2026-05 reframe: the matter primitive is felt INSIDE the
  // conversation, not as a top-level page. The inspector toggle appears
  // when the active conversation is matter-anchored (matterContext set).
  // ===========================================================================
  const matterContext = useChatStore((s) => s.matterContext);
  const matters = useMattersStore((s) => s.matters);
  const fetchMatters = useMattersStore((s) => s.fetchMatters);
  const resolveMatterIdByEntity = useMattersStore((s) => s.resolveMatterIdByEntity);
  const setMatterContext = useChatStore((s) => s.setMatterContext);
  const [showInspector, setShowInspector] = useState(false);

  // Resolve the matter UUID. If matterContext already carries it (set by an
  // explicit "anchor this conversation to engagement X" action), use it
  // directly. Otherwise, fall back to looking up the matters list by
  // entity_type + entity_id; if the list isn't loaded yet, fetch it once.
  // We track `matters.length` as a dep so the memo re-runs when the list
  // hydrates — `resolveMatterIdByEntity` reads from store state internally,
  // so the eslint hooks plugin can't see the dependency chain on its own.
  const mattersCount = matters.length;
  const resolvedMatterId = useMemo(() => {
    if (!matterContext) return null;
    if (matterContext.matter_id) return matterContext.matter_id;
    return resolveMatterIdByEntity(matterContext.entity_type, matterContext.entity_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matterContext, resolveMatterIdByEntity, mattersCount]);

  // Phase H.6 — partition messages into top-level + follow-ons ONCE per
  // `messages` change rather than on every render. Stable identities here stop
  // MessageItem's memo from re-rendering every parent on each streaming frame.
  const { topLevel, followOnsByParent } = useMemo(() => {
    const top = messages.filter((m) => !m.parent_message_id);
    const byParent = new Map<string, Message[]>();
    for (const m of messages) {
      if (m.parent_message_id) {
        const cur = byParent.get(m.parent_message_id) ?? [];
        cur.push(m);
        byParent.set(m.parent_message_id, cur);
      }
    }
    return { topLevel: top, followOnsByParent: byParent };
  }, [messages]);

  // P5.1 — windowed scrollback for long, IDLE threads. We virtualize ONLY when
  // not streaming and the thread is long; during streaming (and for normal
  // threads) the proven direct-scroll path renders, so the per-frame
  // sticky-bottom pin stays buttery (the streaming tail's continuous growth
  // fights react-virtual's async height measurement). Hooks stay unconditional;
  // only the render branch + the enter-windowed pin are gated.
  const VIRTUALIZE_THRESHOLD = 80;
  const shouldVirtualize = !isStreaming && topLevel.length > VIRTUALIZE_THRESHOLD;
  const rowVirtualizer = useVirtualizer({
    count: topLevel.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 320,
    overscan: 8,
    getItemKey: (i) => topLevel[i]?.message_id || i,
  });

  // Entering windowed mode (a long thread loads, or streaming ends on a long
  // thread) — pin to the true tail if the user was stuck to the bottom. Use the
  // virtualizer's own scrollToIndex, not raw scrollTop=scrollHeight: right after
  // the streaming→windowed swap the trailing rows are still estimated, so a raw
  // pin lands mid-list and the virtualizer renders the wrong window (a visible
  // jump away from the just-streamed reply). scrollToIndex makes the virtualizer
  // recompute the window for the tail. A double rAF re-pins once the real heights
  // settle (dynamic measurement shifts the offset after the first scroll).
  useLayoutEffect(() => {
    if (!shouldVirtualize || !stickToBottomRef.current || topLevel.length === 0) return;
    // Re-pin across several frames: the trailing rows are estimated right after
    // the swap, so the first scrollToIndex lands short; each subsequent frame the
    // virtualizer has measured more rows and the pin converges to the true tail.
    let raf = 0;
    let n = 0;
    const pin = () => {
      rowVirtualizer.scrollToIndex(topLevel.length - 1, { align: 'end' });
      if (++n < 5) raf = requestAnimationFrame(pin);
    };
    pin();
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldVirtualize]);

  // Single row renderer shared by the direct and windowed paths so the
  // MessageItem prop wiring lives in exactly one place.
  const renderRow = (msg: Message, idx: number) => {
    const nextMsg = topLevel[idx + 1];
    const isStreamingThis = isStreaming && msg.status === 'streaming';
    const hasRoleChange = nextMsg && nextMsg.role !== msg.role;
    const showSeparator = hasRoleChange && !isStreamingThis;
    const followOns = followOnsByParent.get(msg.message_id) ?? EMPTY_FOLLOW_ONS;
    return (
      <MessageItem
        key={msg.message_id || idx}
        msg={msg}
        followOns={followOns}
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
        safetyWarnings={isStreamingThis ? chatStreamingSafetyWarnings : []}
        orchestration={isStreamingThis ? chatStreamingOrchestration : null}
        tokenBudgetWarning={isStreamingThis ? chatStreamingTokenBudgetWarning : null}
        providerSwitch={isStreamingThis ? chatStreamingProviderSwitch : null}
        streamingPlanMode={isStreamingThis ? chatStreamingPlanMode : false}
        streamingPlanPhase={isStreamingThis ? chatStreamingPlanPhase : 'off'}
        liveEnrichedCitations={isStreamingThis ? chatStreamingEnrichedCitations : null}
        showSeparator={showSeparator}
        isLastMessage={idx === topLevel.length - 1}
      />
    );
  };

  useEffect(() => {
    if (matterContext && !matterContext.matter_id && matters.length === 0) {
      void fetchMatters();
    }
  }, [matterContext, matters.length, fetchMatters]);

  // Promote the resolved matter_id back into matterContext so subsequent
  // inspector mounts skip the lookup.
  useEffect(() => {
    if (matterContext && !matterContext.matter_id && resolvedMatterId) {
      setMatterContext({ ...matterContext, matter_id: resolvedMatterId });
    }
  }, [matterContext, resolvedMatterId, setMatterContext]);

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

          {/* Phase H — engagement inspector toggle. Only renders when this
              conversation is matter-anchored. Small icon at the top-right
              so it's discoverable without dominating the chat surface. */}
          {matterContext && (
            <button
              onClick={() => setShowInspector((v) => !v)}
              className={cn(
                'absolute top-3 right-4 z-20 inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-normal tracking-[-0.07em] rounded transition-colors',
                showInspector
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
              aria-label="Toggle engagement inspector"
              aria-pressed={showInspector}
            >
              <PanelRight className="w-3 h-3" />
              Engagement
            </button>
          )}

          {/* Messages Area (scrollable) - extends behind gradients */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 overscroll-none">
            <div className="flex justify-center gap-6">
              {/* Main chat content */}
              {/* 2026-05-12 — responsive gutters. Desktop keeps the
                  generous pl-10 for the message-rail; mobile collapses
                  to a 12px gutter so the chat reads at full width
                  on narrow viewports. */}
              <div className="w-full max-w-[48rem] px-3 md:pl-10 md:pr-4 pt-12 pb-52 space-y-8">
              {/* Phase H.6 — partition messages into top-level + follow-ons.
                  Follow-ons (messages with parent_message_id) render
                  indented under their parent, not as separate turns. */}
              {/* Long IDLE threads window the scrollback to cap DOM nodes; the
                  streaming/normal case renders every row directly so the
                  sticky-bottom pin is never fighting async measurement (P5.1). */}
              {shouldVirtualize ? (
                <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
                  {rowVirtualizer.getVirtualItems().map((vi) => (
                    <div
                      key={vi.key}
                      data-index={vi.index}
                      ref={rowVirtualizer.measureElement}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${vi.start}px)`,
                        paddingBottom: '2rem',
                      }}
                    >
                      {renderRow(topLevel[vi.index], vi.index)}
                    </div>
                  ))}
                </div>
              ) : (
                topLevel.map((msg: Message, idx: number) => renderRow(msg, idx))
              )}
              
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

              {/* 2026-05-11 — ChoicePicker now TRANSFORMS the chat
                  input itself rather than rendering as a floating
                  card above the input. See the input-area block at
                  the bottom of this component. */}

              {/* Rate limit banner for chat */}
              {chatRateLimitRetryAfter && (
                <div className="px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-200 text-xs font-normal tracking-[-0.07em] flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Too many requests. Please wait before sending another message.
                </div>
              )}

              {/* 2026-05-11 — stream-stall banner. The SSE handler sets
                  isStalled=true when no events arrive within its
                  timeout. Previously the state was captured but never
                  rendered; the user saw a frozen message with no
                  recovery affordance. Renders during a streaming turn
                  only; on stream completion (success or error) it
                  clears via setStreaming. */}
              {isStalled && isStreaming && (
                <div className="px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-200 text-xs font-normal tracking-[-0.07em] flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="flex-1">
                    The response paused longer than expected. The
                    connection may have dropped — try refreshing.
                  </span>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="text-amber-900 dark:text-amber-100 underline underline-offset-2 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                  >
                    Refresh
                  </button>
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
            </div>
          </div>
          
          {/* "Jump to latest" pill — appears when streamed content lands while
              the user is scrolled away from the bottom. Click to re-engage
              sticky-bottom mode. Pointer-events-auto only on the pill itself
              so the rest of the bottom area still passes clicks through. */}
          {hasUnseenContent && (
            <div className="absolute left-0 right-0 z-20 flex justify-center pointer-events-none" style={{ bottom: '152px' }}>
              <button
                onClick={jumpToLatest}
                className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background shadow-md hover:opacity-90 transition-opacity rounded-full animate-fade-in-up"
                aria-label="Jump to latest message"
              >
                <ArrowDown className="w-3 h-3" />
                Jump to latest
              </button>
            </div>
          )}

          {/* Chat Input - fixed at bottom with peek-through effect */}
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="pointer-events-auto">
              {/* Gradient overlay — extends above the input for a soft fade */}
              <div className="absolute inset-0 -top-8 bg-gradient-to-t from-background via-background/60 to-transparent" />
              {/* Composer area — responsive padding for mobile. */}
              <div className="relative max-w-[48rem] mx-auto px-3 md:pl-10 md:pr-4 pt-6 pb-6">
                {(() => {
                  // 2026-05-11 — structured-decision picker takes
                  // priority over the standard composer. When the BE
                  // emits a `choice` SSE event the input area
                  // TRANSFORMS into the button picker — the user
                  // doesn't have to type, just clicks. Same surface,
                  // same affordance, no split attention.
                  if (chatPendingChoice && !isStreaming) {
                    return (
                      <ChoicePicker
                        choice={chatPendingChoice}
                        disabled={isStreaming}
                        onSelect={async (optionId, freeformText) => {
                          await submitChoice(optionId, freeformText);
                        }}
                      />
                    );
                  }
                  // When the last assistant turn halted at a `## CHECKPOINT`
                  // and is awaiting confirmation, swap the standard composer
                  // for the checkpoint variant so the user can Continue or
                  // type a redirect right where the input lives.
                  const lastMsg = messages[messages.length - 1];
                  const inCheckpoint =
                    !isStreaming &&
                    lastMsg?.role === 'assistant' &&
                    lastMsg.metadata?.awaiting_checkpoint_confirmation === true;
                  if (inCheckpoint && lastMsg) {
                    return (
                      <CheckpointComposer
                        assistantContent={lastMsg.content || ''}
                      />
                    );
                  }
                  return null;
                })() ?? (activePlanSteps.length > 0 ? (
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
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <div className="w-full max-w-[48rem] px-3 md:pl-10 md:pr-4">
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

            {/* Phase 3 P4 (2026-06-10) — the deal-room golden path. Upload →
                indexing chips → one-click cited memo. Unmounts the moment the
                memo turn starts the conversation. */}
            <DealRoomGoldenPath className="mt-6" />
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

      {/* Phase H — engagement inspector. Right-rail panel attached to the
          active conversation. Resolved matter UUID drives the data. */}
      {showInspector && resolvedMatterId && (
        <ConversationInspector
          matterId={resolvedMatterId}
          onClose={() => setShowInspector(false)}
        />
      )}
    </div>
  );
};
