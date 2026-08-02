import { useState, useEffect, useCallback, useRef } from 'react';
import { Upload } from 'lucide-react';
import { useAuthStore } from '@/stores';
import {
  firmKnowledgeSeedApi,
  type SeedJob,
  type SeedJobStatus,
  type FirmKnowledgeClass,
} from '@/lib/api/firmKnowledgeSeed';

/**
 * Seed prior work — bulk-load a firm's legacy work product into the moat.
 *
 * Lives in Firm Knowledge → Sources → Prior work. Admin-gated, approval-staged:
 * uploads are staged (not indexed) until an admin approves, so nothing reaches
 * the retrievable corpus with the wrong classification. The day-one "instant
 * depth" lever — the firm's past memos become groundable knowledge without
 * waiting for connector syncs.
 */

const CLASS_OPTIONS: { value: FirmKnowledgeClass; label: string; hint: string }[] = [
  { value: 'firm_authored_legacy', label: 'Firm work product', hint: 'Memos, analyses, deliverables the firm authored' },
  { value: 'firm_received', label: 'Received material', hint: 'Counterparty / vendor / regulator documents' },
  { value: 'external_reference', label: 'External reference', hint: 'Third-party material kept for reference' },
];

const STATUS_BADGE: Record<SeedJobStatus, string> = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  awaiting_approval: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-gray-100 text-gray-500',
  failed: 'bg-red-100 text-red-700',
};

const STATUS_LABEL: Record<SeedJobStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  awaiting_approval: 'Awaiting approval',
  approved: 'Approved · indexing',
  rejected: 'Rejected',
  failed: 'Failed',
};

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
}

export function FirmKnowledgeSeed() {
  const workspaceId = useAuthStore((s) => s.currentWorkspaceId);

  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [klass, setKlass] = useState<FirmKnowledgeClass>('firm_authored_legacy');
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);

  const [jobs, setJobs] = useState<SeedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adminDenied, setAdminDenied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadJobs = useCallback(async () => {
    try {
      const list = await firmKnowledgeSeedApi.list();
      setJobs(list);
    } catch (e) {
      const code = (e as { code?: string })?.code;
      const status = (e as { status?: number })?.status;
      if (code === 'AUTH_FORBIDDEN' || code === 'WORKSPACE_ROLE_INSUFFICIENT' || status === 403) {
        setAdminDenied(true);
      } else {
        setError((e as Error)?.message || 'Failed to load seed jobs');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  // Poll while any job is mid-processing.
  useEffect(() => {
    const active = jobs.some((j) => j.status === 'processing' || j.status === 'pending');
    if (!active) return;
    const t = window.setInterval(() => void loadJobs(), 3000);
    return () => window.clearInterval(t);
  }, [jobs, loadJobs]);

  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files ? Array.from(e.target.files) : [];
    if (picked.length) setFiles(picked);
  };

  const handleUpload = useCallback(async () => {
    setError(null);
    if (!workspaceId) {
      setError('Select a workspace before seeding.');
      return;
    }
    if (files.length === 0) return;
    setUploading(true);
    setUploadPct(0);
    try {
      await firmKnowledgeSeedApi.create(
        {
          files,
          workspaceId,
          sourceDescriptor: label.trim() || `Manual upload — ${new Date().toLocaleDateString()}`,
          sourceKind: 'folder',
          firmKnowledgeClass: klass,
          note: note.trim() || undefined,
        },
        (p) => setUploadPct(p),
      );
      setFiles([]);
      setLabel('');
      setNote('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadJobs();
    } catch (e) {
      setError((e as Error)?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  }, [workspaceId, files, label, note, klass, loadJobs]);

  const handleApprove = useCallback(async (jobId: string) => {
    setActioningId(jobId);
    setError(null);
    try {
      const updated = await firmKnowledgeSeedApi.approve(jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
    } catch (e) {
      setError((e as Error)?.message || 'Approve failed');
    } finally {
      setActioningId(null);
    }
  }, []);

  const handleReject = useCallback(async (jobId: string) => {
    setActioningId(jobId);
    setError(null);
    try {
      const updated = await firmKnowledgeSeedApi.reject(jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
    } catch (e) {
      setError((e as Error)?.message || 'Reject failed');
    } finally {
      setActioningId(null);
    }
  }, []);

  if (adminDenied) {
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-12">
          <div className="border border-border bg-card p-8 text-center">
            <p className="text-base font-normal tracking-[-0.025em] text-foreground mb-1">
              Seeding is available to workspace admins.
            </p>
            <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              Ask a workspace administrator to seed the firm&apos;s prior work, or request admin access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const selectedClassHint = CLASS_OPTIONS.find((o) => o.value === klass)?.hint;

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Framing */}
        <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground mb-6">
          Seed your firm&apos;s prior work. Upload past memos, analyses, and deliverables —
          they&apos;re staged for your review, then indexed into the firm&apos;s knowledge so your
          specialists can ground on what the firm has done before. Nothing is indexed until you
          approve.
        </p>

        {error && (
          <div className="mb-4 px-3 py-2 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground">
            {error}
          </div>
        )}

        {/* Drop-zone upload — prominent, mirrors the empty-state pattern. */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const dropped = Array.from(e.dataTransfer.files);
            if (dropped.length) setFiles(dropped);
          }}
          className={`border bg-card px-6 py-10 text-center transition-colors ${
            dragOver ? 'border-foreground/40' : 'border-border'
          }`}
        >
          <input
            ref={fileInputRef}
            id="seed-file-input"
            type="file"
            multiple
            onChange={onPickFiles}
            className="hidden"
          />
          <div className="inline-flex items-center justify-center w-12 h-12 mb-3 text-muted-foreground">
            <Upload className="w-6 h-6" />
          </div>
          {files.length === 0 ? (
            <>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
                Drag your firm&apos;s prior work here
              </p>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
                Memos, analyses, deliverables — PDF, DOCX, XLSX, PPTX, MD, CSV
              </p>
              <label
                htmlFor="seed-file-input"
                className="inline-flex items-center px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-border bg-accent text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                Choose files
              </label>
            </>
          ) : (
            <>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-3">
                {files.length} file{files.length === 1 ? '' : 's'} ready to stage
              </p>
              <div className="flex flex-wrap gap-1 justify-center mb-3 max-w-2xl mx-auto">
                {files.slice(0, 14).map((f, i) => (
                  <span
                    key={`${f.name}-${i}`}
                    className="text-caption px-2 py-0.5 bg-muted text-muted-foreground font-normal tracking-[-0.025em]"
                  >
                    {f.name}
                  </span>
                ))}
                {files.length > 14 && (
                  <span className="text-caption px-2 py-0.5 text-muted-foreground">+{files.length - 14} more</span>
                )}
              </div>
              <label
                htmlFor="seed-file-input"
                className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground underline cursor-pointer"
              >
                Choose different files
              </label>
            </>
          )}
        </div>

        {/* Secondary controls + primary action. */}
        <div className="flex flex-wrap items-end gap-3 mt-4">
          <div className="flex-1 min-w-[200px]">
            <label className="text-caption text-muted-foreground block mb-1">Classification</label>
            <select
              value={klass}
              onChange={(e) => setKlass(e.target.value as FirmKnowledgeClass)}
              className="w-full px-2 py-1.5 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground focus:outline-none focus:ring-0"
            >
              {CLASS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-caption text-muted-foreground block mb-1">Batch label (optional)</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. 2019–2023 credit memos"
              className="w-full px-2 py-1.5 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading || files.length === 0 || !workspaceId}
            className="px-4 py-2 text-sm font-normal tracking-[-0.025em] bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {uploading ? `Uploading… ${uploadPct}%` : 'Stage for review'}
          </button>
        </div>
        <p className="text-caption text-muted-foreground mt-2">
          {selectedClassHint} · Staged for your review — indexed only on approval.
        </p>

        {/* Seeding history — sibling-style cards. */}
        <h3 className="heading-quaternary text-foreground mt-10 mb-3">Seeding history</h3>
        {loading ? (
          <p className="text-body-small text-muted-foreground">Loading…</p>
        ) : jobs.length === 0 ? (
          <p className="text-body-small text-muted-foreground">
            No seed jobs yet. Upload your firm&apos;s prior work above to give the moat instant depth.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-1.5">
            {jobs.map((job) => {
              const status = job.status as SeedJobStatus;
              const isActioning = actioningId === job.id;
              return (
                <div key={job.id} className="min-h-[120px] p-4 flex flex-col border bg-card border-border">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-caption px-2 py-0.5 font-normal tracking-[-0.025em] ${STATUS_BADGE[status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {STATUS_LABEL[status] ?? status}
                    </span>
                    {status === 'awaiting_approval' && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleApprove(job.id)}
                          disabled={isActioning}
                          className="px-2.5 py-1 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity"
                        >
                          {isActioning ? '…' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleReject(job.id)}
                          disabled={isActioning}
                          className="px-2.5 py-1 text-xs font-normal tracking-[-0.025em] border border-border bg-card text-muted-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                  <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground line-clamp-1 mb-1">
                    {job.source_descriptor}
                  </h4>
                  <p className="text-caption text-muted-foreground">
                    {job.files_processed}/{job.files_total} staged
                    {job.files_failed > 0 ? ` · ${job.files_failed} failed` : ''}
                    {' · '}
                    {job.firm_knowledge_class.replace(/_/g, ' ')}
                  </p>
                  {job.error_summary && (
                    <p className="text-caption text-red-600 mt-0.5 line-clamp-1">{job.error_summary}</p>
                  )}
                  <div className="mt-auto pt-2 text-caption text-muted-foreground">{fmtDate(job.created_at)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
