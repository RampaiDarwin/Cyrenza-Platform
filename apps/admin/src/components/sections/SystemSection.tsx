'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { HeartPulse, ArrowUpCircle, Tag } from 'lucide-react';
import { systemService } from '@/services';
import type { SystemHealth } from '@/types/api';

export function SystemSection() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await systemService.getHealth();
        setHealth(data);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <SectionShell title="System Health" subtitle="Infrastructure status">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    return `${days}d ${hours}h`;
  };

  return (
    <SectionShell title="System Health" subtitle="Infrastructure status">
      {health && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-1 mb-1">
            <StatCard
              label="Overall Status"
              value={health.status}
              icon={HeartPulse}
            />
            <StatCard
              label="Uptime"
              value={formatUptime(health.uptime_seconds)}
              icon={ArrowUpCircle}
            />
            <StatCard
              label="Version"
              value={health.version}
              icon={Tag}
            />
          </div>

          {/* Services detail */}
          {health.services?.length > 0 && (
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
                    <div className="flex items-center gap-3">
                      <span className="text-sm tracking-tighter text-foreground">
                        {svc.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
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
                      <span className="text-xs text-muted-foreground tracking-tighter hidden lg:inline">
                        {svc.last_checked
                          ? new Date(svc.last_checked).toLocaleTimeString()
                          : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </SectionShell>
  );
}
