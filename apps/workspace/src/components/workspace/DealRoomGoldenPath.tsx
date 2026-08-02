/**
 * DealRoomGoldenPath — Phase 3 P4 (2026-06-10), the proven loop as a
 * first-class flow on the welcome view:
 *
 *   1. Upload deal docs        → POST /v1/vault/upload (multipart per file)
 *   2. Indexing progress       → poll GET /v1/vault/files, chip per doc
 *   3. Ask for the memo        → sendMessage(agent `cre-investment-memo`)
 *   4. Streaming turn + artifact card + citation drawer take over (P3/P2)
 *
 * The component lives only on the pre-conversation welcome view; firing the
 * memo turn starts the conversation, which unmounts this card and hands the
 * screen to the streaming surfaces. A new user completes upload → memo
 * without docs or hand-holding — every state names its next step.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Check,
  FileText,
  Loader2,
  Upload,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { vaultApi } from '@/lib/api';
import type { VaultIndexingStatus } from '@/lib/api/types';
import { useChatStore } from '@/stores';
import { notify } from '@/lib/notify';

/** Agent + prompt for step 3 — the work package's golden-path turn. */
const MEMO_AGENT_ID = 'cre-investment-memo';
const MEMO_PROMPT =
  'Underwrite this deal from the uploaded documents and draft the investment committee memo. Cite every figure to its source document and page, and surface any conflicts between the documents.';

const ACCEPTED_TYPES =
  '.pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.md';

/** How often we re-poll the vault while any file is still indexing. */
const INDEX_POLL_MS = 4000;

interface TrackedDoc {
  fileId: string;
  name: string;
  status: VaultIndexingStatus | 'uploading' | 'upload_failed';
  errorMessage?: string | null;
}

const STILL_INDEXING: ReadonlySet<string> = new Set(['pending', 'processing']);

function DocChip({ doc }: { doc: TrackedDoc }) {
  const icon = (() => {
    switch (doc.status) {
      case 'uploading':
      case 'processing':
        return <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />;
      case 'pending':
        return <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />;
      case 'indexed':
        return <Check className="w-3 h-3 text-emerald-500/80" />;
      case 'failed':
      case 'upload_failed':
      case 'unsupported':
        return <XCircle className="w-3 h-3 text-red-500/80" />;
      default:
        return <FileText className="w-3 h-3 text-muted-foreground" />;
    }
  })();

  const statusLabel = (() => {
    switch (doc.status) {
      case 'uploading':
        return 'uploading';
      case 'pending':
        return 'queued';
      case 'processing':
        return 'indexing';
      case 'indexed':
        return 'ready';
      case 'failed':
        return 'failed';
      case 'upload_failed':
        return 'upload failed';
      case 'unsupported':
        return 'unsupported';
      default:
        return doc.status;
    }
  })();

  return (
    <span
      title={doc.errorMessage ?? `${doc.name} — ${statusLabel}`}
      className={cn(
        'inline-flex items-center gap-1.5 max-w-full px-2 py-1 border text-[11px] font-normal tracking-[-0.025em]',
        doc.status === 'indexed'
          ? 'border-emerald-500/20 bg-emerald-500/5 text-foreground'
          : doc.status === 'failed' || doc.status === 'upload_failed' || doc.status === 'unsupported'
            ? 'border-red-500/20 bg-red-500/5 text-foreground'
            : 'border-border bg-muted/40 text-foreground',
      )}
    >
      {icon}
      <span className="truncate max-w-[14rem]">{doc.name}</span>
      <span className="text-muted-foreground/70 flex-shrink-0">· {statusLabel}</span>
    </span>
  );
}

export const DealRoomGoldenPath: React.FC<{ className?: string }> = ({ className }) => {
  const sendMessage = useChatStore((s) => s.sendMessage);
  const [docs, setDocs] = useState<TrackedDoc[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSendingMemo, setIsSendingMemo] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docsRef = useRef(docs);
  docsRef.current = docs;

  const indexedCount = docs.filter((d) => d.status === 'indexed').length;
  const anyIndexing = docs.some(
    (d) => d.status === 'uploading' || STILL_INDEXING.has(d.status),
  );

  // ---- Step 1: upload --------------------------------------------------
  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setIsUploading(true);
    for (const file of list) {
      const tempId = `uploading-${file.name}-${Date.now()}`;
      setDocs((prev) => [...prev, { fileId: tempId, name: file.name, status: 'uploading' }]);
      try {
        const res = await vaultApi.uploadFile(file);
        setDocs((prev) =>
          prev.map((d) =>
            d.fileId === tempId
              ? { fileId: res.file_id, name: res.filename || file.name, status: 'pending' }
              : d,
          ),
        );
      } catch (err) {
        setDocs((prev) =>
          prev.map((d) =>
            d.fileId === tempId
              ? {
                  ...d,
                  status: 'upload_failed',
                  errorMessage: err instanceof Error ? err.message : 'Upload failed',
                }
              : d,
          ),
        );
        notify.error(`Could not upload ${file.name}`);
      }
    }
    setIsUploading(false);
  }, []);

  // ---- Step 2: poll indexing status ------------------------------------
  useEffect(() => {
    if (!docs.some((d) => STILL_INDEXING.has(d.status))) return;

    const timer = setInterval(async () => {
      try {
        const res = await vaultApi.listFiles(undefined, { limit: 200 });
        const byId = new Map(res.items.map((f) => [f.id, f]));
        setDocs((prev) =>
          prev.map((d) => {
            if (!STILL_INDEXING.has(d.status)) return d;
            const fresh = byId.get(d.fileId);
            if (!fresh?.indexing_status) return d;
            return {
              ...d,
              status: fresh.indexing_status,
              errorMessage: fresh.error_message,
            };
          }),
        );
      } catch {
        // Transient poll failure — keep the current chips, try again next tick.
      }
    }, INDEX_POLL_MS);

    return () => clearInterval(timer);
  }, [docs]);

  // ---- Step 3: kick off the memo turn -----------------------------------
  const handleDraftMemo = useCallback(async () => {
    if (indexedCount === 0 || isSendingMemo) return;
    setIsSendingMemo(true);
    try {
      await sendMessage({ content: MEMO_PROMPT, agent_id: MEMO_AGENT_ID });
      // Success unmounts this card — the conversation has started.
    } catch (err) {
      setIsSendingMemo(false);
      notify.error(err instanceof Error ? err.message : 'Could not start the memo turn');
    }
  }, [indexedCount, isSendingMemo, sendMessage]);

  const stepState = useMemo(() => {
    if (docs.length === 0) return 1;
    if (indexedCount === 0) return 2;
    return 3;
  }, [docs.length, indexedCount]);

  return (
    <div
      className={cn(
        'border border-border bg-muted/20 transition-colors',
        isDragOver && 'border-foreground/30 bg-muted/50',
        className,
      )}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        // stopPropagation — Session has its own drop handler that attaches
        // files to the chat input; a drop on this card must not double up.
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 pt-3.5">
        <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Start a deal room
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hidden sm:block">
          Deal documents in, a cited memo out.
        </p>
      </div>

      {/* Steps */}
      <div className="px-4 py-3 space-y-2.5">
        {/* Step 1 — upload */}
        <div className="flex items-start gap-2.5">
          <span
            className={cn(
              'w-4 h-4 rounded-full border text-[9px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5',
              stepState > 1
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-border text-muted-foreground',
            )}
          >
            {stepState > 1 ? <Check className="w-2.5 h-2.5" /> : '1'}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-xs font-normal tracking-[-0.025em] text-foreground">
                Upload the deal documents
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-border bg-background text-[11px] font-normal tracking-[-0.025em] text-foreground hover:bg-muted/60 transition-colors disabled:opacity-60"
              >
                {isUploading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Upload className="w-3 h-3" />
                )}
                {docs.length > 0 ? 'Add more' : 'Choose files'}
              </button>
              <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
                or drop them here — rent roll, leases, operating statements
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES}
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            {docs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {docs.map((d) => (
                  <DocChip key={d.fileId} doc={d} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Step 2 — indexing */}
        <div className="flex items-start gap-2.5">
          <span
            className={cn(
              'w-4 h-4 rounded-full border text-[9px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5',
              stepState > 2
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-border text-muted-foreground',
            )}
          >
            {stepState > 2 ? <Check className="w-2.5 h-2.5" /> : '2'}
          </span>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground pt-0.5">
            {docs.length === 0 && 'Indexing starts automatically after upload.'}
            {docs.length > 0 && anyIndexing && (
              <span className="text-foreground">
                Indexing — each document becomes searchable, citable data…
              </span>
            )}
            {docs.length > 0 && !anyIndexing && indexedCount > 0 && (
              <span>
                {indexedCount} document{indexedCount === 1 ? '' : 's'} indexed and citable.
              </span>
            )}
            {docs.length > 0 && !anyIndexing && indexedCount === 0 && (
              <span className="text-red-600 dark:text-red-400">
                Nothing indexed yet — try re-uploading or a different format.
              </span>
            )}
          </p>
        </div>

        {/* Step 3 — the memo */}
        <div className="flex items-start gap-2.5">
          <span className="w-4 h-4 rounded-full border border-border text-[9px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5 text-muted-foreground">
            3
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => void handleDraftMemo()}
              disabled={indexedCount === 0 || isSendingMemo}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-normal tracking-[-0.025em] transition-colors',
                indexedCount > 0 && !isSendingMemo
                  ? 'bg-foreground text-background hover:opacity-85'
                  : 'bg-muted text-muted-foreground cursor-not-allowed',
              )}
            >
              {isSendingMemo ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <ArrowRight className="w-3 h-3" />
              )}
              Draft the investment memo
            </button>
            {indexedCount > 0 && anyIndexing && (
              <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
                You can start now — or wait for the remaining documents.
              </span>
            )}
            {indexedCount === 0 && (
              <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
                Enabled once a document is indexed. The memo cites every figure to its source.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
