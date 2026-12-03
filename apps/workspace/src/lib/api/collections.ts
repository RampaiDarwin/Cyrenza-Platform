import { del, get, patch, post, put } from './client';
import type { ApiSchema } from './contract';

export type Collection = ApiSchema<'CollectionOut'>;
export type CollectionCreate = ApiSchema<'CollectionCreate'>;
export type CollectionFiles = ApiSchema<'CollectionFilesOut'>;
export type CollectionResult = ApiSchema<'CollectionResultOut'>;
export type CollectionResultsPage = ApiSchema<'CollectionResultsPage'>;
export type CollectionSelection = ApiSchema<'CollectionSelectionOut'>;

/** A private continuity boundary, not a Deal or a user-managed workspace. */
export const collectionsApi = {
  list: (workspaceId: string, signal?: AbortSignal, includeArchived = false) => get<Collection[]>('/collections', { workspace_id: workspaceId, include_archived: includeArchived }, { signal, dedupe: false }),
  selection: (workspaceId: string, signal?: AbortSignal) => get<CollectionSelection>('/collections/selection', { workspace_id: workspaceId }, { signal, dedupe: false }),
  select: (workspaceId: string, collectionId: string | null) => put<CollectionSelection>('/collections/selection', { workspace_id: workspaceId, collection_id: collectionId }),
  get: (id: string, signal?: AbortSignal) => get<Collection>(`/collections/${encodeURIComponent(id)}`, undefined, { signal, dedupe: false }),
  rename: (id: string, name: string) => patch<Collection>(`/collections/${encodeURIComponent(id)}`, { name }),
  archive: (id: string) => post<Collection>(`/collections/${encodeURIComponent(id)}/archive`),
  restore: (id: string) => post<Collection>(`/collections/${encodeURIComponent(id)}/restore`),
  removeEmpty: (id: string) => del(`/collections/${encodeURIComponent(id)}`),
  create: (input: CollectionCreate) =>
    post<Collection>('/collections', input),
  files: (id: string, signal?: AbortSignal) => get<CollectionFiles>(`/collections/${encodeURIComponent(id)}/files`, undefined, { signal, dedupe: false }),
  addFiles: (id: string, fileIds: string[]) =>
    post<CollectionFiles>(`/collections/${encodeURIComponent(id)}/files`, { file_ids: fileIds }),
  results: (id: string, limit = 50, signal?: AbortSignal, cursor?: string) => get<CollectionResultsPage>(`/collections/${encodeURIComponent(id)}/results`, { limit, ...(cursor ? { cursor } : {}) }, { signal, dedupe: false }),
};
