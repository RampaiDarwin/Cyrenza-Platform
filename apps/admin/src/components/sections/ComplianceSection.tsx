'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { complianceService } from '@/services';
import type { ComplianceStatus } from '@/types/api';

export function ComplianceSection() {
  const [compliance, setCompliance] = useState<ComplianceStatus | null>(null);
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
      <SectionShell title="Compliance" subtitle="Regulatory & compliance status">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  const statusVariant = (s: string) =>
    s === 'compliant'
      ? 'success'
      : s === 'partial'
        ? 'warning'
        : ('error' as const);

  return (
    <SectionShell title="Compliance" subtitle="Regulatory & compliance status">
      {compliance && (
        <>
          {/* Overall */}
          <div className="flex items-center gap-3 mb-1 p-4 border border-border bg-card">
            <StatusBadge
              label={compliance.overall_status}
              variant={statusVariant(compliance.overall_status)}
            />
            <div className="text-xs text-muted-foreground tracking-tighter flex gap-4">
              <span>Last audit: {compliance.last_audit}</span>
              <span>Next audit: {compliance.next_audit}</span>
            </div>
          </div>

          {/* Frameworks */}
          {compliance.frameworks?.length > 0 && (
            <div className="border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                  Frameworks
                </p>
              </div>
              <div className="divide-y divide-border">
                {compliance.frameworks.map((fw) => (
                  <div
                    key={fw.name}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm tracking-tighter text-foreground font-medium">
                        {fw.name}
                      </span>
                      <StatusBadge
                        label={fw.status}
                        variant={statusVariant(fw.status)}
                      />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground tracking-tighter">
                      <span className="tabular-nums">
                        {fw.coverage_percentage}% coverage
                      </span>
                      {fw.issues > 0 && (
                        <span className="text-red-500 tabular-nums">
                          {fw.issues} issues
                        </span>
                      )}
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
