/**
 * Cyrenza Stores - Unified Barrel Export
 *
 * All Zustand stores for the Cyrenza Platform.
 * Import stores from here for consistent access across the application.
 */

// =============================================================================
// SHARED TYPES
// =============================================================================

export * from './types';

// =============================================================================
// DOMAIN STORES
// =============================================================================

// Auth Store - User authentication, session management
export {
  useAuthStore,
  selectUser,
  selectIsAuthenticated,
  selectCurrentWorkspaceId,
} from './auth';
export type {
  User,
  UserPreferences,
  AuthState,
  AuthActions,
  AuthStore,
} from './auth';

// Chat Store - Conversations, messages, streaming
export {
  useChatStore,
  selectConversation,
  selectCurrentConversation,
  selectConversationMessages,
  selectCurrentMessages,
  selectConversationsList,
  selectIsStreaming,
  selectStreamedContent,
  selectStreamingConversationId,
} from './chat';
export type {
  Message,
  MessageRole,
  MessageStatus,
  MessageMetadata,
  Conversation,
  StreamingState,
  SendMessageRequest,
  ChatState,
  ChatActions,
  ChatStore,
} from './chat';

// Vault Store - Folders, files, uploads
export {
  useVaultStore,
  selectCurrentFolder,
  selectUploadProgress,
} from './vault';
export type {
  VaultFolder,
  VaultFile,
  FileStatus,
  UploadProgress,
  UploadRequest,
  VaultState,
  VaultActions,
  VaultStore,
} from './vault';

// Connections Store - OAuth, integrations
export {
  useConnectionsStore,
  selectConnectionsByProvider,
  selectConnectionsByCategory,
  selectActiveConnections,
  selectHasConnection,
} from './connections';
export type {
  Connection,
  ConnectionProvider,
  ConnectionStatus,
  ConnectionCategory,
  ConnectionsState,
  ConnectionsActions,
  ConnectionsStore,
} from './connections';

// Artifacts Store - AI-generated outputs, versions
export {
  useArtifactsStore,
  selectArtifactsList,
  selectArtifactsByType,
  selectReadyArtifacts,
  selectRecentArtifacts,
} from './artifacts';
export type {
  Artifact,
  ArtifactType,
  ArtifactStatus,
  ArtifactVersion,
  ArtifactsState,
  ArtifactsActions,
  ArtifactsStore,
} from './artifacts';

// Workspaces Store - Workspace management, members, invitations
export {
  useWorkspacesStore,
  selectCurrentWorkspace,
  selectWorkspacesList,
  selectWorkspaceMembers,
} from './workspaces';
export type {
  Workspace,
  WorkspaceSettings,
  WorkspaceMember,
  WorkspacesState,
  WorkspacesActions,
  WorkspacesStore,
} from './workspaces';

// UI Store - Theme, sidebar, panels, modals, navigation, workspace UI
export {
  useUIStore,
  selectTheme,
  selectResolvedTheme,
  selectIsDarkMode,
  selectSidebar,
  selectIsSidebarCollapsed,
  selectPanel,
  selectIsPanelOpen,
  selectModal,
  selectIsModalOpen,
  selectCommandPalette,
  selectIsCommandPaletteOpen,
  selectIsGlobalLoading,
} from './ui';

// Notification Store - Toasts, notifications (extracted from UI store)
export {
  useNotificationStore,
  selectNotifications,
  selectToasts,
} from './ui/notificationStore';
export type {
  Theme,
  ModalType,
  ModalState,
  PanelPosition,
  PanelState,
  SidebarState,
  CommandPaletteState,
  NotificationType,
  Notification,
  Toast,
  UIState,
  UIActions,
  UIStore,
} from './ui';

// =============================================================================
// UI STATE STORES (Client State Only)
// =============================================================================

// =============================================================================
// LEGACY COMPATIBILITY EXPORTS
// =============================================================================

// Theme store alias - useUIStore provides theme functionality
export { useUIStore as useThemeStore } from './ui';

// Workspace alias
export { useWorkspacesStore as useWorkspace } from './workspaces';

// Workspace store alias for DocPanel etc.
export { useUIStore as useWorkspaceStore } from './ui';
