'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { complianceService } from '@/services';
import type { ComplianceStatusResponse, ComplianceLevel, ControlStatus } from '@/types/api';

export function ComplianceSection() {
  const [compliance, setCompliance] = useState<ComplianceStatusResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await complianceService.getStatus();
        setCompliance(data);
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
      <SectionShell
        title="Compliance"
        subtitle="Regulatory & compliance status"
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  const complianceVariant = (s: ComplianceLevel) =>
    s === 'compliant'
      ? ('success' as const)
      : s === 'not_applicable'
        ? ('muted' as const)
        : ('error' as const);

  const controlVariant = (s: ControlStatus) =>
    s === 'implemented'
      ? ('success' as const)
      : s === 'in_progress'
        ? ('warning' as const)
        : ('error' as const);

  return (
    <SectionShell title="Compliance" subtitle="Regulatory & compliance status">
      {compliance && (
        <>
          {/* Frameworks overview */}
          <div className="border border-border overflow-hidden mb-1">
            <div className="px-4 py-3 border-b border-border bg-muted/30">
              <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                Frameworks
              </p>
            </div>
            <div className="divide-y divide-border">
              {[
                { name: 'SOC 2', status: compliance.soc2_status },
                { name: 'ISO 27001', status: compliance.iso27001_status },
                { name: 'HIPAA', status: compliance.hipaa_status },
              ].map((fw) => (
                <div
                  key={fw.name}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <span className="text-sm tracking-tighter text-foreground font-medium">
                    {fw.name}
                  </span>
                  <StatusBadge
                    label={fw.status.replace('_', ' ')}
                    variant={complianceVariant(fw.status)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-4 mb-1 p-4 border border-border bg-card text-xs text-muted-foreground tracking-tighter">
            <span>
              Tenants with issues:{' '}
              <span className="tabular-nums font-medium text-foreground">
                {compliance.tenants_with_issues}
              </span>
            </span>
            <span>
              Last audit:{' '}
              {compliance.last_audit_date ?? 'N/A'}
            </span>
            <span>
              Next audit:{' '}
              {compliance.next_audit_date ?? 'N/A'}
            </span>
          </div>

          {/* Controls summary */}
          {compliance.controls_summary &&
            Object.keys(compliance.controls_summary).length > 0 && (
              <div className="border border-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted/30">
                  <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                    Controls
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {Object.entries(compliance.controls_summary).map(
                    ([control, status]) => (
                      <div
                        key={control}
                        className="flex items-center justify-between px-4 py-3"
                      >
                        <span className="text-sm tracking-tighter text-foreground">
                          {control.replace(/_/g, ' ')}
                        </span>
                        <StatusBadge
                          label={status.replace('_', ' ')}
                          variant={controlVariant(status)}
                        />
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
        </>
      )}
    </SectionShell>
  );
}
