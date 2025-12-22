/**
 * Service Layer Barrel Exports
 * Re-exports all services for easy importing throughout the application
 */

// Core API client
export { apiClient } from './api-client';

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
