/**
 * Cyrenza Vault API (v4)
 *
 * File storage endpoints.
 *
 * All browser calls stay on the authenticated BFF. Durable review belongs to
 * Deals; Vault owns canonical files, folders, metadata, access, versions and
 * recoverable Trash.
 */

import { get, post, put, patch, del, upload, download } from './client';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
import { eventBus } from '@/lib/eventBus';
import type { ApiSchema } from './contract';
import type {
  VaultFile,
  VaultIndexingStatus,
  FileListResponse,
  Folder,
  FolderListResponse,
  FolderCreateRequest,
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
    version: typeof raw.version === 'number' ? raw.version : undefined,
    is_latest: typeof raw.is_latest === 'boolean' ? raw.is_latest : undefined,
    folder_id: (raw.folder_id ?? undefined) as string | undefined,
    folder: (raw.folder ?? undefined) as string | undefined,
    url: (raw.url ?? raw.download_url ?? undefined) as string | undefined,
    metadata: (raw.metadata ?? undefined) as Record<string, unknown> | undefined,
    created_at: raw.created_at as string,
    updated_at: (raw.updated_at ?? raw.created_at) as string,
    access_level: raw.access_level as VaultFile['access_level'] | undefined,
    allowed_users: (raw.allowed_users ?? undefined) as string[] | undefined,
    is_indexed: isIndexed,
    indexing_status: indexingStatus,
    indexed_at: (raw.indexed_at ?? null) as string | null,
    error_message: (raw.error_message ?? null) as string | null,
    processing_issue: (raw.processing_issue ?? null) as VaultFile['processing_issue'],
    deal_links: (raw.deal_links ?? undefined) as VaultFile['deal_links'],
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
    created_at: raw.created_at as string,
    updated_at: (raw.updated_at ?? raw.created_at) as string,
    breadcrumbs: (raw.breadcrumbs ?? undefined) as Folder['breadcrumbs'],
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

export type TrashedFile = ApiSchema<'VaultTrashFileResponse'>;
export type TrashedFolder = ApiSchema<'VaultTrashFolderResponse'>;

export type VaultFileVersion = ApiSchema<'VaultFileVersionResponse'>;

export interface VaultFileAccessRequest {
  access_level: VaultFileAccessLevel;
  allowed_users?: string[];
}

export type VaultFileAccessResponse = ApiSchema<'VaultFileAccessResponse'>;

export type UploadResponse = ApiSchema<'VaultUploadResponse'>;
export type VaultBulkUploadResponse = ApiSchema<'VaultBulkUploadResponse'>;
export type VaultSearchResponse = ApiSchema<'VaultSearchResponse'>;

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
    options?: {
      cursor?: string;
      limit?: number;
      search?: string;
      view?: 'recently_added' | 'needs_attention' | 'needs_review' | 'unassigned';
      dealId?: string;
      propertyId?: string;
      documentKind?: string;
    },
  ): Promise<FileListResponse> {
    const wsId = getActiveWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    if (folderId) params.folder_id = folderId;
    if (options?.cursor) params.cursor = options.cursor;
    if (options?.limit) params.limit = options.limit;
    if (options?.search) params.search = options.search;
    if (options?.view) params.view = options.view;
    if (options?.dealId) params.deal_id = options.dealId;
    if (options?.propertyId) params.property_id = options.propertyId;
    if (options?.documentKind) params.document_kind = options.documentKind;

    const response = await get<ApiSchema<'VaultFileListResponse'>>(
      '/vault/files',
      params,
      { dedupe: false },
    );
    const items: VaultFile[] = response.files.map((file) => (
      mapApiFileToVaultFile(file as Record<string, unknown>)
    ));
    return {
      items,
      total: items.length,
      page: 1,
      page_size: items.length,
      has_more: response.has_more ?? false,
      next_cursor: response.next_cursor ?? null,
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
    _chatAttachment?: boolean,
    collectionId?: string | null,
    workspaceId?: string,
  ): Promise<UploadResponse> {
    const wsId = workspaceId ?? getActiveWorkspaceId();
    const formData = new FormData();
    formData.append('file', file);

    const qs = new URLSearchParams();
    if (wsId) qs.set('workspace_id', wsId);
    if (folderId) qs.set('folder_id', folderId);
    if (collectionId) qs.set('collection_id', collectionId);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const result = await upload<UploadResponse>(`/vault/upload${query}`, formData, onProgress);
    if (wsId && collectionId) eventBus.emit('collection:material_changed', { workspaceId: wsId, collectionId });
    return result;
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
    collectionId?: string | null,
  ): Promise<VaultBulkUploadResponse> {
    const wsId = getActiveWorkspaceId();
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    const qs = new URLSearchParams();
    if (wsId) qs.set('workspace_id', wsId);
    if (folderId) qs.set('folder_id', folderId);
    if (collectionId) qs.set('collection_id', collectionId);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const result = await upload<VaultBulkUploadResponse>(`/vault/upload/bulk${query}`, formData, onProgress);
    if (wsId && collectionId) eventBus.emit('collection:material_changed', { workspaceId: wsId, collectionId });
    return result;
  },

  /**
   * Upload a file as a chat attachment.
   */
  async uploadChatAttachment(
    file: File,
    onProgress?: (progress: number) => void,
    collectionId?: string | null,
    workspaceId?: string,
  ): Promise<UploadResponse> {
    return this.uploadFile(file, undefined, undefined, onProgress, true, collectionId, workspaceId);
  },

  /** Durable hierarchy-aware intake; retries use the original key and target. */
  async uploadFolder(
    files: File[],
    manifest: { source_label?: string; files: Array<{ relative_path: string }> },
    idempotencyKey: string,
    options: { collectionId?: string | null; rootFolderId?: string; onProgress?: (progress: number) => void } = {},
  ): Promise<ApiSchema<'VaultFolderImportResponse'>> {
    const wsId = getActiveWorkspaceId();
    if (!wsId) throw new Error('Your account is not ready to upload files.');
    const form = new FormData();
    form.append('manifest', JSON.stringify(manifest));
    files.forEach((file) => form.append('files', file));
    const qs = new URLSearchParams({ workspace_id: wsId });
    if (options.collectionId) qs.set('collection_id', options.collectionId);
    if (options.rootFolderId) qs.set('root_folder_id', options.rootFolderId);
    const result = await upload<ApiSchema<'VaultFolderImportResponse'>>(`/vault/upload/folder?${qs}`, form,
      options.onProgress, { headers: { 'Idempotency-Key': idempotencyKey } });
    if (options.collectionId) eventBus.emit('collection:material_changed', { workspaceId: wsId, collectionId: options.collectionId });
    return result;
  },

  /**
   * Download a file.
   * v4: GET /vault/files/{file_id}/download
   */
  async downloadFile(fileId: string): Promise<Blob> {
    return download(`/vault/files/${fileId}/download`);
  },

  async getSignedUrl(fileId: string, ttl?: number): Promise<ApiSchema<'VaultSignedURLResponse'>> {
    return get<ApiSchema<'VaultSignedURLResponse'>>(
      `/vault/files/${fileId}/signed-url`,
      ttl ? { ttl } : undefined,
      { dedupe: false },
    );
  },

  /**
   * Reindex a failed or unsupported file.
   * v4 April 2026: POST /vault/files/{file_id}/reindex
   * Admin/owner only — regular members receive 403.
   * Resets indexing_status to 'pending' and re‑schedules ingestion.
   */
  async reindexFile(fileId: string): Promise<ApiSchema<'VaultReindexResponse'>> {
    return post<ApiSchema<'VaultReindexResponse'>>(`/vault/files/${fileId}/reindex`, {});
  },

  // =========================================================================
  async getFile(fileId: string): Promise<VaultFile> {
    const response = await get<ApiSchema<'VaultFileDetailResponse'>>(
      `/vault/files/${fileId}`,
      undefined,
      { dedupe: false },
    );
    return mapApiFileToVaultFile(response as Record<string, unknown>);
  },

  async search(
    query: string,
    options: {
      folderId?: string;
      documentType?: string;
      dealId?: string;
      semanticOnly?: boolean;
      limit?: number;
    } = {},
  ): Promise<VaultSearchResponse> {
    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) throw new Error('Your account is not ready to search Vault. Reload the page to try again.');
    return get<VaultSearchResponse>('/vault/search', {
      workspace_id: workspaceId,
      q: query,
      folder_id: options.folderId,
      document_type: options.documentType,
      deal_id: options.dealId,
      semantic_only: options.semanticOnly,
      limit: options.limit,
    }, { dedupe: false });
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
    const wsId = workspaceId ?? getActiveWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    return get<TrashedFile[]>('/vault/trash', params, { dedupe: false });
  },

  async listTrashedFolders(workspaceId?: string): Promise<TrashedFolder[]> {
    const wsId = workspaceId ?? getActiveWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    return get<TrashedFolder[]>('/vault/trash/folders', params, { dedupe: false });
  },

  /**
   * Restore a soft-deleted file from trash back to its original folder.
   * POST /vault/files/{file_id}/restore
   */
  async restoreFile(fileId: string): Promise<ApiSchema<'VaultFileRestoreResponse'>> {
    return post<ApiSchema<'VaultFileRestoreResponse'>>(`/vault/files/${fileId}/restore`);
  },

  async restoreFolder(folderId: string): Promise<ApiSchema<'VaultFolderRestoreResponse'>> {
    return post<ApiSchema<'VaultFolderRestoreResponse'>>(`/vault/folders/${folderId}/restore`);
  },

  /**
   * List historical versions of a file.
   * GET /vault/files/{file_id}/versions
   */
  async listVersions(fileId: string): Promise<VaultFileVersion[]> {
    return get<VaultFileVersion[]>(
      `/vault/files/${fileId}/versions`,
      undefined,
      { dedupe: false },
    );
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

  /**
   * Move a file to a different folder (or to root with `null`).
   * v4 Tranche 4: PATCH /vault/files/{file_id} body: { folder_id: string | null }
   * Unknown folder_id → 404.
   */
  async moveFile(fileId: string, folderId: string | null): Promise<VaultFile> {
    await patch<ApiSchema<'VaultFileMutationResponse'>>(`/vault/files/${fileId}`, {
      folder_id: folderId,
    });
    return this.getFile(fileId);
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
    const wsId = getActiveWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    if (parentId) params.parent_id = parentId;
    if (view) params.view = view;

    const response = await get<ApiSchema<'FolderInfo'>[]>(
      '/vault/folders',
      params,
      { dedupe: false },
    );
    const folders = response.map((folder) => mapApiFolder(folder as Record<string, unknown>));

    return { folders, total: folders.length };
  },

  /**
   * Create a folder.
   * POST /vault/folders  body: { workspace_id, name, parent? }
   */
  async createFolder(request: FolderCreateRequest): Promise<Folder> {
    const wsId = getActiveWorkspaceId();
    const created = await post<ApiSchema<'FolderMutationResponse'>>('/vault/folders', {
      workspace_id: wsId,
      name: request.name,
      parent_id: request.parent_id || undefined,
    });
    return this.getFolder(created.id);
  },

  /**
   * Delete a folder.
   * DELETE /vault/folders/{id}
   */
  async deleteFolder(folderId: string): Promise<void> {
    return del(`/vault/folders/${folderId}`);
  },

  async getFolder(folderId: string): Promise<Folder> {
    const response = await get<ApiSchema<'FolderDetailResponse'>>(
      `/vault/folders/${folderId}`,
      undefined,
      { dedupe: false },
    );
    return mapApiFolder(response as Record<string, unknown>);
  },

  /**
   * Rename a folder.
   * v4 Tranche 4: PATCH /vault/folders/{folder_id} body: { name }
   * Thin wrapper over updateFolder; 409 if another sibling has the same name
   * (case-insensitive).
   */
  async renameFolder(folderId: string, name: string): Promise<Folder> {
    await patch<ApiSchema<'FolderMutationResponse'>>(`/vault/folders/${folderId}`, {
      name,
    });
    return this.getFolder(folderId);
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
    await patch<ApiSchema<'FolderMutationResponse'>>(`/vault/folders/${folderId}`, updates);
    return this.getFolder(folderId);
  },

  /**
   * Move a folder under a new parent (or to root with `null`).
   * v4 Tranche 4: PATCH /vault/folders/{folder_id} body: { parent_id }
   */
  async moveFolder(folderId: string, parentId: string | null): Promise<Folder> {
    return this.updateFolder(folderId, { parent_id: parentId });
  },

};
