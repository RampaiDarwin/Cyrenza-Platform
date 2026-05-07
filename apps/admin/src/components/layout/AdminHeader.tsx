'use client';

import { useUIStore, type AdminSection } from '@/stores';

const SECTION_LABELS: Record<AdminSection, string> = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  operators: 'Operators',
  agents: 'Agents',
  models: 'Models',
  billing: 'Revenue',
  compliance: 'Compliance',
  onboarding: 'Onboarding',
  audit: 'Audit Logs',
  features: 'Feature Flags',
  firm_pov: 'Firm POV Review',
  connectors: 'Runtime Connectors',
  learning_effectiveness: 'Learning Effectiveness',
  benchmarks: 'Benchmarks',
  system: 'System Health',
  maintenance: 'Maintenance',
  settings: 'Settings',
};

export function AdminHeader() {
  const { activeSection } = useUIStore();

  return (
    <header className="h-12 bg-white dark:bg-[#121212] flex-shrink-0 flex items-center px-6">
      <div className="flex items-center">
        <span className="text-body-small text-black dark:text-white">
          {SECTION_LABELS[activeSection]}
        </span>
      </div>
    </header>
  );
}
