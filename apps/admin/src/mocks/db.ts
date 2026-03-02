/**
 * Mock Database
 * In-memory store seeded once on startup.
 * All handlers read/write from this single source of truth.
 */

import {
  generateUsers,
  generateTenants,
  generateActivities,
  generateOverviewStats,
  generateUsageAnalytics,
} from './data/generators';
import type {
  MockUser,
  MockTenant,
  MockActivity,
  MockOverviewStats,
  MockUsageAnalytics,
} from './types';

class MockDatabase {
  users: MockUser[];
  tenants: MockTenant[];
  activities: MockActivity[];
  overviewStats: MockOverviewStats;
  usageAnalytics: Map<number, MockUsageAnalytics>;

  constructor() {
    this.users = generateUsers(35);
    this.tenants = generateTenants(12);
    this.activities = generateActivities(50);
    this.overviewStats = generateOverviewStats(this.users, this.tenants);
    this.usageAnalytics = new Map([
      [7, generateUsageAnalytics(7)],
      [30, generateUsageAnalytics(30)],
      [90, generateUsageAnalytics(90)],
    ]);
  }

  /** Add a new user and regenerate stats */
  addUser(user: MockUser): void {
    this.users.unshift(user);
    this.overviewStats = generateOverviewStats(this.users, this.tenants);
    this.activities.unshift({
      id: crypto.randomUUID(),
      action: 'user.created',
      description: `New user account created: ${user.full_name}`,
      user_email: user.email,
      created_at: new Date().toISOString(),
      type: 'user',
    });
  }

  /** Add a new tenant and regenerate stats */
  addTenant(tenant: MockTenant): void {
    this.tenants.unshift(tenant);
    this.overviewStats = generateOverviewStats(this.users, this.tenants);
    this.activities.unshift({
      id: crypto.randomUUID(),
      action: 'tenant.created',
      description: `New tenant provisioned: ${tenant.tenant_name}`,
      user_email: tenant.admin_email,
      created_at: new Date().toISOString(),
      type: 'tenant',
    });
  }

  /** Reset all data to initial state */
  reset(): void {
    this.users = generateUsers(35);
    this.tenants = generateTenants(12);
    this.activities = generateActivities(50);
    this.overviewStats = generateOverviewStats(this.users, this.tenants);
    this.usageAnalytics = new Map([
      [7, generateUsageAnalytics(7)],
      [30, generateUsageAnalytics(30)],
      [90, generateUsageAnalytics(90)],
    ]);
  }
}

export const db = new MockDatabase();
