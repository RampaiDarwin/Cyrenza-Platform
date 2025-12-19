/**
 * Cyrenza Platform API Services
 * Central export file for unified service modules
 */

// Unified Services (NEW)
export { 
  homeService,
  projectsService,
  builderService,
  wikiService,
  settingsService,
  unifiedServices
} from './apiClient';

// Output service (exported separately to avoid circular dependency)
export { outputsService } from './outputs.service';

// Core unified service functions
export { 
  callService, 
  callServiceSafe 
} from './unified-service';

// Core API client
export { apiClient } from './apiClient';

// Types
export type { 
  ServiceName, 
  ServiceRequest, 
  ServiceResponse 
} from './unified-service';

/**
 * Usage Examples:
 * 
 * // Option 1: Use unified services namespace
 * import { unifiedServices } from '@/services';
 * const dashboard = await unifiedServices.home.getDashboard();
 * 
 * // Option 2: Import specific services
 * import { homeService, projectsService } from '@/services';
 * const dashboard = await homeService.getDashboard();
 * const projects = await projectsService.list('workspace_123');
 * 
 * // Option 3: Direct service calls
 * import { callService } from '@/services';
 * const data = await callService('home', 'get_dashboard');
 */
