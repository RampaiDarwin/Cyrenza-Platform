/**
 * Cyrenza Vault API (v4)
 *
 * File storage endpoints.
 *
 * v4 changes:
 *   - GET /vault/files?workspace_id=...&folder=... → VaultFileInfo[]
 *   - POST /vault/upload?workspace_id=... → FileUploadResult (multipart, field: "file")
 *   - GET /vault/files/{file_id}/download → binary
 *   - Removed: folders, reviews, search, file status, share, signed upload
 */

import { get, post, put, patch, del, upload, download } from './client';
import { getWorkspaceId } from './interceptors';
import type {
  VaultFile,
  VaultIndexingStatus,
  FileListResponse,
  UploadResponse,
  Folder,
  FolderListResponse,
  FolderCreateRequest,
  FolderResponse,
  ReviewStartRequest,
  Review,
  ReviewResponse,
  ReviewListResponse,
  VaultSearchRequest,
  VaultSearchResult,
} from './types';

// =============================================================================
// FIELD MAPPING — Backend → Frontend
// =============================================================================

/**
 * v4 list responses ship `document_type` (e.g. "pdf", "docx") rather than the
 * full MIME string the upload response carries on `content_type`. DocPanel
 * (and anything else doing format detection) compares against full MIME
 * strings — `mimeType.startsWith('image/')`, `mimeType === 'application/pdf'`,
 * etc. — so we have to translate the short token back into a real MIME type
 * here. Otherwise vault file preview never matches and silently falls
 * through to the "no preview available" branch.
 *
 * Falls back to deriving from the filename extension if document_type is
 * missing, then to `application/octet-stream`.
 */
const DOCUMENT_TYPE_TO_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  md: 'text/markdown',
  markdown: 'text/markdown',
  csv: 'text/csv',
  tsv: 'text/tab-separated-values',
  json: 'application/json',
  xml: 'application/xml',
  html: 'text/html',
  htm: 'text/html',
  rtf: 'application/rtf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  tiff: 'image/tiff',
  tif: 'image/tiff',
  heic: 'image/heic',
  heif: 'image/heif',
};

function resolveMimeType(raw: Record<string, unknown>): string {
  // 1. Backend-provided full MIME (upload responses, some endpoints).
  const ct = raw.content_type as string | undefined;
  if (ct && ct.includes('/')) return ct;

  const mt = raw.mime_type as string | undefined;
  if (mt && mt.includes('/')) return mt;

  // 2. document_type token (v4 list responses) — translate to full MIME.
  const dt = raw.document_type as string | undefined;
  if (dt) {
    const norm = dt.toLowerCase().trim();
    if (norm.includes('/')) return norm; // already a MIME, just lowercase
    const mapped = DOCUMENT_TYPE_TO_MIME[norm];
    if (mapped) return mapped;
  }

  // 3. Last resort — derive from filename extension.
  const filename = (raw.filename ?? raw.name) as string | undefined;
  if (filename) {
    const ext = filename.toLowerCase().split('.').pop();
    if (ext && DOCUMENT_TYPE_TO_MIME[ext]) return DOCUMENT_TYPE_TO_MIME[ext];
  }

  return 'application/octet-stream';
}

/**
 * v4 file shape: { file_id, filename, document_type, size_bytes, folder, is_indexed, created_at }
 * Frontend VaultFile: { id, name, mime_type, size, folder_id, url, metadata, created_at, updated_at }
 */
function mapApiFileToVaultFile(raw: Record<string, unknown>): VaultFile {
  // v4 April 2026 — granular indexing_status + legacy is_indexed boolean.
  // Prefer the string status; derive the boolean for back‑compat.
  const rawIndexingStatus = raw.indexing_status as VaultIndexingStatus | undefined;
  const rawIsIndexed = raw.is_indexed as boolean | undefined;
  const indexingStatus = rawIndexingStatus
    ?? (rawIsIndexed === true ? 'indexed' : rawIsIndexed === false ? 'pending' : undefined);
  const isIndexed = rawIsIndexed ?? (indexingStatus ? indexingStatus === 'indexed' : undefined);

  return {
    id: (raw.file_id ?? raw.id ?? '') as string,
    name: (raw.filename ?? raw.name ?? '') as string,
    mime_type: resolveMimeType(raw),
    size: (raw.size_bytes ?? raw.size ?? 0) as number,
    folder_id: (raw.folder ?? raw.folder_id ?? undefined) as string | undefined,
    url: (raw.url ?? raw.download_url ?? undefined) as string | undefined,
    metadata: (raw.metadata ?? undefined) as Record<string, unknown> | undefined,
    created_at: (raw.uploaded_at ?? raw.created_at ?? new Date().toISOString()) as string,
    updated_at: (raw.updated_at ?? raw.uploaded_at ?? raw.created_at ?? new Date().toISOString()) as string,
    access_level: raw.access_level as VaultFile['access_level'] | undefined,
    allowed_users: (raw.allowed_users ?? undefined) as string[] | undefined,
    is_indexed: isIndexed,
    indexing_status: indexingStatus,
    indexed_at: (raw.indexed_at ?? null) as string | null,
    error_message: (raw.error_message ?? null) as string | null,
  };
}

/**
 * Maps a raw backend folder object to the frontend Folder interface.
 */
function mapApiFolder(raw: Record<string, unknown>): Folder {
  return {
    folder_id: (raw.folder_id ?? raw.id ?? '') as string,
    name: (raw.name ?? '') as string,
    path: (raw.path as string) ?? undefined,
    parent_id: (raw.parent_id ?? raw.parent ?? null) as string | null,
    description: (raw.description as string) ?? undefined,
    file_count: (raw.file_count ?? 0) as number,
    subfolder_count: (raw.subfolder_count ?? 0) as number,
    created_at: (raw.created_at ?? new Date().toISOString()) as string,
    updated_at: (raw.updated_at ?? raw.created_at ?? new Date().toISOString()) as string,
  };
}

// =============================================================================
// V4 APRIL 2026 — TRASH / VERSIONS / ACCESS CONTROL TYPES
// =============================================================================

/**
 * File access level.
 * - `workspace`: all workspace members (default)
 * - `restricted`: only users listed in `allowed_users`
 * - `confidential`: highly restricted, only allowed_users + owner + admins
 */
export type VaultFileAccessLevel = 'workspace' | 'restricted' | 'confidential';

export interface TrashedFile {
  file_id: string;
  filename: string;
  size_bytes: number;
  deleted_at: string;
  deleted_by: string;
  /** ISO date string — files older than this are permanently purged */
  purge_at?: string;
  folder?: string | null;
}

export interface VaultFileVersion {
  file_id: string;
  filename: string;
  version: number;
  is_latest: boolean;
  size_bytes: number;
  created_at: string;
  created_by?: string;
  content_hash: string;
}

export interface VaultFileAccessRequest {
  access_level: VaultFileAccessLevel;
  allowed_users?: string[];
}

export interface VaultFileAccessResponse {
  file_id: string;
  access_level: VaultFileAccessLevel;
  allowed_users: string[];
  updated_at: string;
}

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] vaultApi.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const vaultApi = {
  // =========================================================================
  // FILES (v4: list, upload, download)
  // =========================================================================

  /**
   * List files — cursor-paginated.
   * v4 Tranche 4 (April 2026):
   *   GET /vault/files?workspace_id=...&folder_id=...&limit=...&cursor=...&search=...
   *
   * Backend returns `{ files, has_more, next_cursor }`. The cursor is an
   * opaque base64 token — round-trip it verbatim, never parse it.
   *
   * Unknown folder_id now returns 404 (was: silent fallback to empty list).
   * Default limit 100, max 200 per the backend contract.
   */
  async listFiles(
    folderId?: string,
    options?: { cursor?: string; limit?: number; search?: string },
  ): Promise<FileListResponse> {
    const wsId = getWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    if (folderId) params.folder_id = folderId;
    if (options?.cursor) params.cursor = options.cursor;
    if (options?.limit) params.limit = options.limit;
    if (options?.search) params.search = options.search;

    const raw = await get<unknown>('/vault/files', params, { dedupe: false });

    let rawFiles: Record<string, unknown>[];
    let hasMore = false;
    let nextCursor: string | null = null;

    if (Array.isArray(raw)) {
      // Legacy unpaginated response shape — treat as a single exhausted page.
      rawFiles = raw;
    } else {
      const obj = raw as Record<string, unknown>;
      rawFiles = (obj.files ?? obj.items ?? []) as Record<string, unknown>[];
      hasMore = Boolean(obj.has_more);
      nextCursor = (obj.next_cursor as string | null | undefined) ?? null;
    }

    const items: VaultFile[] = rawFiles.map(mapApiFileToVaultFile);
    return {
      items,
      total: items.length,
      page: 1,
      page_size: items.length,
      has_more: hasMore,
      next_cursor: nextCursor,
    };
  },

  /**
   * Upload a file.
   * v4 Tranche 4 (April 2026): POST /vault/upload?workspace_id=...&folder_id=...
   * (multipart, field: "file")
   *
   * Unknown folder_id now returns 404 (was: silent fallback to root, which
   * was the root cause of the "files disappear" bug). Pre-Tranche-4 this
   * method ignored the `folderId` argument entirely — every upload landed at
   * the workspace root regardless of caller intent.
   */
  async uploadFile(
    file: File,
    folderId?: string,
    _metadata?: Record<string, unknown>,
    onProgress?: (progress: number) => void,
    _chatAttachment?: boolean
  ): Promise<UploadResponse> {
    const wsId = getWorkspaceId();
    const formData = new FormData();
    formData.append('file', file);

    const qs = new URLSearchParams();
    if (wsId) qs.set('workspace_id', wsId);
    if (folderId) qs.set('folder_id', folderId);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return upload<UploadResponse>(`/vault/upload${query}`, formData, onProgress);
  },

  /**
   * Bulk upload files (up to 100 at once, 50MB each — Tranche 4 raised from 20).
   * v4 Tranche 4: POST /vault/upload/bulk?workspace_id=...&folder_id=...
   * (multipart, field: "files")
   */
  async uploadBulk(
    files: File[],
    onProgress?: (progress: number) => void,
    folderId?: string,
  ): Promise<UploadResponse[]> {
    const wsId = getWorkspaceId();
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    const qs = new URLSearchParams();
    if (wsId) qs.set('workspace_id', wsId);
    if (folderId) qs.set('folder_id', folderId);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return upload<UploadResponse[]>(`/vault/upload/bulk${query}`, formData, onProgress);
  },

  /**
   * Upload a file as a chat attachment.
   */
  async uploadChatAttachment(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<UploadResponse> {
    return this.uploadFile(file, undefined, undefined, onProgress);
  },

  /**
   * Download a file.
   * v4: GET /vault/files/{file_id}/download
   */
  async downloadFile(fileId: string): Promise<Blob> {
    return download(`/vault/files/${fileId}/download`);
  },

  /**
   * Reindex a failed or unsupported file.
   * v4 April 2026: POST /vault/files/{file_id}/reindex
   * Admin/owner only — regular members receive 403.
   * Resets indexing_status to 'pending' and re‑schedules ingestion.
   */
  async reindexFile(fileId: string): Promise<{
    file_id: string;
    pending_id: string;
    indexing_status: VaultIndexingStatus;
    message: string;
  }> {
    return post(`/vault/files/${fileId}/reindex`, {});
  },

  // =========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // =========================================================================

  async getFile(_fileId: string): Promise<VaultFile> {
    return v4Stub('getFile');
  },

  /**
   * Delete a file.
   * v4 April 2026: DELETE /vault/files/{file_id} now SOFT-deletes — the file
   * moves to the workspace trash and is retained for 30 days. Use
   * `listTrash()` to see trashed files and `restoreFile()` to recover them.
   */
  async deleteFile(fileId: string): Promise<void> {
    return del(`/vault/files/${fileId}`);
  },

  // =========================================================================
  // V4 APRIL 2026 — TRASH / VERSIONS / ACCESS CONTROL
  // =========================================================================

  /**
   * List files in workspace trash (soft-deleted within 30-day retention).
   * GET /vault/trash?workspace_id={id}
   */
  async listTrash(workspaceId?: string): Promise<TrashedFile[]> {
    const wsId = workspaceId ?? getWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    const raw = await get<unknown>('/vault/trash', params, { dedupe: false });
    if (Array.isArray(raw)) return raw as TrashedFile[];
    const obj = raw as Record<string, unknown>;
    return (obj.items ?? obj.files ?? []) as TrashedFile[];
  },

  /**
   * Restore a soft-deleted file from trash back to its original folder.
   * POST /vault/files/{file_id}/restore
   */
  async restoreFile(fileId: string): Promise<{ status: string; file_id: string }> {
    return post<{ status: string; file_id: string }>(`/vault/files/${fileId}/restore`);
  },

  /**
   * List historical versions of a file.
   * GET /vault/files/{file_id}/versions
   */
  async listVersions(fileId: string): Promise<VaultFileVersion[]> {
    const raw = await get<unknown>(`/vault/files/${fileId}/versions`, undefined, { dedupe: false });
    if (Array.isArray(raw)) return raw as VaultFileVersion[];
    const obj = raw as Record<string, unknown>;
    return (obj.items ?? obj.versions ?? []) as VaultFileVersion[];
  },

  /**
   * Update file access control.
   * PUT /vault/files/{file_id}/access
   * Body: { access_level, allowed_users[] }
   */
  async setAccess(fileId: string, request: VaultFileAccessRequest): Promise<VaultFileAccessResponse> {
    return put<VaultFileAccessResponse>(`/vault/files/${fileId}/access`, {
      access_level: request.access_level,
      allowed_users: request.allowed_users ?? [],
    });
  },

  async shareFile(_fileId: string, _targetWorkspaceId: string): Promise<{ file_id: string; shared_file_id: string }> {
    return v4Stub('shareFile');
  },

  async getFileStatus(_fileId: string, _jobId?: string): Promise<{ status: string; progress?: number; error?: string }> {
    console.warn('[v4] getFileStatus not available');
    return { status: 'unknown' };
  },

  /**
   * Move a file to a different folder (or to root with `null`).
   * v4 Tranche 4: PATCH /vault/files/{file_id} body: { folder_id: string | null }
   * Unknown folder_id → 404.
   */
  async moveFile(fileId: string, folderId: string | null): Promise<VaultFile> {
    const raw = await patch<Record<string, unknown>>(`/vault/files/${fileId}`, {
      folder_id: folderId,
    });
    return mapApiFileToVaultFile(raw);
  },

  async updateFile(_fileId: string, _updates: { name?: string; metadata?: Record<string, unknown> }): Promise<VaultFile> {
    return v4Stub('updateFile');
  },

  async getSignedUploadUrl(_filename: string, _contentType: string, _sizeBytes: number): Promise<{ upload_url: string; file_id: string; expires_at: string }> {
    return v4Stub('getSignedUploadUrl');
  },

  async confirmSignedUpload(_fileId: string): Promise<UploadResponse> {
    return v4Stub('confirmSignedUpload');
  },

  async uploadToSignedUrl(_url: string, _file: File): Promise<void> {
    return v4Stub('uploadToSignedUrl');
  },

  // =========================================================================
  // FOLDERS (v4: create, list, delete)
  // =========================================================================

  /**
   * List folders.
   * v4 Tranche 4 (April 2026): GET /vault/folders?workspace_id=...&parent_id=...&view=flat|tree
   *
   * The backend shim still accepts `parent=` for one release; we send the
   * canonical `parent_id=` to avoid the deprecation log warning.
   */
  async listFolders(parentId?: string, view?: 'flat' | 'tree'): Promise<FolderListResponse> {
    const wsId = getWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    if (parentId) params.parent_id = parentId;
    if (view) params.view = view;

    const raw = await get<unknown>('/vault/folders', params, { dedupe: false });

    let folders: Folder[];
    if (Array.isArray(raw)) {
      folders = (raw as Record<string, unknown>[]).map(mapApiFolder);
    } else {
      const obj = raw as Record<string, unknown>;
      const items = (obj.folders ?? obj.items ?? []) as Record<string, unknown>[];
      folders = items.map(mapApiFolder);
    }

    return { folders, total: folders.length };
  },

  /**
   * Create a folder.
   * POST /vault/folders  body: { workspace_id, name, parent? }
   */
  async createFolder(request: FolderCreateRequest): Promise<FolderResponse> {
    const wsId = getWorkspaceId();
    return post<FolderResponse>('/vault/folders', {
      workspace_id: wsId,
      name: request.name,
      parent_id: request.parent_id || undefined,
    });
  },

  /**
   * Delete a folder.
   * DELETE /vault/folders/{id}
   */
  async deleteFolder(folderId: string): Promise<void> {
    return del(`/vault/folders/${folderId}`);
  },

  // getFolder still stubbed — no v4 endpoint (use listFolders and filter)
  async getFolder(_folderId: string): Promise<Folder> {
    return v4Stub('getFolder');
  },

  /**
   * Rename a folder.
   * v4 Tranche 4: PATCH /vault/folders/{folder_id} body: { name }
   * Thin wrapper over updateFolder; 409 if another sibling has the same name
   * (case-insensitive).
   */
  async renameFolder(folderId: string, name: string): Promise<Folder> {
    const raw = await patch<Record<string, unknown>>(`/vault/folders/${folderId}`, {
      name,
    });
    return mapApiFolder(raw);
  },

  /**
   * Rename and/or move a folder. Either or both fields may be set.
   * v4 Tranche 4: PATCH /vault/folders/{folder_id} body: { name?, parent_id? }
   * Cascades path updates to every descendant. Refuses cycles (400) and
   * depth > 32 (400).
   */
  async updateFolder(
    folderId: string,
    updates: { name?: string; parent_id?: string | null },
  ): Promise<Folder> {
    const raw = await patch<Record<string, unknown>>(`/vault/folders/${folderId}`, updates);
    return mapApiFolder(raw);
  },

  async getFolderContents(_folderId: string): Promise<{ files: VaultFile[]; folders: Folder[]; total: number }> {
    return v4Stub('getFolderContents');
  },

  /**
   * Move a folder under a new parent (or to root with `null`).
   * v4 Tranche 4: PATCH /vault/folders/{folder_id} body: { parent_id }
   */
  async moveFolder(folderId: string, parentId: string | null): Promise<Folder> {
    return this.updateFolder(folderId, { parent_id: parentId });
  },

  // Reviews (all stubbed)
  async startReview(_request: ReviewStartRequest): Promise<ReviewResponse> {
    return v4Stub('startReview');
  },

  async getReview(_reviewId: string): Promise<Review> {
    return v4Stub('getReview');
  },

  async listReviews(): Promise<ReviewListResponse> {
    console.warn('[v4] Vault reviews not available');
    return { items: [], total: 0, page: 1, page_size: 0, has_more: false };
  },

  async cancelReview(_reviewId: string): Promise<void> {
    return v4Stub('cancelReview');
  },

  async deleteReview(_reviewId: string): Promise<void> {
    return v4Stub('deleteReview');
  },

  async exportReview(_reviewId: string): Promise<{ download_url: string }> {
    return v4Stub('exportReview');
  },

  getReviewStreamUrl(_reviewId: string): string {
    console.warn('[v4] Review streaming not available');
    return '';
  },

  // Search (stubbed)
  async search(_request: VaultSearchRequest): Promise<VaultSearchResult> {
    return v4Stub('search');
  },
};

// Re-export types for convenience
export type { VaultSearchRequest, VaultSearchResult } from './types';
