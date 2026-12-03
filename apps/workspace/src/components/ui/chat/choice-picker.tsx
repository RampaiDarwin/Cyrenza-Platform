/**
 * Choice Picker — 2026-05-11
 *
 * Renders a structured-decision affordance when the backend fires a
 * `choice` SSE event. Replaces the prose-decision anti-pattern:
 * previously the model wrote "should I draft this as seller-protective
 * or balanced?" and the user typed a free-text answer the model had to
 * interpret. Now the BE emits a `choice` event with options; the FE
 * renders buttons; the user clicks; a structured answer flows back.
 *
 * Stop letting the model own flow.
 *
 * Placement: this component REPLACES the chat input area when a choice
 * is pending — it does not float as a separate card. Chrome mirrors
 * the shared composer treatment:
 *   - `rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden`
 *   - 10px uppercase muted-foreground label ("Pick to continue")
 *   - border-t separator between sections
 *   - Buttons sit in the body; freeform escape hatch in the action row
 */

import React, { useEffect, useRef, useState } from 'react';
import { FileArrowUp as FileUp, CircleNotch as Loader2 } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { vaultApi } from '@/lib/api/vault';
import { creApi } from '@/lib/api/cre';
import { dealIntakeApi, type DealIntakeDetail } from '@/lib/api/dealIntake';
import { dealPath } from '@/lib/product-routes';
import { dealTypeLabel } from '@/lib/product-language';
import { navigateWorkspace } from '@/lib/workspace-navigation';

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
}

export interface PendingChoice {
  choice_id: string;
  prompt_text: string;
  options: ChoiceOption[];
  default_option_id?: string | null;
  allow_freeform?: boolean;
  timeout_seconds?: number | null;
  action_kind?: 'answer' | 'choice' | 'confirmation' | 'upload' | 'approval';
  reason?: 'missing_evidence' | 'material_choice' | 'accepted_risk' | 'reserved_authority' | 'clarification';
  required_document_kinds?: string[];
  accepted_extensions?: string[];
  multiple?: boolean;
  target?: Record<string, unknown>;
}

interface ChoicePickerProps {
  choice: PendingChoice;
  collectionId?: string | null;
  /** Explicit native/private storage; never infer the browser's last account. */
  workspaceId?: string;
  /**
   * Called with the user's pick (option id). Returns a promise while
   * the resume stream starts; the parent shows a busy state.
   */
  onSelect: (optionId: string, freeformText?: string) => Promise<void> | void;
  onDealCreated?: (dealId: string) => void;
  onDealCreationCancelled?: () => void;
  disabled?: boolean;
  className?: string;
}

export const ChoicePicker: React.FC<ChoicePickerProps> = ({
  choice,
  collectionId,
  workspaceId,
  onSelect,
  disabled = false,
  className,
  onDealCreated,
  onDealCreationCancelled,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showFreeform, setShowFreeform] = useState(false);
  const [freeformText, setFreeformText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dealCandidate, setDealCandidate] = useState<DealIntakeDetail | null>(null);
  const [dealConfirmationError, setDealConfirmationError] = useState<string | null>(null);
  const targetIntakeId = choice.target?.object_type === 'deal_intake'
    && choice.target.capability === 'confirm_deal_context'
    && typeof choice.target.object_id === 'string'
    ? choice.target.object_id
    : null;

  useEffect(() => {
    if (!targetIntakeId) {
      setDealCandidate(null);
      return;
    }
    let active = true;
    dealIntakeApi.get(targetIntakeId)
      .then((detail) => { if (active) setDealCandidate(detail); })
      .catch((error) => {
        if (active) setDealConfirmationError(
          error instanceof Error ? error.message : 'The Deal context could not be loaded.',
        );
      });
    return () => { active = false; };
  }, [targetIntakeId]);

  const submit = async (id: string, text?: string) => {
    if (disabled || busyId) return;
    setBusyId(id);
    setDealConfirmationError(null);
    try {
      if (targetIntakeId && id === 'confirm') {
        const result = await dealIntakeApi.confirm(targetIntakeId, {
          proposal_version: typeof choice.target?.proposal_version === 'number'
            ? choice.target.proposal_version
            : dealCandidate?.intake.proposal_version,
          conversation_id: dealCandidate?.intake.conversation_id ?? undefined,
          user_action_request_id: choice.choice_id,
        });
        onDealCreated?.(result.deal_id);
        if (!onDealCreated) navigateWorkspace(dealPath(result.deal_id));
        return;
      }
      if (targetIntakeId && id === 'cancel') {
        await dealIntakeApi.cancel(targetIntakeId, {
          proposal_version: typeof choice.target?.proposal_version === 'number'
            ? choice.target.proposal_version
            : dealCandidate?.intake.proposal_version,
          conversation_id: dealCandidate?.intake.conversation_id ?? undefined,
          user_action_request_id: choice.choice_id,
        });
        onDealCreationCancelled?.();
        return;
      }
      await onSelect(id, text);
    } catch (error) {
      setDealConfirmationError(
        error instanceof Error ? error.message : 'The Deal could not be brought into Cyrenza.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const anyBusy = busyId !== null || disabled;
  const isUpload = choice.action_kind === 'upload';
  const headerLabel = isUpload
    ? 'Evidence required'
    : choice.action_kind === 'approval'
      ? 'Authority required'
      : choice.action_kind === 'answer'
        ? 'Answer required'
        : 'Choose to continue';
  const acceptedExtensions = choice.accepted_extensions ?? [];
  const accept = acceptedExtensions
    .map((extension) => extension.startsWith('.') ? extension : `.${extension}`)
    .join(',');

  const uploadEvidence = async (files: FileList | null) => {
    if (!files?.length || anyBusy) return;
    setUploadError(null);
    const selected = Array.from(files);
    if (choice.multiple === false && selected.length > 1) {
      setUploadError('Attach one file for this request.');
      return;
    }
    const allowedExtensions = new Set(
      acceptedExtensions.map((extension) => extension.replace(/^\./, '').toLowerCase()),
    );
    const unsupportedFile = allowedExtensions.size > 0
      ? selected.find((file) => {
          const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
          return !allowedExtensions.has(extension);
        })
      : undefined;
    if (unsupportedFile) {
      setUploadError(`${unsupportedFile.name} is not an accepted file type.`);
      return;
    }
    setBusyId('evidence_attached');
    try {
      const uploaded = [] as Array<{ file_id: string; file_name: string }>;
      const targetDealId = choice.target?.object_type === 'deal'
        && typeof choice.target.object_id === 'string'
        ? choice.target.object_id
        : null;
      for (const file of selected) {
        const response = workspaceId
          ? await vaultApi.uploadChatAttachment(file, undefined, collectionId ?? undefined, workspaceId)
          : await vaultApi.uploadChatAttachment(file, undefined, collectionId ?? undefined);
        if (targetDealId) {
          await creApi.linkDocument(targetDealId, {
            vault_file_id: response.file_id,
          });
        }
        uploaded.push({ file_id: response.file_id, file_name: file.name });
      }
      await onSelect('evidence_attached', JSON.stringify({
        vault_file_ids: uploaded.map((item) => item.file_id),
        file_names: uploaded.map((item) => item.file_name),
      }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The evidence could not be attached.');
    } finally {
      setBusyId(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden',
        className,
      )}
      data-choice-id={choice.choice_id}
    >
      {/* Header — matches the composer context strip */}
      <div className="flex items-baseline gap-2 px-4 pt-3 pb-1">
        <span className="text-[10px] font-normal tracking-[-0.025em] uppercase text-muted-foreground flex-shrink-0">
          {headerLabel}
        </span>
        <span className="text-sm font-normal tracking-[-0.025em] text-foreground line-clamp-1">
          {choice.prompt_text}
        </span>
      </div>

      <div className="border-t border-border/40 mx-3" />

      {/* Options grid occupies the normal composer input area.
          Hover + keyboard focus use the workspace's canonical
          `bg-accent / text-accent-foreground` highlight idiom (matches
          dropdown menu items, vault rows, history list entries). The
          isDefault flag is a soft "recommended" hint via border tone —
          it does NOT pre-select; the user always commits the click. */}
      <div className="px-3 py-3">
        {dealCandidate && targetIntakeId && (
          <DealCandidateSummary detail={dealCandidate} />
        )}
        {isUpload && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              hidden
              aria-label="Attach requested evidence"
              multiple={choice.multiple ?? true}
              accept={accept || undefined}
              onChange={(event) => void uploadEvidence(event.target.files)}
            />
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => fileInputRef.current?.click()}
              className="ui-control-copy flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-3 text-foreground transition-colors hover:bg-accent disabled:opacity-50"
            >
              {busyId === 'evidence_attached' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
              {busyId === 'evidence_attached' ? 'Attaching evidence…' : 'Attach evidence'}
            </button>
            {(choice.required_document_kinds?.length ?? 0) > 0 && (
              <p className="text-xs text-muted-foreground">
                Required: {choice.required_document_kinds?.join(' · ')}
              </p>
            )}
            {acceptedExtensions.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Accepted files: {acceptedExtensions.join(', ')}
              </p>
            )}
            {uploadError && <p role="alert" className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}
        <div className="grid gap-2">
          {!isUpload && choice.options.map((opt) => {
            const isDefault = choice.default_option_id === opt.id;
            const isBusy = busyId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={anyBusy}
                onClick={() => submit(opt.id)}
                className={cn(
                  'ui-control-copy flex flex-col items-start gap-0.5 px-3 py-2 text-left rounded-md',
                  'border    text-foreground',
                  'transition-colors outline-none',
                  'hover:bg-accent hover:text-accent-foreground',
                  'focus-visible:bg-accent focus-visible:text-accent-foreground',
                  isDefault ? 'border-foreground/40 bg-foreground/5' : 'border-border',
                  anyBusy && !isBusy && 'opacity-50 cursor-not-allowed',
                )}
              >
                <span className="flex items-center gap-1.5 w-full">
                  {isBusy && (
                    <Loader2
                      className="w-3 h-3 animate-spin flex-shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="">{opt.label}</span>
                  {isDefault && (
                    <span className="ml-auto  uppercase  text-muted-foreground">
                      recommended
                    </span>
                  )}
                </span>
                {opt.description && (
                  <span className="   text-muted-foreground ">
                    {opt.description}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {dealConfirmationError && (
          <p role="alert" className="mt-3 text-xs text-red-600">{dealConfirmationError}</p>
        )}

        {/* Freeform textarea (when expanded) */}
        {choice.allow_freeform && showFreeform && (
          <div className="mt-3 space-y-2">
            <textarea
              aria-label="Alternative response"
              value={freeformText}
              onChange={(e) => setFreeformText(e.target.value)}
              disabled={anyBusy}
              placeholder="Type your decision…"
              rows={2}
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/40 resize-y"
            />
          </div>
        )}
      </div>

      {/* Action row remains inside the composer surface. */}
      {choice.allow_freeform && !isUpload && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-border/40">
          {!showFreeform ? (
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => setShowFreeform(true)}
              className="ui-control-copy    text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              None of these — type a different answer
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={anyBusy}
                onClick={() => {
                  setShowFreeform(false);
                  setFreeformText('');
                }}
                className="ui-control-copy    text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={anyBusy || !freeformText.trim()}
                onClick={() => submit('__freeform__', freeformText.trim())}
                className={cn(
                  'ui-control-copy inline-flex items-center px-3 py-1.5    transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                  freeformText.trim()
                    ? 'bg-foreground text-background hover:bg-foreground/90'
                    : 'border border-border text-muted-foreground',
                )}
              >
                Send
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

function DealCandidateSummary({ detail }: { detail: DealIntakeDetail }) {
  const proposal = detail.intake.proposal;
  const property = proposal.property;
  const subject = property?.name ?? proposal.subject_label ?? 'Subject not established';
  const evidenceCount = detail.intake.evidence_summary?.file_count
    ?? detail.intake.document_summary?.file_count
    ?? detail.files.length;
  return (
    <div className="mb-3 border border-border bg-background px-4 py-4">
      <p className="text-sm font-medium text-foreground">{proposal.name ?? 'Deal context'}</p>
      <p className="mt-1 text-xs text-muted-foreground">{subject}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
        <CandidateFact label="Type" value={dealTypeLabel(proposal.deal_type)} />
        <CandidateFact label="Files" value={`${evidenceCount} item${evidenceCount === 1 ? '' : 's'}`} />
        <CandidateFact label="Instruction" value={proposal.instruction ? String(proposal.instruction) : 'Bring the Deal to Cyrenza'} />
      </dl>
    </div>
  );
}

function CandidateFact({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[10px] uppercase text-muted-foreground">{label}</dt><dd className="mt-1 text-xs text-foreground">{value}</dd></div>;
}
