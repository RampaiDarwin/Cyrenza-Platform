/**
 * MSW Handler Barrel File
 * Aggregates all mock handlers into a single array.
 */

import { authHandlers } from './handlers/auth';
import { userHandlers } from './handlers/users';
import { tenantHandlers } from './handlers/tenants';
import { analyticsHandlers } from './handlers/analytics';

export const handlers = [
  ...authHandlers,
  ...userHandlers,
  ...tenantHandlers,
  ...analyticsHandlers,
];
