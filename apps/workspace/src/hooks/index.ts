/**
 * Cyrenza React Query Hooks
 * 
 * Unified export for all data fetching hooks.
 * 
 * @example
 * import { useVaultFiles } from '@/hooks';
 * 
 * const { data: files } = useVaultFiles(folderId);
 */

// =============================================================================
// VAULT
// =============================================================================

export {
  vaultKeys,
  useVaultFiles,
  useVaultFile,
  useFileProcessingStatus,
  useVaultFolders,
  useVaultFolder,
  useFolderContents,
  useUploadFile,
  useDeleteFile,
  useMoveFile,
  useCreateFolder,
  useRenameFolder,
  useDeleteFolder,
} from './useVault';

// =============================================================================
// WORKSPACES
// =============================================================================

export {
  workspaceKeys,
  useWorkspaces,
  useWorkspace,
  useWorkspaceMembers,
  useCreateWorkspace,
  useUpdateWorkspace,
  useArchiveWorkspace,
  useRestoreWorkspace,
  useTransferWorkspaceOwnership,
  useAddWorkspaceMember,
  useUpdateWorkspaceMember,
  useRemoveWorkspaceMember,
} from './useWorkspaces';

// =============================================================================
// CHAT CONVERSATIONS
// =============================================================================

export {
  conversationKeys,
  useChatConversations,
  useFlatConversations,
} from './useChatConversations';

// =============================================================================
// API HOOKS (Auth0 Compatible)
// =============================================================================

export {
  useApi,
  useMutation,
  useLazyApi,
} from './useApi';
