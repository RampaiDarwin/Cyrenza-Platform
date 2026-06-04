import { useState, useCallback, useMemo, useEffect } from 'react';
import { Loader2, AlertCircle, X, FileText, Folder, ChevronDown, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/overlay/dotted-dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/forms/select';
import { VaultPickerPanel } from '@/components/workspace/VaultPickerPanel';
import { useWorkflowsStore, useChatStore, useUIStore, useWorkspacesStore } from '@/stores';
import { notify } from '@/lib/notify';
import { ApiError, ValidationError, isApiError } from '@/lib/api/errors';
import type {
  Workflow,
  CatalogRequiredInput,
  RunInputValidationDetail,
} from '@/lib/api/workflows';

interface RunWorkflowSheetProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: Workflow;
}

// =============================================================================
// PLAN-MODE-NATIVE INPUT COLLECTION
// =============================================================================
//
// The backend (Phase G) hard-requires only `vault_file` and `vault_folder`
// inputs. Text and `context_value` inputs are advisory pre-fills — Plan Mode's
// clarification phase collects them in chat. Per the FE brief, this modal
// collapses to:
//   - Required vault attachments above the fold (gate the Start button)
//   - Optional vault attachments above the fold (don't gate)
//   - Text + context_value inputs inside a collapsed "Optional context"
//     expander (always advisory, regardless of YAML required flag)
//
// On Start, we POST the run, close the modal, and the user lands in the
// resulting conversation where the agent asks for whatever else it needs.
// =============================================================================

const ROLE_PRIORITY: Record<string, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  member: 2,
  viewer: 1,
};
const canEdit = (role?: string | null): boolean =>
  !!role && (ROLE_PRIORITY[role] ?? 0) >= ROLE_PRIORITY.editor;

type InputValue =
  | { kind: 'vault_file'; id: string; name: string }
  | { kind: 'vault_folder'; id: string; name: string }
  | { kind: 'text'; value: string }
  | { kind: 'context_value'; value: string };

type InputValueMap = Record<string, InputValue>;

function emptyValueFor(input: CatalogRequiredInput): InputValue | null {
  switch (input.type) {
    case 'vault_file':
    case 'vault_folder':
      return null;
    case 'text':
      return { kind: 'text', value: '' };
    case 'context_value':
      return { kind: 'context_value', value: '' };
  }
}

function humanizeRunError(err: unknown): string {
  if (isApiError(err)) {
    const apiErr = err as ApiError;
    if (apiErr.status === 422) {
      const ve = err as ValidationError;
      const env = ve.rawDetail as RunInputValidationDetail | undefined;
      const parts: string[] = [];
      if (env?.missing?.length) parts.push(`Missing: ${env.missing.join(', ')}`);
      if (env?.type_errors?.length) {
        parts.push(`Wrong type: ${env.type_errors.map((t) => `${t.id} (${t.expected})`).join(', ')}`);
      }
      if (env?.unknown_keys?.length) parts.push(`Unknown: ${env.unknown_keys.join(', ')}`);
      if (parts.length > 0) return parts.join(' · ');
      return apiErr.message || 'Validation failed.';
    }
    if (apiErr.status === 424) return "This procedure's agent is no longer available. Try again later.";
    if (apiErr.status === 403) return 'You need editor access to that workspace to run this procedure.';
    if (apiErr.status === 409) return 'This workflow is archived. Restore it to run.';
    if (apiErr.status === 404) return 'Workflow not found.';
  }
  return (err as Error).message || 'Failed to run workflow.';
}

function buildInputsPayload(
  required: CatalogRequiredInput[],
  values: InputValueMap,
): { inputs: Record<string, unknown>; jsonErrors: Record<string, string> } {
  const inputs: Record<string, unknown> = {};
  const jsonErrors: Record<string, string> = {};
  for (const input of required) {
    const v = values[input.id];
    if (!v) continue;
    switch (v.kind) {
      case 'vault_file':
      case 'vault_folder':
        inputs[input.id] = v.id;
        break;
      case 'text':
        if (v.value.trim()) inputs[input.id] = v.value;
        break;
      case 'context_value':
        if (!v.value.trim()) break;
        try {
          inputs[input.id] = JSON.parse(v.value);
        } catch {
          jsonErrors[input.id] = 'Invalid JSON';
        }
        break;
    }
  }
  return { inputs, jsonErrors };
}

/** Plain-English duration like "≈5m" / "≈30s". Returns null when unknown. */
function formatDuration(seconds: number | null | undefined): string | null {
  if (seconds == null || seconds <= 0) return null;
  if (seconds < 60) return `≈${Math.round(seconds)}s`;
  const minutes = Math.round(seconds / 60);
  return `≈${minutes}m`;
}

/** Plan Mode is active for catalog procedures and any workflow with declared
 *  execution_phases. The backend honours `plan_mode: true` on these by
 *  default, so we surface the badge to set user expectations. */
function isPlanModeWorkflow(workflow: Workflow): boolean {
  if (workflow.source === 'platform') return true;
  const phases = workflow.current_revision?.spec.execution_phases;
  return Array.isArray(phases) && phases.length > 0;
}

export function RunWorkflowSheet({ isOpen, onClose, workflow }: RunWorkflowSheetProps) {
  const spec = workflow.current_revision?.spec;
  const isPlatform = workflow.source === 'platform';
  const requiredInputs = useMemo(
    () => spec?.catalog?.required_inputs ?? [],
    [spec?.catalog?.required_inputs],
  );

  // Split inputs by primitive: vault attachments are visible up-front and may
  // gate Start; text / context_value inputs are advisory and live inside the
  // optional expander regardless of their YAML `required` flag.
  const vaultInputs = useMemo(
    () => requiredInputs.filter((i) => i.type === 'vault_file' || i.type === 'vault_folder'),
    [requiredInputs],
  );
  const contextInputs = useMemo(
    () => requiredInputs.filter((i) => i.type === 'text' || i.type === 'context_value'),
    [requiredInputs],
  );
  const hardRequiredVaultIds = useMemo(
    () => vaultInputs.filter((i) => i.required).map((i) => i.id),
    [vaultInputs],
  );

  // Catalog-mode state
  const [destinationWorkspaceId, setDestinationWorkspaceId] = useState('');
  const [inputValues, setInputValues] = useState<InputValueMap>({});
  const [inputErrors, setInputErrors] = useState<Record<string, string>>({});
  const [contextExpanded, setContextExpanded] = useState(false);

  // User-mode state
  const [messageOverride, setMessageOverride] = useState(spec?.intent ?? '');
  const [selectedFiles, setSelectedFiles] = useState<Array<{ id: string; name: string }>>([]);
  const [extraFilesPickerOpen, setExtraFilesPickerOpen] = useState(false);
  const [userPromptExpanded, setUserPromptExpanded] = useState(false);

  // Generic error / loading
  const [error, setError] = useState<string | null>(null);

  const runWorkflow = useWorkflowsStore((s) => s.runWorkflow);
  const isRunning = useWorkflowsStore((s) => s.isRunning);

  const sendMessage = useChatStore((s) => s.sendMessage);
  const fetchMessages = useChatStore((s) => s.fetchMessages);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);

  const workspacesMap = useWorkspacesStore((s) => s.workspaces);
  const fetchWorkspaces = useWorkspacesStore((s) => s.fetchWorkspaces);
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);

  // ===== Effects =====

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setInputErrors({});
    setContextExpanded(false);
    setUserPromptExpanded(false);
    if (isPlatform) {
      const next: InputValueMap = {};
      for (const input of requiredInputs) {
        const empty = emptyValueFor(input);
        if (empty) next[input.id] = empty;
      }
      setInputValues(next);
    } else {
      setMessageOverride(spec?.intent ?? '');
      setSelectedFiles([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, workflow.workflow_id]);

  useEffect(() => {
    if (isOpen && isPlatform && workspacesMap.size === 0) {
      fetchWorkspaces().catch(() => {/* silent */});
    }
  }, [isOpen, isPlatform, workspacesMap.size, fetchWorkspaces]);

  const eligibleWorkspaces = useMemo(
    () =>
      Array.from(workspacesMap.values())
        .filter((ws) => canEdit(ws.user_role))
        .filter((ws) => !ws.is_archived),
    [workspacesMap],
  );

  useEffect(() => {
    if (!isOpen || !isPlatform) return;
    if (destinationWorkspaceId) return;
    const current = currentWorkspaceId
      ? eligibleWorkspaces.find((w) => w.workspace_id === currentWorkspaceId)
      : null;
    const next = current ?? eligibleWorkspaces[0];
    if (next) setDestinationWorkspaceId(next.workspace_id);
  }, [isOpen, isPlatform, destinationWorkspaceId, currentWorkspaceId, eligibleWorkspaces]);

  // ===== Run handlers =====

  // Phase G (2026-05-09) workflow run flow.
  //
  // Backend now returns 202 immediately from POST /v1/workflows/{id}/run with
  // {run_id, conversation_id, stream_id, status: "queued"}. The pipeline
  // executes in a background task and emits SSE frames over Redis using the
  // same chat protocol. We:
  //   1. POST → 202
  //   2. Navigate to Sessions for `conversation_id` so the user lands in
  //      the session view as the run begins (no temp-conversation hack)
  //   3. Attach to the chat SSE infra via `_attachStreamId` — same hook,
  //      same handlers, same plan-mode / tool-card / citation rendering
  //   4. The agent's response streams live; reload survives via the
  //      existing chat resume infrastructure
  // No FE polling needed — `message_stop` lands when the run completes
  // and finalizeStream persists the canonical message.
  const dispatchRun = useCallback(
    async (req: Parameters<typeof runWorkflow>[1]) => {
      onClose();
      try {
        const run = await runWorkflow(workflow.workflow_id, req);

        if (!run.conversation_id) {
          notify.error(`${workflow.name} failed`, {
            description: run.error || 'Backend did not return a conversation id.',
          });
          return;
        }

        // Land in Sessions and set the conversation directly. We deliberately
        // skip selectConversation here because it kicks off fetchMessages
        // asynchronously and doesn't await; that fire-and-forget fetch races
        // with sendMessage's assistant-placeholder write below — when the
        // empty-conversation fetch resolves AFTER the placeholder, it
        // overwrites messagesByConversation[convId] with an empty array,
        // wiping the placeholder and leaving the SSE stream with no message
        // to attach to (= "nothing visible in Sessions"). Instead:
        //   1. Set currentConversationId synchronously
        //   2. Await fetchMessages so the user-prompt row the backend wrote
        //      lands first
        //   3. Then call sendMessage with _attachStreamId to add the
        //      streaming assistant placeholder and connect to chat SSE.
        useChatStore.setState({ currentConversationId: run.conversation_id });
        setCurrentRoute('session');
        await fetchMessages(run.conversation_id);

        if (run.stream_id) {
          await sendMessage({
            content: '',
            conversation_id: run.conversation_id,
            _skipUserMessage: true,
            _attachStreamId: run.stream_id,
          });
        } else {
          // Legacy synchronous path — backend completed the run before
          // returning. Messages already persisted, fetch above covered them.
          notify.success(`${workflow.name} complete`);
        }
      } catch (err) {
        const message = humanizeRunError(err);
        notify.error(`${workflow.name} failed`, {
          description: message,
          duration: 8000,
        });
      }
    },
    [
      onClose,
      runWorkflow,
      fetchMessages,
      sendMessage,
      setCurrentRoute,
      workflow.name,
      workflow.workflow_id,
    ],
  );

  const handleStartCatalog = useCallback(() => {
    setError(null);
    setInputErrors({});

    if (!destinationWorkspaceId) {
      setError('Choose a workspace to run this procedure in.');
      return;
    }

    // Plan-mode-native validation: only vault attachments are hard-required.
    // Text / context_value inputs are advisory — even if YAML marks them
    // required, we let the backend's clarification phase collect them in chat.
    const missingRequired: Record<string, string> = {};
    for (const input of vaultInputs) {
      if (!input.required) continue;
      const v = inputValues[input.id];
      if (!v || (v.kind !== 'vault_file' && v.kind !== 'vault_folder') || !v.id) {
        missingRequired[input.id] = 'Required';
      }
    }

    const { inputs, jsonErrors } = buildInputsPayload(requiredInputs, inputValues);
    const allErrors = { ...missingRequired, ...jsonErrors };
    if (Object.keys(allErrors).length > 0) {
      setInputErrors(allErrors);
      // If any vault attachments are missing, the optional expander may need
      // opening so the user can see related JSON parse errors. Otherwise the
      // missing slot is already visible above the fold.
      if (Object.keys(jsonErrors).length > 0) setContextExpanded(true);
      setError(
        Object.keys(missingRequired).length > 0
          ? 'Attach the required document before starting.'
          : 'Fix the highlighted fields before starting.',
      );
      return;
    }

    void dispatchRun({
      workspace_id: destinationWorkspaceId,
      inputs,
    });
  }, [destinationWorkspaceId, vaultInputs, requiredInputs, inputValues, dispatchRun]);

  const handleStartUser = useCallback(() => {
    setError(null);
    void dispatchRun({
      message_override: messageOverride !== spec?.intent ? messageOverride : undefined,
      vault_file_ids: selectedFiles.length > 0 ? selectedFiles.map((f) => f.id) : undefined,
    });
  }, [dispatchRun, messageOverride, spec?.intent, selectedFiles]);

  // ===== Picker handlers =====

  const handleRemoveExtraFile = useCallback((fileId: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId));
  }, []);

  const handleClearInput = useCallback((inputId: string) => {
    setInputValues((prev) => {
      const next = { ...prev };
      delete next[inputId];
      const input = requiredInputs.find((i) => i.id === inputId);
      const empty = input ? emptyValueFor(input) : null;
      if (empty) next[inputId] = empty;
      return next;
    });
  }, [requiredInputs]);

  // ===== Render =====

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  const workspacesLoading =
    isPlatform && eligibleWorkspaces.length === 0 && workspacesMap.size === 0;

  const noEligibleWorkspaces = isPlatform && workspacesMap.size > 0 && eligibleWorkspaces.length === 0;

  // Are all required vault attachments present? Drives the Start button.
  const requiredVaultMissing = useMemo(() => {
    if (!isPlatform) return false;
    return hardRequiredVaultIds.some((id) => {
      const v = inputValues[id];
      return !v || (v.kind !== 'vault_file' && v.kind !== 'vault_folder') || !v.id;
    });
  }, [isPlatform, hardRequiredVaultIds, inputValues]);

  const planModeActive = isPlanModeWorkflow(workflow);
  const durationLabel = formatDuration(spec?.catalog?.estimated_duration_seconds ?? workflow.estimated_duration_seconds);

  // Subtitle pieces — joined with " · ".
  const subtitleParts: string[] = [];
  if (durationLabel) subtitleParts.push(durationLabel);
  if (planModeActive) subtitleParts.push('Plan Mode');
  const subtitle = subtitleParts.join(' · ');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[520px] bg-popover border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">
            {workflow.name}
          </DialogTitle>
          {subtitle && (
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              {subtitle}
            </p>
          )}
          <DialogDescription className="sr-only">
            Configure inputs and start this {isPlatform ? 'procedure' : 'workflow'}.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {isPlatform ? (
            <>
              {/* Workspace picker — only shown when there are multiple eligible
                  workspaces. Single-workspace users skip the choice entirely. */}
              {eligibleWorkspaces.length > 1 && (
                <div>
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">
                    Run in workspace
                  </p>
                  <Select
                    value={destinationWorkspaceId}
                    onValueChange={setDestinationWorkspaceId}
                    disabled={isRunning}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a workspace" />
                    </SelectTrigger>
                    <SelectContent>
                      {eligibleWorkspaces.map((ws) => (
                        <SelectItem key={ws.workspace_id} value={ws.workspace_id}>
                          {ws.name}
                          {ws.is_personal ? ' (personal)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {noEligibleWorkspaces && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground px-2 py-2 bg-muted/50 border border-border">
                  You don't have editor access to any workspace.
                </p>
              )}

              {/* Vault attachments — visible above the fold. Required slots are
                  rendered first, gating Start; optional slots follow. */}
              {vaultInputs.length === 0 ? (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground px-3 py-3 bg-muted/30 border border-border">
                  Click Start — the agent will ask for context in chat.
                </p>
              ) : (
                <div className="space-y-3">
                  {vaultInputs.map((input) => (
                    <CatalogInputControl
                      key={input.id}
                      input={input}
                      value={inputValues[input.id]}
                      error={inputErrors[input.id]}
                      disabled={isRunning}
                      onTextChange={() => {/* not used for vault inputs */}}
                      onContextValueChange={() => {/* not used for vault inputs */}}
                      onSelectVaultItem={(item) => {
                        const expected = input.type === 'vault_file' ? 'vault_document' : 'vault_folder';
                        if (item.type !== expected) return;
                        const kind = item.type === 'vault_document' ? 'vault_file' : 'vault_folder';
                        setInputValues((prev) => ({
                          ...prev,
                          [input.id]: { kind, id: item.id, name: item.name } as InputValue,
                        }));
                        setInputErrors((prev) => {
                          if (!prev[input.id]) return prev;
                          const next = { ...prev };
                          delete next[input.id];
                          return next;
                        });
                      }}
                      onClear={() => handleClearInput(input.id)}
                    />
                  ))}
                </div>
              )}

              {/* Optional context expander — text + context_value inputs.
                  Power users pre-fill to skip a clarification round-trip;
                  everyone else leaves blank and the agent asks in chat. */}
              {contextInputs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setContextExpanded((v) => !v)}
                  className="flex items-center gap-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  {contextExpanded ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                  Optional context (skip — agent asks)
                </button>
              )}
              {contextExpanded && contextInputs.length > 0 && (
                <div className="space-y-3 pl-2 border-l border-border/50">
                  {contextInputs.map((input) => (
                    <CatalogInputControl
                      key={input.id}
                      input={input}
                      value={inputValues[input.id]}
                      error={inputErrors[input.id]}
                      disabled={isRunning}
                      onTextChange={(value) =>
                        setInputValues((prev) => ({
                          ...prev,
                          [input.id]: { kind: 'text', value },
                        }))
                      }
                      onContextValueChange={(value) =>
                        setInputValues((prev) => ({
                          ...prev,
                          [input.id]: { kind: 'context_value', value },
                        }))
                      }
                      onSelectVaultItem={() => {/* not used for context inputs */}}
                      onClear={() => handleClearInput(input.id)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {/* User-mode (forked / saved) workflow — files above the fold,
                  prompt override hidden inside an Optional context expander
                  so the same minimal-input pattern applies. */}

              {/* Default vault files from spec (informational) */}
              {spec?.input_shape.vault_file_ids && spec.input_shape.vault_file_ids.length > 0 && (
                <div>
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">
                    Default files (from workflow)
                  </p>
                  <div className="space-y-1">
                    {spec.input_shape.vault_file_ids.map((id: string) => (
                      <div
                        key={id}
                        className="px-2 py-1 bg-muted/30 text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate"
                      >
                        {id}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reference documents note */}
              {spec?.reference_document_ids && spec.reference_document_ids.length > 0 && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  {spec.reference_document_ids.length} reference document
                  {spec.reference_document_ids.length !== 1 ? 's' : ''} will be included automatically.
                </p>
              )}

              {/* Files for this run */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">Files for this run</p>
                  <button
                    type="button"
                    onClick={() => setExtraFilesPickerOpen((v) => !v)}
                    disabled={isRunning}
                    className="px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                  >
                    {extraFilesPickerOpen ? 'Close picker' : '+ Attach files'}
                  </button>
                </div>

                {/* Inline picker — expands within the modal body, scrolls
                    inside the modal's own overflow-y-auto. */}
                {extraFilesPickerOpen && (
                  <div className="mb-2 border border-border rounded-md overflow-hidden bg-popover">
                    <VaultPickerPanel
                      mode="file"
                      onSelect={(item) => {
                        if (item.type !== 'vault_document') return;
                        if (selectedFiles.some((f) => f.id === item.id)) return;
                        setSelectedFiles((prev) => [...prev, { id: item.id, name: item.name }]);
                        setExtraFilesPickerOpen(false);
                      }}
                    />
                  </div>
                )}
                {selectedFiles.length > 0 ? (
                  <div className="space-y-1">
                    {selectedFiles.map((f) => (
                      <div key={f.id} className="flex items-center justify-between py-1.5 px-2 bg-muted/30">
                        <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">
                          {f.name}
                        </span>
                        <button
                          onClick={() => handleRemoveExtraFile(f.id)}
                          disabled={isRunning}
                          className="p-0.5 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/70">
                    No files attached. The workflow will run with reference documents only.
                  </p>
                )}
              </div>

              {/* Optional prompt override — hidden by default to keep the
                  modal minimal. Power users expand to tweak the intent. */}
              <button
                type="button"
                onClick={() => setUserPromptExpanded((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
              >
                {userPromptExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
                Optional context (skip — agent uses workflow defaults)
              </button>
              {userPromptExpanded && (
                <div className="pl-2 border-l border-border/50">
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">Prompt</p>
                  <textarea
                    value={messageOverride}
                    onChange={(e) => setMessageOverride(e.target.value)}
                    rows={4}
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
                    disabled={isRunning}
                  />
                </div>
              )}
            </>
          )}

          {/* Generic error */}
          {error && (
            <div className="flex items-start gap-2 px-3 py-2 border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800/50 text-red-800 dark:text-red-200 text-xs font-normal tracking-[-0.07em]">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={isPlatform ? handleStartCatalog : handleStartUser}
            disabled={
              workspacesLoading ||
              (isPlatform && (!destinationWorkspaceId || noEligibleWorkspaces || requiredVaultMissing))
            }
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {workspacesLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading…
              </>
            ) : (
              'Start'
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// PER-INPUT CONTROL
// =============================================================================

function CatalogInputControl({
  input,
  value,
  error,
  disabled,
  onTextChange,
  onContextValueChange,
  onSelectVaultItem,
  onClear,
}: {
  input: CatalogRequiredInput;
  value: InputValue | undefined;
  error: string | undefined;
  disabled: boolean;
  onTextChange: (value: string) => void;
  onContextValueChange: (value: string) => void;
  onSelectVaultItem: (item: { type: 'vault_document' | 'vault_folder'; id: string; name: string }) => void;
  onClear: () => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const labelRow = (
    <div className="flex items-center justify-between mb-1">
      <p className="text-xs font-normal tracking-[-0.07em] text-foreground">
        {input.label}
        {input.required && (input.type === 'vault_file' || input.type === 'vault_folder') && (
          <span className="text-muted-foreground ml-1">*</span>
        )}
      </p>
      {input.auto_detect && !value && (
        <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
          Auto-detected if absent
        </span>
      )}
    </div>
  );

  const description = input.description && (
    <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground mb-2">{input.description}</p>
  );

  const errorRow = error && (
    <p className="text-[10px] font-normal tracking-[-0.07em] text-red-600 dark:text-red-400 mt-1">{error}</p>
  );

  if (input.type === 'vault_file') {
    const v = value && value.kind === 'vault_file' ? value : null;
    return (
      <div>
        {labelRow}
        {description}
        {v ? (
          <div className="flex items-center justify-between py-1.5 px-2 bg-muted/30 border border-border">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">{v.name}</span>
            </div>
            <button
              onClick={onClear}
              disabled={disabled}
              className="p-0.5 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : pickerOpen ? (
          // Inline expansion — picker renders as a card directly under the
          // button, inside the modal's own scroll area. No portal, no
          // positioning math, no off-screen rendering. Modal scrolls past
          // the picker naturally if needed.
          <div className="border border-border rounded-md overflow-hidden bg-popover">
            <div className="flex items-center justify-between px-3 py-2 border-b border-border">
              <p className="text-xs font-normal tracking-[-0.07em] text-foreground">
                {input.accepts && input.accepts.length > 0
                  ? `Choose ${input.accepts.join(' / ').toUpperCase()} file from Vault`
                  : 'Choose file from Vault'}
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-0.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <VaultPickerPanel
              mode="file"
              onSelect={(item) => {
                if (item.type !== 'vault_document') return;
                onSelectVaultItem(item);
                setPickerOpen(false);
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            disabled={disabled}
            className="w-full px-3 py-2 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground border border-dashed border-border hover:border-muted-foreground/50 transition-colors disabled:opacity-50"
          >
            {input.accepts && input.accepts.length > 0
              ? `Choose ${input.accepts.join(' / ').toUpperCase()} file from Vault`
              : 'Choose file from Vault'}
          </button>
        )}
        {errorRow}
      </div>
    );
  }

  if (input.type === 'vault_folder') {
    const v = value && value.kind === 'vault_folder' ? value : null;
    return (
      <div>
        {labelRow}
        {description}
        {v ? (
          <div className="flex items-center justify-between py-1.5 px-2 bg-muted/30 border border-border">
            <div className="flex items-center gap-2 min-w-0">
              <Folder className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">{v.name}</span>
            </div>
            <button
              onClick={onClear}
              disabled={disabled}
              className="p-0.5 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : pickerOpen ? (
          <div className="border border-border rounded-md overflow-hidden bg-popover">
            <div className="flex items-center justify-between px-3 py-2 border-b border-border">
              <p className="text-xs font-normal tracking-[-0.07em] text-foreground">Choose folder from Vault</p>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-0.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <VaultPickerPanel
              mode="folder"
              onSelect={(item) => {
                if (item.type !== 'vault_folder') return;
                onSelectVaultItem(item);
                setPickerOpen(false);
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            disabled={disabled}
            className="w-full px-3 py-2 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground border border-dashed border-border hover:border-muted-foreground/50 transition-colors disabled:opacity-50"
          >
            Choose folder from Vault
          </button>
        )}
        {errorRow}
      </div>
    );
  }

  if (input.type === 'text') {
    const v = value && value.kind === 'text' ? value.value : '';
    return (
      <div>
        {labelRow}
        {description}
        <textarea
          value={v}
          onChange={(e) => onTextChange(e.target.value)}
          rows={3}
          disabled={disabled}
          className="w-full px-2 py-2 text-sm bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors font-normal tracking-[-0.07em] text-foreground placeholder:text-muted-foreground resize-y"
        />
        {errorRow}
      </div>
    );
  }

  // context_value
  const v = value && value.kind === 'context_value' ? value.value : '';
  return (
    <div>
      {labelRow}
      {description}
      <textarea
        value={v}
        onChange={(e) => onContextValueChange(e.target.value)}
        rows={3}
        placeholder='{ "key": "value" }'
        disabled={disabled}
        className="w-full px-2 py-2 text-xs font-mono bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground placeholder:text-muted-foreground resize-y"
      />
      <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground mt-1">
        Provide a JSON value (string, number, object, or array).
      </p>
      {errorRow}
    </div>
  );
}
