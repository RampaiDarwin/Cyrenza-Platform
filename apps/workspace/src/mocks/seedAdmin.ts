/**
 * Mock Seeder — Hydrates the Zustand admin store with generated mock data.
 * 
 * Called once on mount inside the Admin component when mocks are enabled.
 * This bypasses all API calls — the store gets realistic data instantly.
 * 
 * SAFETY: This module is only dynamically imported behind the feature flag.
 */

import {
  generateOrganization,
  generateUsers,
  generateRoles,
  generatePermissions,
  generateGroups,
  generateSSOProviders,
  generateWorkspaces,
  generateAgents,
  generateModels,
  generatePolicies,
  generateConnections,
  generateSharingRules,
  generateSharedLinks,
  generateExportJobs,
  generateScheduledExports,
  generateAnalyticsOverview,
  generateAnalyticsTimeSeries,
  generateAnalyticsAgentUsage,
  generateAnalyticsModelUsage,
  generateAnalyticsUserActivity,
  generateActivityLog,
} from './adminData';
import { useAdminStore } from '@/stores/admin';

/**
 * Seeds the entire admin store with mock data.
 * Replaces all fetch* calls — data is available immediately.
 */
export function seedAdminStore(): void {
  const users = generateUsers(24);
  const groups = generateGroups(users);
  const workspaces = generateWorkspaces(users);

  useAdminStore.setState({
    // Organization
    organization: generateOrganization(),

    // Users
    users,
    usersLoading: false,

    // Roles & Permissions
    roles: generateRoles(),
    permissions: generatePermissions(),
    rolesLoading: false,

    // Groups
    groups,
    groupsLoading: false,

    // SSO
    ssoProviders: generateSSOProviders(),
    ssoLoading: false,

    // Workspaces
    workspaces,
    workspacesLoading: false,

    // Agents
    agents: generateAgents(),
    agentsLoading: false,

    // Models
    models: generateModels(),
    modelsLoading: false,

    // Policies
    policies: generatePolicies(),
    policiesLoading: false,

    // Connections
    connections: generateConnections(),
    connectionsLoading: false,

    // Sharing
    sharingRules: generateSharingRules(),
    sharedLinks: generateSharedLinks(),
    sharingLoading: false,

    // Exports
    exportJobs: generateExportJobs(),
    scheduledExports: generateScheduledExports(),
    exportsLoading: false,

    // Analytics
    analyticsOverview: generateAnalyticsOverview(),
    analyticsTimeSeries: generateAnalyticsTimeSeries(30),
    analyticsAgentUsage: generateAnalyticsAgentUsage(),
    analyticsModelUsage: generateAnalyticsModelUsage(),
    analyticsUserActivity: generateAnalyticsUserActivity(users),
    analyticsPeriod: '30d',
    analyticsLoading: false,

    // Activity Log
    activityLog: generateActivityLog(users),
    activityLoading: false,

    // UI
    isLoading: false,
    isSaving: false,
    error: null,
  });

  console.log(
    '%c🧪 Admin mock data seeded — %d users, %d workspaces, %d agents',
    'color: #f59e0b; font-weight: bold;',
    users.length,
    workspaces.length,
    generateAgents().length,
  );
}

/**
 * Resets and re-seeds with fresh data.
 */
export function resetAdminMocks(): void {
  useAdminStore.getState().reset();
  seedAdminStore();
}
