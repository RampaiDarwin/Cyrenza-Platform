'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AlertTriangle } from 'lucide-react';
import { systemService } from '@/services';
import type { SystemHealthResponse } from '@/types/api';

export function SystemSection() {
  const [health, setHealth] = useState<SystemHealthResponse | null>(null);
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

  return (
    <SectionShell title="System Health" subtitle="Infrastructure status">
      {health && (
        <>
          {/* Overall status */}
          <div className="flex items-center gap-3 mb-1 p-4 border border-border bg-card">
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
                Maintenance mode active
              </span>
            )}
            <span className="text-xs text-muted-foreground tracking-tighter ml-auto">
              {health.timestamp
                ? new Date(health.timestamp).toLocaleString()
                : ''}
            </span>
          </div>

          {/* Service checks */}
          {Object.keys(health.checks).length > 0 && (
            <div className="border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                  Service Checks
                </p>
              </div>
              <div className="divide-y divide-border">
                {Object.entries(health.checks).map(([name, check]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          check.status === 'healthy'
                            ? 'bg-emerald-500'
                            : check.status === 'degraded'
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                        }`}
                      />
                      <span className="text-sm tracking-tighter text-foreground">
                        {name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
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
        </>
      )}
    </SectionShell>
  );
}
