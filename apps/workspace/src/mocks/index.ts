/**
 * Mock System Entry Point for Workspace App
 * 
 * Usage in components:
 *   import { isMockMode } from '@/mocks';
 *   if (isMockMode()) { ... }
 * 
 * The actual seeder is dynamically imported to keep it out of production bundles.
 */

/**
 * Returns true when mock mode is active.
 * Safe to call anywhere — returns false in production.
 */
export function isMockMode(): boolean {
  return (
    process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' &&
    process.env.NODE_ENV !== 'production'
  );
}

/**
 * Dynamically imports and runs the admin store seeder.
 * No-ops if mocks are disabled.
 */
export async function initAdminMocks(): Promise<void> {
  if (!isMockMode()) return;

  const { seedAdminStore } = await import('./seedAdmin');
  seedAdminStore();
}


