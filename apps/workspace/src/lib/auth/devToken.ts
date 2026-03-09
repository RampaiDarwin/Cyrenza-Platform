/**
 * Dev Token Generator
 *
 * Generates a client-side HS256 JWT for local development.
 * Uses the shared dev signing secret — NO Auth0, NO backend call needed.
 *
 * The backend expects **flat** claims (not namespaced):
 *   - tenant_id, workspace_id, roles, scope, tier, dev, type
 *   - iss: https://api.cyrenza.com
 *   - aud: cyrenza-api
 */

import { SignJWT } from 'jose';

// Shared secret — must match backend's DEV_JWT_SECRET
const DEV_SECRET = 'cyrenza-dev-secret-key-change-in-production-2026';

// Dev user identity
export const DEV_USER = {
  user_id: 'dev-user-001',
  email: 'dev@cyrenza.com',
  tenant_id: 'dev-tenant-001',
  workspace_id: 'dev-workspace-001',
  role: 'admin',
} as const;

/**
 * Generate a signed HS256 JWT with the flat claims the backend expects.
 * Token is valid for 7 days — plenty for local dev sessions.
 */
export async function generateDevToken(): Promise<string> {
  const secret = new TextEncoder().encode(DEV_SECRET);

  const jwt = await new SignJWT({
    sub: DEV_USER.user_id,
    email: DEV_USER.email,
    tenant_id: DEV_USER.tenant_id,
    workspace_id: DEV_USER.workspace_id,
    roles: ['user', 'developer', 'admin'],
    scope: 'read write agent:execute admin:read admin:write',
    tier: 'enterprise',
    dev: true,
    type: 'access',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer('https://api.cyrenza.com')
    .setAudience('cyrenza-api')
    .setIssuedAt()
    .setExpirationTime('7d')
    .setJti(crypto.randomUUID())
    .sign(secret);

  return jwt;
}
