'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Building2,
  UserCheck,
  UsersRound,
  MessageCircle,
  Zap,
  Coins,
  DollarSign,
  ArrowUpCircle,
} from 'lucide-react';
import { dashboardService, systemService } from '@/services';
import type { DashboardStats, SystemHealth } from '@/types/api';

export function DashboardSection() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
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
      {/* System status */}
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
          <span className="text-xs text-muted-foreground tracking-tighter">
            v{health.version}
          </span>
          <span className="text-xs text-muted-foreground tracking-tighter">
            •
          </span>
          <span className="text-xs text-muted-foreground tracking-tighter">
            {health.services?.length ?? 0} services
          </span>
        </div>
      )}

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 mb-1">
          <StatCard
            label="Total Tenants"
            value={stats.total_tenants}
            icon={Building2}
          />
          <StatCard
            label="Active Tenants"
            value={stats.active_tenants}
            icon={UserCheck}
            trend={stats.growth_rate ? { value: stats.growth_rate, positive: stats.growth_rate > 0 } : undefined}
          />
          <StatCard
            label="Total Users"
            value={stats.total_users}
            icon={UsersRound}
          />
          <StatCard
            label="Conversations"
            value={stats.total_conversations}
            icon={MessageCircle}
          />
          <StatCard
            label="API Calls"
            value={stats.total_api_calls}
            icon={Zap}
          />
          <StatCard
            label="Tokens Used"
            value={stats.total_tokens_used}
            icon={Coins}
          />
          <StatCard
            label="Revenue MTD"
            value={`$${stats.revenue_mtd?.toLocaleString() ?? '0'}`}
            icon={DollarSign}
          />
          <StatCard
            label="Uptime"
            value={`${stats.uptime_percentage?.toFixed(2) ?? '0'}%`}
            icon={ArrowUpCircle}
          />
        </div>
      )}

      {/* Services */}
      {health?.services && health.services.length > 0 && (
        <div className="border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/30">
            <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
              Services
            </p>
          </div>
          <div className="divide-y divide-border">
            {health.services.map((svc) => (
              <div
                key={svc.name}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-sm tracking-tighter text-foreground">
                  {svc.name}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground tabular-nums tracking-normal">
                    {svc.latency_ms}ms
                  </span>
                  <StatusBadge
                    label={svc.status}
                    variant={
                      svc.status === 'healthy'
                        ? 'success'
                        : svc.status === 'degraded'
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
