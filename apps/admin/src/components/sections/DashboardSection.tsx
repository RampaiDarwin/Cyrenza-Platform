'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Building2,
  UserCheck,
  UsersRound,
  Zap,
  Coins,
  LayoutGrid,
  Users,
  Flag,
  AlertTriangle,
} from 'lucide-react';
import { dashboardService, systemService } from '@/services';
import type { PlatformDashboardResponse, SystemHealthResponse } from '@/types/api';

export function DashboardSection() {
  const [stats, setStats] = useState<PlatformDashboardResponse | null>(null);
  const [health, setHealth] = useState<SystemHealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [d, h] = await Promise.all([
          dashboardService.getStats(),
          systemService.getHealth(),
        ]);
        setStats(d);
        setHealth(h);
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <SectionShell title="Dashboard" subtitle="Platform overview">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading dashboard...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Dashboard" subtitle="Platform overview">
      {/* System status bar */}
      {health && (
        <div className="flex items-center gap-3 mb-1 p-3 border border-border bg-card">
          <StatusBadge
            label={health.status}
            variant={
              health.status === 'healthy'
                ? 'success'
                : health.status === 'degraded'
                  ? 'warning'
                  : 'error'
            }
          />
          {health.maintenance_mode && (
            <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-3 h-3" />
              Maintenance mode
            </span>
          )}
          <span className="text-xs text-muted-foreground tracking-tighter">
            {Object.keys(health.checks).length} services
          </span>
        </div>
      )}

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 mb-1">
          <StatCard
            label="Total Customers"
            value={stats.total_customers}
            icon={Building2}
          />
          <StatCard
            label="Active Customers"
            value={stats.active_customers}
            icon={UserCheck}
          />
          <StatCard
            label="Suspended"
            value={stats.suspended_customers}
            icon={AlertTriangle}
          />
          <StatCard
            label="Total Users"
            value={stats.total_users}
            icon={UsersRound}
          />
          <StatCard
            label="Active Users (30d)"
            value={stats.active_users_30d}
            icon={Users}
          />
          <StatCard
            label="Total Workspaces"
            value={stats.total_workspaces}
            icon={LayoutGrid}
          />
          <StatCard
            label="Runs (30d)"
            value={stats.total_runs_30d}
            icon={Zap}
          />
          <StatCard
            label="Tokens (30d)"
            value={stats.total_tokens_30d}
            icon={Coins}
          />
          <StatCard
            label="Operators"
            value={stats.total_operators}
            icon={Users}
          />
          <StatCard
            label="Feature Flags"
            value={stats.feature_flags}
            icon={Flag}
          />
        </div>
      )}

      {/* Tier distribution */}
      {stats?.tier_distribution && Object.keys(stats.tier_distribution).length > 0 && (
        <div className="border border-border overflow-hidden mb-1">
          <div className="px-4 py-3 border-b border-border bg-muted/30">
            <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
              Tier Distribution
            </p>
          </div>
          <div className="divide-y divide-border">
            {Object.entries(stats.tier_distribution).map(([tier, count]) => (
              <div
                key={tier}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-sm tracking-tighter text-foreground capitalize">
                  {tier}
                </span>
                <span className="text-sm tracking-tighter text-foreground tabular-nums">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Services health */}
      {health?.checks && Object.keys(health.checks).length > 0 && (
        <div className="border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/30">
            <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
              Services
            </p>
          </div>
          <div className="divide-y divide-border">
            {Object.entries(health.checks).map(([name, check]) => (
              <div
                key={name}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-sm tracking-tighter text-foreground">
                  {name}
                </span>
                <div className="flex items-center gap-3">
                  {check.latency_ms != null && (
                    <span className="text-xs text-muted-foreground tabular-nums tracking-normal">
                      {check.latency_ms}ms
                    </span>
                  )}
                  {check.error && (
                    <span className="text-xs text-red-500 tracking-tighter max-w-[200px] truncate">
                      {check.error}
                    </span>
                  )}
                  <StatusBadge
                    label={check.status}
                    variant={
                      check.status === 'healthy'
                        ? 'success'
                        : check.status === 'degraded'
                          ? 'warning'
                          : 'error'
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionShell>
  );
}
