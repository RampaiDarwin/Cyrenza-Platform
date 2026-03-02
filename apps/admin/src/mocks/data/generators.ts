/**
 * Mock Data Generators
 * Uses @faker-js/faker to produce realistic admin panel data.
 * Each generator returns typed arrays seeded for consistency.
 */

import { faker } from '@faker-js/faker';
import type {
  MockUser,
  MockTenant,
  MockActivity,
  MockOverviewStats,
  MockUsageAnalytics,
} from '../types';

// Seed faker for deterministic data across reloads
faker.seed(42);

// ─── Users ──────────────────────────────────────────────

const SUBSCRIPTION_TIERS: MockUser['subscription_tier'][] = [
  'free',
  'business',
  'professional',
  'enterprise',
];

export function generateUsers(count: number = 35): MockUser[] {
  // Reset seed so regeneration is consistent
  faker.seed(42);

  return Array.from({ length: count }, (_, i) => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const company = faker.company.name();

    return {
      id: faker.string.uuid(),
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      full_name: `${firstName} ${lastName}`,
      organization: company,
      role: i < 3 ? 'admin' : 'user',
      subscription_tier: faker.helpers.arrayElement(SUBSCRIPTION_TIERS),
      created_at: faker.date
        .between({ from: '2024-01-01', to: '2026-02-23' })
        .toISOString(),
      is_active: faker.datatype.boolean({ probability: 0.85 }),
      last_login: faker.date.recent({ days: 30 }).toISOString(),
    };
  });
}

// ─── Tenants ────────────────────────────────────────────

export function generateTenants(count: number = 12): MockTenant[] {
  faker.seed(100);

  return Array.from({ length: count }, () => {
    const company = faker.company.name();
    const slug = company
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 24);

    return {
      tenant_id: `tenant_${slug}_${faker.string.alphanumeric(6)}`,
      tenant_name: company,
      created_at: faker.date
        .between({ from: '2024-06-01', to: '2026-02-23' })
        .toISOString(),
      status: faker.helpers.weightedArrayElement([
        { value: 'active' as const, weight: 0.8 },
        { value: 'pending' as const, weight: 0.12 },
        { value: 'suspended' as const, weight: 0.08 },
      ]),
      user_count: faker.number.int({ min: 2, max: 150 }),
      plan: faker.helpers.arrayElement(['enterprise', 'professional'] as const),
      admin_email: faker.internet.email().toLowerCase(),
      storage_used_gb: parseFloat(
        faker.number.float({ min: 0.5, max: 120, fractionDigits: 1 }).toFixed(1),
      ),
    };
  });
}

// ─── Activity Feed ──────────────────────────────────────

const ACTIVITY_TEMPLATES: {
  action: string;
  description: (name: string, email: string) => string;
  type: MockActivity['type'];
}[] = [
  {
    action: 'user.created',
    description: (name) => `New user account created: ${name}`,
    type: 'user',
  },
  {
    action: 'user.login',
    description: (_, email) => `User logged in: ${email}`,
    type: 'user',
  },
  {
    action: 'user.updated',
    description: (name) => `User profile updated: ${name}`,
    type: 'user',
  },
  {
    action: 'tenant.created',
    description: (name) => `New tenant provisioned: ${name}`,
    type: 'tenant',
  },
  {
    action: 'tenant.backup',
    description: (name) => `Backup completed for tenant: ${name}`,
    type: 'tenant',
  },
  {
    action: 'system.deploy',
    description: () => 'Platform deployment completed successfully',
    type: 'system',
  },
  {
    action: 'system.maintenance',
    description: () => 'Scheduled maintenance window started',
    type: 'system',
  },
  {
    action: 'security.mfa_enabled',
    description: (_, email) => `MFA enabled for: ${email}`,
    type: 'security',
  },
  {
    action: 'security.password_reset',
    description: (_, email) => `Password reset requested: ${email}`,
    type: 'security',
  },
  {
    action: 'user.subscription_changed',
    description: (name) => `Subscription upgraded for: ${name}`,
    type: 'user',
  },
];

export function generateActivities(count: number = 50): MockActivity[] {
  faker.seed(200);

  return Array.from({ length: count }, () => {
    const template = faker.helpers.arrayElement(ACTIVITY_TEMPLATES);
    const name = faker.person.fullName();
    const email = faker.internet.email().toLowerCase();

    return {
      id: faker.string.uuid(),
      action: template.action,
      description: template.description(name, email),
      user_email: email,
      created_at: faker.date.recent({ days: 14 }).toISOString(),
      type: template.type,
    };
  }).sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

// ─── Overview Stats ─────────────────────────────────────

export function generateOverviewStats(
  users: MockUser[],
  tenants: MockTenant[],
): MockOverviewStats {
  const activeTenants = tenants.filter((t) => t.status === 'active');
  const today = new Date().toISOString().slice(0, 10);
  const newToday = users.filter((u) => u.created_at.startsWith(today)).length;

  return {
    total_users: users.length,
    active_tenants: activeTenants.length,
    new_users_today: newToday || faker.number.int({ min: 1, max: 8 }),
    mrr: parseFloat(
      faker.number.float({ min: 12000, max: 85000, fractionDigits: 2 }).toFixed(2),
    ),
  };
}

// ─── Usage Analytics ────────────────────────────────────

export function generateUsageAnalytics(days: number = 30): MockUsageAnalytics {
  faker.seed(300 + days);

  const daily_breakdown = Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    return {
      date: date.toISOString().slice(0, 10),
      requests: faker.number.int({ min: 800, max: 5000 }),
      tokens: faker.number.int({ min: 50000, max: 300000 }),
    };
  });

  const totalRequests = daily_breakdown.reduce((s, d) => s + d.requests, 0);
  const totalTokens = daily_breakdown.reduce((s, d) => s + d.tokens, 0);

  return {
    api_requests: totalRequests,
    ai_tokens: totalTokens,
    active_users: faker.number.int({ min: 20, max: 200 }),
    revenue: parseFloat(
      faker.number.float({ min: 8000, max: 50000, fractionDigits: 2 }).toFixed(2),
    ),
    daily_breakdown,
    top_agents: [
      { name: 'Cy Financial Analyst Agent', requests: faker.number.int({ min: 8000, max: 15000 }) },
      { name: 'Cy Document Processor Agent', requests: faker.number.int({ min: 5000, max: 10000 }) },
      { name: 'Cy Investment Analysis Agent', requests: faker.number.int({ min: 4000, max: 9000 }) },
      { name: 'Cy Legal Compliance Agent', requests: faker.number.int({ min: 2000, max: 7000 }) },
      { name: 'Cy Marketing Strategy Agent', requests: faker.number.int({ min: 1500, max: 6000 }) },
    ].sort((a, b) => b.requests - a.requests),
  };
}
