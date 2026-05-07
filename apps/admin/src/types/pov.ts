// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Firm POV Type Definitions
// Endpoints: /v1/admin/firm-pov/*
// ─────────────────────────────────────────────────────────────

export type POVStatus = 'draft' | 'live' | 'superseded';

export interface FirmPOV {
  pov_id: string;
  title: string;
  category: string;
  status: POVStatus;
  summary: string;
  rationale: string;
  tags: string[];
  version: number;
  author_user_id: string;
  author_name: string;
  reviewer_user_id: string | null;
  reviewer_name: string | null;
  approved_at: string | null;
  superseded_at: string | null;
  superseded_by_pov_id: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface FirmPOVListResponse {
  povs: FirmPOV[];
  total: number;
}

export interface FirmPOVCreateRequest {
  title: string;
  category: string;
  summary: string;
  rationale: string;
  tags?: string[];
}

export interface FirmPOVUpdateRequest {
  title?: string;
  category?: string;
  summary?: string;
  rationale?: string;
  tags?: string[];
}

export interface FirmPOVRejectRequest {
  reason: string;
}

export interface FirmPOVSupersedeRequest {
  replacement_pov_id: string;
  reason?: string;
}
