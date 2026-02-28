/**
 * Mock Data Generators for Workspace Admin Page
 * 
 * Generates realistic data matching the Zustand admin store types exactly.
 * Uses @faker-js/faker with a fixed seed for deterministic output.
 * 
 * SAFETY: This file is only imported behind the NEXT_PUBLIC_ENABLE_MOCKS flag.
 */

import { faker } from '@faker-js/faker';
import type {
  OrganizationProfile,
  AdminUser,
  UserRole,
  UserStatus,
  Role,
  Permission,
  Group,
  SSOProvider,
  AdminWorkspace,
  AdminAgent,
  AgentIndustry,
  AdminModel,
  ModelProvider,
  AdminPolicy,
  PolicyType,
  AdminConnection,
  ConnectionCategory,
  SharingRule,
  SharedLink,
  ExportJob,
  ScheduledExport,
  AnalyticsOverview,
  AnalyticsDataPoint,
  AnalyticsAgentUsage,
  AnalyticsModelUsage,
  AnalyticsUserActivity,
  ActivityLogEntry,
  ActivityCategory,
  ActivitySeverity,
} from '@/stores/admin/types';

// ─── Seed for deterministic data ────────────────────────
faker.seed(42);

// ═════════════════════════════════════════════════════════
// ORGANIZATION
// ═════════════════════════════════════════════════════════

export function generateOrganization(): OrganizationProfile {
  return {
    id: 'org_acme_001',
    name: 'Acme Corp',
    logo_url: undefined,
    branding: {
      primary_color: '#000000',
      secondary_color: '#737373',
      accent_color: '#525252',
    },
    settings: {
      allow_member_workspace_creation: true,
    },
    custom_domain: 'app.acmecorp.com',
    created_at: '2024-03-15T10:00:00Z',
    updated_at: '2026-02-20T14:30:00Z',
  };
}

// ═════════════════════════════════════════════════════════
// USERS
// ═════════════════════════════════════════════════════════

const ROLES: UserRole[] = ['owner', 'admin', 'member', 'viewer'];
const STATUSES: UserStatus[] = ['active', 'pending', 'suspended'];

export function generateUsers(count: number = 24): AdminUser[] {
  faker.seed(100);

  return Array.from({ length: count }, (_, i) => {
    const first = faker.person.firstName();
    const last = faker.person.lastName();

    return {
      id: faker.string.uuid(),
      email: faker.internet.email({ firstName: first, lastName: last }).toLowerCase(),
      name: `${first} ${last}`,
      avatar_url: undefined,
      role: i === 0 ? 'owner' : i < 3 ? 'admin' : faker.helpers.arrayElement(ROLES.slice(2)),
      status: faker.helpers.weightedArrayElement([
        { value: 'active' as UserStatus, weight: 0.8 },
        { value: 'pending' as UserStatus, weight: 0.15 },
        { value: 'suspended' as UserStatus, weight: 0.05 },
      ]),
      last_active: faker.date.recent({ days: 14 }).toISOString(),
      created_at: faker.date.between({ from: '2024-06-01', to: '2026-02-20' }).toISOString(),
      invited_by: i === 0 ? undefined : faker.person.fullName(),
    };
  });
}

// ═════════════════════════════════════════════════════════
// ROLES & PERMISSIONS
// ═════════════════════════════════════════════════════════

export function generatePermissions(): Permission[] {
  const categories: Permission['category'][] = ['workspace', 'vault', 'records', 'agents', 'settings', 'billing'];
  const actions = ['view', 'create', 'edit', 'delete', 'manage'];

  return categories.flatMap((cat) =>
    actions.map((action) => ({
      id: `${cat}.${action}`,
      name: `${action.charAt(0).toUpperCase() + action.slice(1)} ${cat}`,
      description: `${action} access to ${cat} resources`,
      category: cat,
    })),
  );
}

export function generateRoles(): Role[] {
  const permissions = generatePermissions();
  const allPermIds = permissions.map((p) => p.id);

  return [
    {
      id: 'role_owner',
      name: 'Owner',
      description: 'Full organization control',
      permissions: allPermIds,
      is_system: true,
      user_count: 1,
      created_at: '2024-03-15T10:00:00Z',
      updated_at: '2024-03-15T10:00:00Z',
    },
    {
      id: 'role_admin',
      name: 'Admin',
      description: 'Manage users, workspaces, and settings',
      permissions: allPermIds.filter((p) => !p.includes('billing.delete')),
      is_system: true,
      user_count: 3,
      created_at: '2024-03-15T10:00:00Z',
      updated_at: '2024-03-15T10:00:00Z',
    },
    {
      id: 'role_member',
      name: 'Member',
      description: 'Standard workspace access',
      permissions: allPermIds.filter((p) => p.includes('view') || p.includes('create') || p.includes('edit')),
      is_system: true,
      user_count: 15,
      created_at: '2024-03-15T10:00:00Z',
      updated_at: '2024-03-15T10:00:00Z',
    },
    {
      id: 'role_viewer',
      name: 'Viewer',
      description: 'Read-only access',
      permissions: allPermIds.filter((p) => p.includes('view')),
      is_system: true,
      user_count: 5,
      created_at: '2024-03-15T10:00:00Z',
      updated_at: '2024-03-15T10:00:00Z',
    },
    {
      id: 'role_analyst',
      name: 'Analyst',
      description: 'Custom role for data analysts',
      permissions: ['workspace.view', 'records.view', 'records.create', 'agents.view', 'agents.create'],
      is_system: false,
      user_count: 4,
      created_at: '2025-01-10T09:00:00Z',
      updated_at: '2025-08-22T11:30:00Z',
    },
  ];
}

// ═════════════════════════════════════════════════════════
// GROUPS
// ═════════════════════════════════════════════════════════

export function generateGroups(users: AdminUser[]): Group[] {
  faker.seed(200);
  const userIds = users.map((u) => u.id);

  return [
    {
      id: faker.string.uuid(),
      name: 'Engineering',
      description: 'Product and platform engineering team',
      member_ids: userIds.slice(0, 8),
      created_at: '2024-06-01T10:00:00Z',
      updated_at: '2025-11-15T14:00:00Z',
    },
    {
      id: faker.string.uuid(),
      name: 'Finance & Legal',
      description: 'Financial analysts and legal compliance',
      member_ids: userIds.slice(4, 12),
      created_at: '2024-07-20T10:00:00Z',
      updated_at: '2025-12-01T09:00:00Z',
    },
    {
      id: faker.string.uuid(),
      name: 'Marketing',
      description: 'Marketing and growth team',
      member_ids: userIds.slice(10, 16),
      created_at: '2024-09-05T10:00:00Z',
      updated_at: '2026-01-10T16:00:00Z',
    },
    {
      id: faker.string.uuid(),
      name: 'Executive',
      description: 'C-suite and leadership',
      member_ids: userIds.slice(0, 4),
      created_at: '2024-03-15T10:00:00Z',
      updated_at: '2025-10-01T08:00:00Z',
    },
  ];
}

// ═════════════════════════════════════════════════════════
// SSO PROVIDERS
// ═════════════════════════════════════════════════════════

export function generateSSOProviders(): SSOProvider[] {
  return [
    {
      id: 'sso_okta_001',
      name: 'Okta (Production)',
      type: 'okta',
      status: 'active',
      domain: 'cyrenza.okta.com',
      client_id: 'okta_client_***',
      auto_provision: true,
      default_role: 'member',
      user_count: 18,
      last_login: faker.date.recent({ days: 1 }).toISOString(),
      created_at: '2024-08-01T10:00:00Z',
      updated_at: '2025-12-15T14:00:00Z',
    },
    {
      id: 'sso_google_001',
      name: 'Google Workspace',
      type: 'google',
      status: 'active',
      domain: 'cyrenza.com',
      client_id: 'google_client_***',
      auto_provision: false,
      default_role: 'viewer',
      user_count: 8,
      last_login: faker.date.recent({ days: 3 }).toISOString(),
      created_at: '2024-10-15T10:00:00Z',
      updated_at: '2026-01-05T11:00:00Z',
    },
    {
      id: 'sso_saml_001',
      name: 'SAML (Staging)',
      type: 'saml',
      status: 'inactive',
      domain: 'staging.cyrenza.com',
      metadata_url: 'https://staging.cyrenza.com/saml/metadata',
      auto_provision: false,
      default_role: 'viewer',
      user_count: 0,
      created_at: '2025-06-20T10:00:00Z',
      updated_at: '2025-06-20T10:00:00Z',
    },
  ];
}

// ═════════════════════════════════════════════════════════
// WORKSPACES
// ═════════════════════════════════════════════════════════

export function generateWorkspaces(users: AdminUser[]): AdminWorkspace[] {
  faker.seed(300);

  const names = [
    'General',
    'Product Development',
    'Client Onboarding',
    'Q1 2026 Strategy',
    'Legal Review',
    'Marketing Campaigns',
    'Financial Modeling',
    'Insurance Claims AI',
    'CRE Portfolio Analysis',
    'Consulting Playbooks',
  ];

  return names.map((name, i) => ({
    id: faker.string.uuid(),
    name,
    description: faker.company.catchPhrase(),
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    status: (i < 8 ? 'active' : 'archived') as AdminWorkspace['status'],
    owner_id: users[i % users.length].id,
    owner_email: users[i % users.length].email,
    shared: i < 7,
    member_count: faker.number.int({ min: 1, max: 12 }),
    document_count: faker.number.int({ min: 0, max: 85 }),
    artifact_count: faker.number.int({ min: 0, max: 40 }),
    storage_used: faker.number.int({ min: 10_000_000, max: 5_000_000_000 }),
    storage_limit: 10 * 1024 * 1024 * 1024,
    created_at: faker.date.between({ from: '2024-06-01', to: '2026-01-15' }).toISOString(),
    updated_at: faker.date.recent({ days: 30 }).toISOString(),
    last_activity: faker.date.recent({ days: 7 }).toISOString(),
  }));
}

// ═════════════════════════════════════════════════════════
// AGENTS
// ═════════════════════════════════════════════════════════

const INDUSTRIES: AgentIndustry[] = [
  'Business', 'Consulting', 'Finance', 'Insurance',
  'Residential Real Estate', 'Commercial Real Estate', 'Legal', 'Marketing',
];

export function generateAgents(): AdminAgent[] {
  faker.seed(400);

  const agentNames = [
    'Cy Strategy & Planning Agent',
    'Cy Financial Analysis Agent',
    'Cy Document Processing Agent',
    'Cy Risk Assessment Agent',
    'Cy Compliance & Audit Agent',
    'Cy Market Research Agent',
    'Cy Contract Review Agent',
    'Cy Investment Analysis Agent',
    'Cy Claims Processing Agent',
    'Cy Property Valuation Agent',
    'Cy Client Onboarding Agent',
    'Cy Content & Copy Agent',
    'Cy Tax Advisory Agent',
    'Cy Lease Analysis Agent',
    'Cy Due Diligence Agent',
    'Cy Underwriting Agent',
  ];

  return agentNames.map((name, i) => ({
    id: i + 1,
    name,
    industry: INDUSTRIES[i % INDUSTRIES.length],
    description: faker.company.catchPhrase(),
    status: faker.helpers.weightedArrayElement([
      { value: 'active' as const, weight: 0.8 },
      { value: 'inactive' as const, weight: 0.15 },
      { value: 'maintenance' as const, weight: 0.05 },
    ]),
    usage_count: faker.number.int({ min: 50, max: 12000 }),
    last_used: faker.date.recent({ days: 7 }).toISOString(),
    created_at: faker.date.between({ from: '2024-06-01', to: '2025-06-01' }).toISOString(),
    updated_at: faker.date.recent({ days: 30 }).toISOString(),
  }));
}

// ═════════════════════════════════════════════════════════
// MODELS
// ═════════════════════════════════════════════════════════

export function generateModels(): AdminModel[] {
  return [
    {
      id: 'model_gpt4o', name: 'GPT-4o', display_name: 'GPT-4o',
      provider: 'OpenAI', model_id: 'gpt-4o', status: 'enabled',
      context_window: 128000, max_output_tokens: 16384,
      cost_per_1k_input: 0.005, cost_per_1k_output: 0.015,
      usage_count: 8420, total_tokens_used: 24_500_000, is_default: true,
      capabilities: ['chat', 'vision', 'function_calling'],
      created_at: '2024-05-01T00:00:00Z', updated_at: '2026-02-01T00:00:00Z',
    },
    {
      id: 'model_claude4', name: 'Claude Opus 4', display_name: 'Claude Opus 4',
      provider: 'Anthropic', model_id: 'claude-opus-4-20250514', status: 'enabled',
      context_window: 200000, max_output_tokens: 32768,
      cost_per_1k_input: 0.015, cost_per_1k_output: 0.075,
      usage_count: 5210, total_tokens_used: 18_200_000, is_default: false,
      capabilities: ['chat', 'vision', 'function_calling', 'extended_thinking'],
      created_at: '2025-05-01T00:00:00Z', updated_at: '2026-02-01T00:00:00Z',
    },
    {
      id: 'model_gemini2', name: 'Gemini 2.0 Flash', display_name: 'Gemini 2.0 Flash',
      provider: 'Google', model_id: 'gemini-2.0-flash', status: 'enabled',
      context_window: 1000000, max_output_tokens: 8192,
      cost_per_1k_input: 0.00035, cost_per_1k_output: 0.0015,
      usage_count: 3100, total_tokens_used: 9_800_000, is_default: false,
      capabilities: ['chat', 'vision'],
      created_at: '2025-01-01T00:00:00Z', updated_at: '2026-01-15T00:00:00Z',
    },
    {
      id: 'model_grok3', name: 'Grok 3', display_name: 'Grok 3',
      provider: 'xAI', model_id: 'grok-3', status: 'disabled',
      context_window: 131072, max_output_tokens: 16384,
      cost_per_1k_input: 0.003, cost_per_1k_output: 0.015,
      usage_count: 420, total_tokens_used: 1_200_000, is_default: false,
      capabilities: ['chat', 'function_calling'],
      created_at: '2025-03-01T00:00:00Z', updated_at: '2025-12-20T00:00:00Z',
    },
    {
      id: 'model_mistral', name: 'Mistral Large', display_name: 'Mistral Large',
      provider: 'Mistral', model_id: 'mistral-large-latest', status: 'enabled',
      context_window: 128000, max_output_tokens: 8192,
      cost_per_1k_input: 0.002, cost_per_1k_output: 0.006,
      usage_count: 1800, total_tokens_used: 5_400_000, is_default: false,
      capabilities: ['chat', 'function_calling'],
      created_at: '2025-02-01T00:00:00Z', updated_at: '2026-01-10T00:00:00Z',
    },
  ];
}

// ═════════════════════════════════════════════════════════
// POLICIES
// ═════════════════════════════════════════════════════════

export function generatePolicies(): AdminPolicy[] {
  faker.seed(500);

  const policyDefs: { name: string; type: PolicyType; desc: string; content: string }[] = [
    { name: 'Data Retention Policy', type: 'standard', desc: 'Governs how long data is retained', content: 'All conversation data shall be retained for 90 days. Artifacts persist until manually deleted.' },
    { name: 'PII Handling Guideline', type: 'guideline', desc: 'Rules for handling personally identifiable information', content: 'AI agents must not store PII in conversation logs. All PII must be masked before storage.' },
    { name: 'Model Usage Limits', type: 'rule', desc: 'Token limits per user per day', content: 'Each user is limited to 500,000 tokens per day across all models. Exceeding triggers a soft warning.' },
    { name: 'Compliance Reporting', type: 'procedure', desc: 'How compliance reports are generated', content: 'Weekly compliance reports are auto-generated every Monday and sent to the compliance team.' },
    { name: 'External Sharing Policy', type: 'rule', desc: 'Controls on sharing outside the organization', content: 'External sharing requires admin approval. Public links expire after 7 days.' },
  ];

  return policyDefs.map((def) => ({
    id: faker.string.uuid(),
    name: def.name,
    description: def.desc,
    type: def.type,
    content: def.content,
    scope: { agents: ['all'], industries: ['all'] },
    enabled: true,
    created_by: 'System',
    created_at: faker.date.between({ from: '2024-06-01', to: '2025-06-01' }).toISOString(),
    updated_at: faker.date.recent({ days: 60 }).toISOString(),
  }));
}

// ═════════════════════════════════════════════════════════
// CONNECTIONS
// ═════════════════════════════════════════════════════════

export function generateConnections(): AdminConnection[] {
  const connections: Omit<AdminConnection, 'id'>[] = [
    // Google products
    { name: 'Google Drive', description: 'Cloud file storage & collaboration', category: 'storage', logo: '/Logos/drive.svg', status: 'connected', connected_by: 'Admin', connected_at: '2024-09-01T10:00:00Z', last_sync: faker.date.recent({ days: 1 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'Gmail', description: 'Email communication', category: 'communication', logo: '/Logos/gmail.svg', status: 'connected', connected_by: 'Admin', connected_at: '2024-09-01T10:00:00Z', last_sync: faker.date.recent({ days: 1 }).toISOString(), permissions: ['read', 'send'] },
    // Microsoft products (broken down)
    { name: 'SharePoint', description: 'Document management & collaboration', category: 'productivity', logo: '/Logos/microsoft-sharepoint.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 2 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'Microsoft Teams', description: 'Team communication & meetings', category: 'communication', logo: '/Logos/microsoft-teams.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 1 }).toISOString(), permissions: ['read', 'send'] },
    { name: 'Outlook', description: 'Email & calendar', category: 'communication', logo: '/Logos/microsoft-outlook.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 1 }).toISOString(), permissions: ['read', 'send'] },
    { name: 'OneDrive', description: 'Cloud file storage', category: 'storage', logo: '/Logos/microsoft-onedrive.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 2 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'Excel', description: 'Spreadsheets & data analysis', category: 'productivity', logo: '/Logos/microsoft-excel.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 3 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'Word', description: 'Document creation', category: 'productivity', logo: '/Logos/microsoft-word.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-01-20T10:00:00Z', last_sync: faker.date.recent({ days: 3 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'PowerPoint', description: 'Presentations', category: 'productivity', logo: '/Logos/microsoft-powerpoint.svg', status: 'disconnected', permissions: ['read'] },
    // Other
    { name: 'Salesforce', description: 'CRM platform', category: 'crm', logo: '/Logos/salesforce.svg', status: 'connected', connected_by: 'Admin', connected_at: '2025-03-10T10:00:00Z', last_sync: faker.date.recent({ days: 1 }).toISOString(), permissions: ['read', 'write'] },
    { name: 'Dropbox', description: 'Cloud storage & sharing', category: 'storage', logo: '/Logos/dropbox.svg', status: 'disconnected', permissions: ['read', 'write'] },
  ];

  return connections.map((c) => ({ ...c, id: faker.string.uuid() }));
}

// ═════════════════════════════════════════════════════════
// SHARING
// ═════════════════════════════════════════════════════════

export function generateSharingRules(): SharingRule[] {
  faker.seed(600);

  return [
    { id: faker.string.uuid(), name: 'Default workspace sharing', description: 'Workspaces are team-visible by default', resource_type: 'workspace', visibility: 'team', allow_external: false, require_approval: false, enabled: true, created_at: '2024-06-01T10:00:00Z', updated_at: '2025-11-20T10:00:00Z' },
    { id: faker.string.uuid(), name: 'Artifact external sharing', description: 'Artifacts can be shared externally with approval', resource_type: 'artifact', visibility: 'organization', allow_external: true, require_approval: true, expire_after_days: 30, enabled: true, created_at: '2024-09-15T10:00:00Z', updated_at: '2026-01-05T10:00:00Z' },
    { id: faker.string.uuid(), name: 'Conversation privacy', description: 'Conversations are private by default', resource_type: 'conversation', visibility: 'private', allow_external: false, require_approval: false, enabled: true, created_at: '2024-06-01T10:00:00Z', updated_at: '2024-06-01T10:00:00Z' },
  ];
}

export function generateSharedLinks(): SharedLink[] {
  faker.seed(610);

  return Array.from({ length: 6 }, () => ({
    id: faker.string.uuid(),
    resource_id: faker.string.uuid(),
    resource_type: faker.helpers.arrayElement(['artifact', 'workspace', 'conversation'] as const),
    resource_name: faker.commerce.productName(),
    visibility: faker.helpers.arrayElement(['team', 'organization'] as const),
    created_by: faker.person.fullName(),
    created_at: faker.date.recent({ days: 30 }).toISOString(),
    expires_at: faker.date.soon({ days: 30 }).toISOString(),
    access_count: faker.number.int({ min: 0, max: 50 }),
    last_accessed: faker.date.recent({ days: 5 }).toISOString(),
    is_active: faker.datatype.boolean({ probability: 0.8 }),
  }));
}

// ═════════════════════════════════════════════════════════
// EXPORTS
// ═════════════════════════════════════════════════════════

export function generateExportJobs(): ExportJob[] {
  faker.seed(700);

  return [
    { id: faker.string.uuid(), name: 'All conversations export', data_type: 'conversations', format: 'json', status: 'completed', file_url: '#', file_size: 2_500_000, created_by: 'Admin', created_at: faker.date.recent({ days: 3 }).toISOString(), completed_at: faker.date.recent({ days: 3 }).toISOString() },
    { id: faker.string.uuid(), name: 'User activity report', data_type: 'activity', format: 'csv', status: 'completed', file_url: '#', file_size: 450_000, created_by: 'Admin', created_at: faker.date.recent({ days: 7 }).toISOString(), completed_at: faker.date.recent({ days: 7 }).toISOString() },
    { id: faker.string.uuid(), name: 'Analytics Q4 2025', data_type: 'analytics', format: 'xlsx', status: 'processing', created_by: 'Admin', created_at: faker.date.recent({ days: 1 }).toISOString() },
  ];
}

export function generateScheduledExports(): ScheduledExport[] {
  faker.seed(710);

  return [
    { id: faker.string.uuid(), name: 'Weekly user report', data_type: 'users', format: 'csv', frequency: 'weekly', enabled: true, recipients: ['admin@cyrenza.com'], last_run: faker.date.recent({ days: 7 }).toISOString(), next_run: faker.date.soon({ days: 7 }).toISOString(), created_by: 'Admin', created_at: '2025-06-01T10:00:00Z' },
    { id: faker.string.uuid(), name: 'Monthly analytics', data_type: 'analytics', format: 'xlsx', frequency: 'monthly', enabled: true, recipients: ['admin@cyrenza.com', 'cfo@cyrenza.com'], last_run: faker.date.recent({ days: 30 }).toISOString(), next_run: faker.date.soon({ days: 30 }).toISOString(), created_by: 'Admin', created_at: '2025-09-01T10:00:00Z' },
  ];
}

// ═════════════════════════════════════════════════════════
// ANALYTICS
// ═════════════════════════════════════════════════════════

export function generateAnalyticsOverview(): AnalyticsOverview {
  return {
    total_conversations: 12_840,
    conversations_change: 14.2,
    total_tokens: 156_000_000,
    tokens_change: 8.7,
    active_users: 19,
    users_change: 5.3,
    total_cost: 4_280.50,
    cost_change: -2.1,
    avg_response_time: 1.8,
    response_time_change: -12.5,
    artifacts_created: 1_420,
    artifacts_change: 22.8,
  };
}

export function generateAnalyticsTimeSeries(days: number = 30): AnalyticsDataPoint[] {
  faker.seed(800);

  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return {
      date: d.toISOString().slice(0, 10),
      value: faker.number.int({ min: 200, max: 800 }),
    };
  });
}

export function generateAnalyticsAgentUsage(): AnalyticsAgentUsage[] {
  faker.seed(810);

  return [
    { agent_id: 1, agent_name: 'Cy Financial Analysis Agent', industry: 'Finance', conversations: 3200, tokens_used: 42_000_000, avg_rating: 4.6 },
    { agent_id: 2, agent_name: 'Cy Document Processing Agent', industry: 'Business', conversations: 2800, tokens_used: 35_000_000, avg_rating: 4.4 },
    { agent_id: 3, agent_name: 'Cy Contract Review Agent', industry: 'Legal', conversations: 2100, tokens_used: 28_000_000, avg_rating: 4.7 },
    { agent_id: 4, agent_name: 'Cy Risk Assessment Agent', industry: 'Insurance', conversations: 1600, tokens_used: 20_000_000, avg_rating: 4.3 },
    { agent_id: 5, agent_name: 'Cy Market Research Agent', industry: 'Marketing', conversations: 1400, tokens_used: 16_000_000, avg_rating: 4.5 },
    { agent_id: 6, agent_name: 'Cy Property Valuation Agent', industry: 'Commercial Real Estate', conversations: 980, tokens_used: 12_000_000, avg_rating: 4.2 },
  ];
}

export function generateAnalyticsModelUsage(): AnalyticsModelUsage[] {
  return [
    { model_id: 'model_gpt4o', model_name: 'GPT-4o', provider: 'OpenAI', requests: 8420, tokens_input: 12_000_000, tokens_output: 12_500_000, cost: 1_950.00 },
    { model_id: 'model_claude4', model_name: 'Claude Opus 4', provider: 'Anthropic', requests: 5210, tokens_input: 8_000_000, tokens_output: 10_200_000, cost: 1_620.00 },
    { model_id: 'model_gemini2', model_name: 'Gemini 2.0 Flash', provider: 'Google', requests: 3100, tokens_input: 5_000_000, tokens_output: 4_800_000, cost: 380.00 },
    { model_id: 'model_mistral', model_name: 'Mistral Large', provider: 'Mistral', requests: 1800, tokens_input: 2_800_000, tokens_output: 2_600_000, cost: 330.50 },
  ];
}

export function generateAnalyticsUserActivity(users: AdminUser[]): AnalyticsUserActivity[] {
  faker.seed(820);

  return users.slice(0, 10).map((u) => ({
    user_id: u.id,
    user_name: u.name,
    conversations: faker.number.int({ min: 20, max: 500 }),
    tokens_used: faker.number.int({ min: 100_000, max: 5_000_000 }),
    last_active: u.last_active || faker.date.recent({ days: 7 }).toISOString(),
  }));
}

// ═════════════════════════════════════════════════════════
// ACTIVITY LOG
// ═════════════════════════════════════════════════════════

export function generateActivityLog(users: AdminUser[]): ActivityLogEntry[] {
  faker.seed(900);

  const templates: { action: string; desc: (name: string) => string; category: ActivityCategory; severity: ActivitySeverity }[] = [
    { action: 'user.login', desc: (n) => `${n} logged in`, category: 'user', severity: 'info' },
    { action: 'user.invited', desc: (n) => `${n} was invited to the organization`, category: 'user', severity: 'info' },
    { action: 'workspace.created', desc: (n) => `${n} created a new workspace`, category: 'user', severity: 'info' },
    { action: 'agent.toggled', desc: (n) => `${n} toggled an agent status`, category: 'system', severity: 'info' },
    { action: 'policy.updated', desc: (n) => `${n} updated a governance policy`, category: 'security', severity: 'warning' },
    { action: 'export.completed', desc: () => `Scheduled export completed`, category: 'system', severity: 'info' },
    { action: 'sso.login_failed', desc: (n) => `SSO login failed for ${n}`, category: 'security', severity: 'error' },
    { action: 'billing.invoice_paid', desc: () => `Monthly invoice paid successfully`, category: 'billing', severity: 'info' },
    { action: 'model.rate_limited', desc: () => `GPT-4o rate limit reached`, category: 'system', severity: 'warning' },
    { action: 'security.mfa_enabled', desc: (n) => `${n} enabled MFA`, category: 'security', severity: 'info' },
  ];

  return Array.from({ length: 40 }, () => {
    const user = faker.helpers.arrayElement(users);
    const template = faker.helpers.arrayElement(templates);

    return {
      id: faker.string.uuid(),
      category: template.category,
      severity: template.severity,
      action: template.action,
      description: template.desc(user.name),
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      ip_address: faker.internet.ipv4(),
      created_at: faker.date.recent({ days: 14 }).toISOString(),
    };
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
