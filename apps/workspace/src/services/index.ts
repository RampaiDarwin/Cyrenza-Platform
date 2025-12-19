/**
 * Service Layer Barrel Exports
 * Re-exports all services for easy importing throughout the application
 */

// Core API client
export { api, apiRequest, type ApiResponse, type ApiRequestOptions } from './apiClient';

// Unified service client
export { unifiedServiceClient, type ServiceName, type ServiceRequest, type ServiceResponse } from './unified-service';

// Chat API (Separate REST API - NOT unified service pattern)
export { chatAPI, type ChatMessage, type Conversation, type SendMessageRequest, type SendMessageResponse } from './chat.service';

// Airtable Integration API (Separate REST API)
export { airtableAPI } from './airtable.service';
export type { 
  AirtableOAuthUrlResponse, 
  AirtableOAuthCallbackResponse,
  AirtableBase,
  AirtableTable,
  AirtableField,
  AirtableRecord,
  AirtableBasesResponse,
  AirtableSchemaResponse,
  AirtableRecordsResponse,
  CreateRecordRequest,
  UpdateRecordRequest,
  DeleteRecordRequest
} from './airtable.service';

// Individual service instances (Unified Service Pattern)
export { homeService } from './home.service';
export { projectsService } from './projects.service';
export { builderService } from './builder.service';
export { wikiService } from './wiki.service';
export { settingsService } from './settings.service';
export { agentsService } from './agents.service';
export { insightsService } from './insights.service';
export { workspaceService } from './workspace.service';
export { multiAgentService } from './multi-agent.service';
export { ensembleService } from './ensemble.service';

// Export types from new services
export type { 
  MultiAgentWorkflow, 
  WorkflowExecution, 
  AgentRole, 
  CoordinationStrategy 
} from './multi-agent.service';
export type { 
  Ensemble, 
  EnsembleExecution, 
  EnsembleAgent, 
  EnsembleType 
} from './ensemble.service';

// Legacy exports (deprecated - kept for backward compatibility)
export { default as apiClient } from './apiClient';
export { default as unifiedServices } from './unified-service';
