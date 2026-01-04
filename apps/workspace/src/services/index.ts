/**
 * Service Layer Barrel Exports
 * Re-exports all services for easy importing throughout the application
 */

// Core API client
export { apiClient, ApiError } from './api-client';

// Services
export { agentService, type AgentExecutionStatus } from './agent.service';
export { chatService } from './chat.service';
export { vaultService } from './vault.service';
export { artifactsService } from './artifacts.service';
export { encyclopediaService } from './encyclopedia.service';
export { sourcesService } from './sources.service';
export { connectionsService } from './connections.service';
export { settingsService } from './settings.service';
export { importService } from './import.service';
export { billingService } from './billing.service';
export { workspaceService } from './workspace.service';
export { modelsService } from './models.service';

// Type re-exports - only export types that are explicitly exported from their modules
export type {
  AgentDefinition,
} from './agent.service';

export type {
  VaultFile,
} from './vault.service';

export type {
  Artifact,
  ArtifactVersion,
} from './artifacts.service';

export type {
  EncyclopediaEntry,
} from './encyclopedia.service';

export type {
  Source,
} from './sources.service';

export type {
  Connection,
} from './connections.service';

export type {
  UsageSummary,
  UsageBreakdown,
  Subscription,
  Invoice,
} from './billing.service';

export type {
  Workspace,
  WorkspaceMember,
} from './workspace.service';

export type {
  Model,
} from './models.service';
