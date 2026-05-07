'use client';

import { useUIStore } from '@/stores';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

// Section pages
import { DashboardSection } from '@/components/sections/DashboardSection';
import { CustomersSection } from '@/components/sections/CustomersSection';
import { OperatorsSection } from '@/components/sections/OperatorsSection';
import { AgentsSection } from '@/components/sections/AgentsSection';
import { ModelsSection } from '@/components/sections/ModelsSection';
import { BillingSection } from '@/components/sections/BillingSection';
import { ComplianceSection } from '@/components/sections/ComplianceSection';
import { OnboardingSection } from '@/components/sections/OnboardingSection';
import { AuditSection } from '@/components/sections/AuditSection';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { FirmPOVSection } from '@/components/sections/FirmPOVSection';
import { ConnectorsSection } from '@/components/sections/ConnectorsSection';
import { LearningEffectivenessSection } from '@/components/sections/LearningEffectivenessSection';
import { BenchmarksSection } from '@/components/sections/BenchmarksSection';
import { SystemSection } from '@/components/sections/SystemSection';
import { MaintenanceSection } from '@/components/sections/MaintenanceSection';
import { SettingsSection } from '@/components/sections/SettingsSection';

const SECTION_COMPONENTS = {
  dashboard: DashboardSection,
  customers: CustomersSection,
  operators: OperatorsSection,
  agents: AgentsSection,
  models: ModelsSection,
  billing: BillingSection,
  compliance: ComplianceSection,
  onboarding: OnboardingSection,
  audit: AuditSection,
  features: FeaturesSection,
  firm_pov: FirmPOVSection,
  connectors: ConnectorsSection,
  learning_effectiveness: LearningEffectivenessSection,
  benchmarks: BenchmarksSection,
  system: SystemSection,
  maintenance: MaintenanceSection,
  settings: SettingsSection,
} as const;

export function AdminLayout() {
  const { sidebarExpanded, toggleSidebar, activeSection } = useUIStore();
  const ActiveComponent = SECTION_COMPONENTS[activeSection];

  // Match workspace: collapsed 52px, expanded 280px
  const sidebarWidth = sidebarExpanded ? 280 : 52;

  return (
    <div className="h-screen flex overflow-hidden overscroll-none bg-background">
      {/* Sidebar Container — collapsed 52px, expanded 280px */}
      <div
        className="h-full z-50 relative flex-shrink-0 bg-muted/30 transition-all duration-300 ease-out"
        style={{ width: sidebarWidth, minWidth: sidebarWidth }}
      >
        <AdminSidebar collapsed={!sidebarExpanded} onToggle={toggleSidebar} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-[#121212]">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}
