/** Read-only resolution of the account's private storage boundary. */
import { get } from './client';
import type { ApiSchema } from './contract';

export type WorkspaceResponse = ApiSchema<'WorkspaceResponse'>;
export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type WorkspaceSettings = WorkspaceResponse['settings'];
export interface WorkspaceListResponse {
  workspaces: WorkspaceResponse[];
  total: number;
}
export const workspacesApi = {
  async list(): Promise<WorkspaceListResponse> {
    const workspaces = await get<WorkspaceResponse[]>('/workspaces');
    return { workspaces, total: workspaces.length };
  },
  async get(workspaceId: string): Promise<WorkspaceResponse> {
    return get<WorkspaceResponse>(`/workspaces/${workspaceId}`);
  },
};
