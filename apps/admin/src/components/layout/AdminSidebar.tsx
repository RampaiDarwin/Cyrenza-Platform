'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useUIStore, type AdminSection } from '@/stores';
import {
  LayoutDashboard,
  Building2,
  UserCog,
  Brain,
  Cpu,
  Receipt,
  ShieldCheck,
  UserPlus,
  ClipboardList,
  Flag,
  HeartPulse,
  Wrench,
  Settings,
  Gavel,
  Plug,
  LineChart,
  Trophy,
} from 'lucide-react';
import { SidebarSimple } from '@phosphor-icons/react';

interface NavItem {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  group: 'main' | 'platform' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'customers', label: 'Customers', icon: Building2, group: 'main' },
  { id: 'operators', label: 'Operators', icon: UserCog, group: 'main' },
  { id: 'agents', label: 'Agents', icon: Brain, group: 'platform' },
  { id: 'models', label: 'Models', icon: Cpu, group: 'platform' },
  { id: 'billing', label: 'Revenue', icon: Receipt, group: 'platform' },
  { id: 'onboarding', label: 'Onboarding', icon: UserPlus, group: 'platform' },
  { id: 'firm_pov', label: 'Firm POV', icon: Gavel, group: 'platform' },
  { id: 'connectors', label: 'Connectors', icon: Plug, group: 'platform' },
  { id: 'learning_effectiveness', label: 'Learning', icon: LineChart, group: 'platform' },
  { id: 'benchmarks', label: 'Benchmarks', icon: Trophy, group: 'platform' },
  { id: 'compliance', label: 'Compliance', icon: ShieldCheck, group: 'system' },
  { id: 'audit', label: 'Audit Logs', icon: ClipboardList, group: 'system' },
  { id: 'features', label: 'Features', icon: Flag, group: 'system' },
  { id: 'system', label: 'Health', icon: HeartPulse, group: 'system' },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench, group: 'system' },
];

const GROUP_LABELS: Record<string, string> = {
  main: '',
  platform: 'Platform',
  system: 'System',
};

export function AdminSidebar({
  collapsed = false,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { activeSection, setActiveSection } = useUIStore();

  const groups = ['main', 'platform', 'system'] as const;

  return (
    <div className="h-full flex flex-col relative w-full">
      {/* Subtle right border — matches workspace */}
      <div className="absolute right-0 top-0 bottom-0 w-px bg-border/50" />

      {/* Header — h-12 (48px), matches WorkspaceHeader height */}
      <div
        className={cn(
          'h-12 flex items-center flex-shrink-0 overflow-visible',
          collapsed ? 'px-2' : 'px-1.5',
        )}
      >
        <div
          className={cn(
            'flex items-center',
            collapsed ? 'justify-center w-full' : 'justify-between w-full',
          )}
        >
          {collapsed ? (
            <div className="relative group">
              <button
                onClick={onToggle}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <SidebarSimple className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
              </button>
              <span
                className={cn(
                  'absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]',
                  'bg-foreground text-background',
                )}
              >
                Expand sidebar
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center min-w-0 flex-1 pl-3">
                <span className="text-xl font-normal tracking-tighter text-foreground">
                  Cyrenza
                </span>
              </div>
              <div className="relative group">
                <button
                  onClick={onToggle}
                  className="p-1.5 hover:bg-accent rounded-md transition-colors flex-shrink-0"
                >
                  <SidebarSimple className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                </button>
                <span
                  className={cn(
                    'absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]',
                    'bg-foreground text-background',
                  )}
                >
                  Close sidebar
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="px-1.5 py-2 flex-shrink-0 overflow-visible">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group}>
              <div className="space-y-[1px] overflow-visible">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <div key={item.id} className="relative group" style={{ overflow: 'visible' }}>
                      <button
                        onClick={() => setActiveSection(item.id)}
                        className={cn(
                          'w-full h-9 flex items-center rounded-md text-left transition-colors',
                          isActive
                            ? 'bg-accent text-foreground border border-border'
                            : 'text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent',
                        )}
                      >
                        <div className="w-10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        {!collapsed && (
                          <span className="text-sm font-normal tracking-tighter truncate">
                            {item.label}
                          </span>
                        )}
                      </button>
                      {collapsed && (
                        <span
                          className={cn(
                            'absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]',
                            'bg-foreground text-background',
                          )}
                        >
                          {item.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom — Settings */}
      <div className="px-1.5 py-2 flex-shrink-0 overflow-visible">
        <div className="relative group" style={{ overflow: 'visible' }}>
          <button
            onClick={() => setActiveSection('settings')}
            className={cn(
              'w-full h-9 flex items-center rounded-md text-left transition-colors',
              activeSection === 'settings'
                ? 'bg-accent text-foreground border border-border'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent',
            )}
          >
            <div className="w-10 flex items-center justify-center flex-shrink-0">
              <Settings className="w-4 h-4" />
            </div>
            {!collapsed && (
              <span className="text-sm font-normal tracking-tighter">
                Settings
              </span>
            )}
          </button>
          {collapsed && (
            <span
              className={cn(
                'absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-normal tracking-tighter whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999]',
                'bg-foreground text-background',
              )}
            >
              Settings
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
