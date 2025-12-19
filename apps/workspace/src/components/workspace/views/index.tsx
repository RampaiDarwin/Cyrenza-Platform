// Import DefaultView first
import { DefaultView } from './DefaultView';

// Re-export all view components for easier imports
export { AIEmployeesTable } from './AIEmployeesTable';
export { AIEmployeesAnalytics } from './AIEmployeesAnalytics';
export { AIEmployeesSettings } from './AIEmployeesSettings';
export { DefaultView } from './DefaultView';

// Placeholder components for other views - you can expand these later
export const DashboardOverview = ({ viewType }: { viewType?: string }) => (
  <DefaultView module="dashboard" view={viewType} />
);

export const ClientsTable = () => (
  <DefaultView module="clients" view="all-clients" />
);

export const ClientsKanban = () => (
  <DefaultView module="clients" view="client-pipeline" />
);

export const TasksKanban = () => (
  <DefaultView module="tasks" view="task-board" />
);

export const TasksList = () => (
  <DefaultView module="tasks" view="task-list" />
);

export const OperationsWorkflows = () => (
  <DefaultView module="operations" view="workflows" />
);

export const OperationsMonitoring = () => (
  <DefaultView module="operations" view="monitoring" />
);

export const IntegrationsConnected = () => (
  <DefaultView module="integrations" view="connected" />
);

export const AnalyticsPerformance = ({ module, viewType }: { module?: string; viewType?: string }) => (
  <DefaultView module={module || "analytics"} view={viewType} />
);
