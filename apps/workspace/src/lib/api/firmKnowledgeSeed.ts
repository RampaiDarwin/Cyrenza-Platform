/**
 * Cyrenza Firm-Knowledge Seeding API (Phase H.3)
 *
 * Bulk-seed a firm's legacy work product into the knowledge moat. The
 * lifecycle is admin-gated and approval-staged: uploaded files are staged
 * (NOT chunked) until an admin approves — so nothing reaches the retrievable
 * corpus with the wrong classification, and a rejection costs zero embedding.
 *
 * Backend: /v1/admin/firm-knowledge/seed
 *   POST   /seed                  — multipart upload; creates a job (awaiting_approval)
 *   GET    /seed[?status=]        — list jobs for the tenant
 *   GET    /seed/{job_id}         — one job
 *   POST   /seed/{job_id}/approve — trigger chunking + indexing
 *   POST   /seed/{job_id}/reject  — soft-delete staged files
 */

import { get, post, upload } from './client';

export type SeedJobStatus =
  | 'pending'
  | 'processing'
  | 'awaiting_approval'
  | 'approved'
  | 'rejected'
  | 'failed';

export type SeedSourceKind = 'zip' | 's3_prefix' | 'folder';

/** Firm-knowledge classification applied to every file in the job. */
export type FirmKnowledgeClass =
  | 'firm_generated'
  | 'firm_authored_legacy'
  | 'firm_received'
  | 'external_reference'
  | 'unclassified';

export interface SeedJob {
  id: string;
  tenant_id: string;
  workspace_id: string;
  created_by: string;
  status: SeedJobStatus;
  firm_knowledge_class: string;
  source_kind: SeedSourceKind;
  source_descriptor: string;
  files_total: number;
  files_processed: number;
  files_failed: number;
  reviewed_by: string | null;
  reviewed_at: string | null;
  error_summary: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateSeedJobInput {
  files: File[];
  workspaceId: string;
  sourceDescriptor: string;
  sourceKind?: SeedSourceKind;
  firmKnowledgeClass?: FirmKnowledgeClass;
  note?: string;
}

export const firmKnowledgeSeedApi = {
  /** Upload + stage a batch of legacy files. Returns the awaiting-approval job. */
  async create(
    input: CreateSeedJobInput,
    onProgress?: (percent: number) => void,
  ): Promise<SeedJob> {
    const fd = new FormData();
    for (const f of input.files) fd.append('files', f);
    fd.append('workspace_id', input.workspaceId);
    fd.append('source_kind', input.sourceKind ?? 'folder');
    fd.append('source_descriptor', input.sourceDescriptor);
    fd.append('firm_knowledge_class', input.firmKnowledgeClass ?? 'firm_authored_legacy');
    if (input.note) fd.append('note', input.note);
    return upload<SeedJob>('/admin/firm-knowledge/seed', fd, onProgress);
  },

  async list(status?: SeedJobStatus): Promise<SeedJob[]> {
    return get<SeedJob[]>('/admin/firm-knowledge/seed', status ? { status } : undefined);
  },

  async getOne(jobId: string): Promise<SeedJob> {
    return get<SeedJob>(`/admin/firm-knowledge/seed/${encodeURIComponent(jobId)}`);
  },

  async approve(jobId: string, note?: string): Promise<SeedJob> {
    return post<SeedJob>(`/admin/firm-knowledge/seed/${encodeURIComponent(jobId)}/approve`, { note });
  },

  async reject(jobId: string, note?: string): Promise<SeedJob> {
    return post<SeedJob>(`/admin/firm-knowledge/seed/${encodeURIComponent(jobId)}/reject`, { note });
  },
};
