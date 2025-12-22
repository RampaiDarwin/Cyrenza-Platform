/**
 * Cyrenza Stores - Clean Architecture
 * 
 * Global Stores (always loaded):
 * - auth.store: Identity + permissions
 * - workspace.store: Current operating context
 * - ui.store: Visual + transient (theme, modals, AI employees)
 * 
 * Section Stores (loaded per section):
 * - chat.store: Conversations, messages, streaming
 * - records.store: Vault, Artifacts, Encyclopedia, Sources, Connections
 * - settings.store: User settings, profile, notifications, security
 * - import.store: Import workflow pipeline
 * - billing.store: Plan, usage, invoices
 * - files.store: File uploads and management
 * 
 * Mental Model:
 * - Stores = "What is the user doing right now?"
 * - Services = "How do we talk to Cyrenza's brain/backend?"
 * - React Query = "What data do we already know?"
 */

// ============================================================================
// Global Stores
// ============================================================================

export { useAuthStore } from './auth.store';
export { useWorkspaceStore, useWorkspace } from './workspace.store';
export { useUIStore, useThemeStore, useAIEmployeesStore } from './ui.store';

// ============================================================================
// Section Stores
// ============================================================================

export { useChatStore } from './chat.store';
export { useRecordsStore } from './records.store';
export { useSettingsStore } from './settings.store';
export { useFilesStore, useFileManagement } from './files.store';
export { useBillingStore } from './billing.store';
export { useImportStore } from './import.store';

// ============================================================================
// Type Exports
// ============================================================================

export type { Conversation, Message } from './chat.store';
export type { 
  VaultFolder, 
  VaultFile, 
  Source, 
  EncyclopediaArticle, 
  Artifact, 
  Connection,
  RecordsTab 
} from './records.store';
export type { UserProfile, NotificationSettings, SecuritySettings } from './settings.store';
export type { UploadedFile } from './files.store';
