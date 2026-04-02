'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { UserPlus, MailCheck, LayoutGrid, Zap, CreditCard, Clock } from 'lucide-react';
import { onboardingService } from '@/services';
import type { OnboardingPipelineResponse } from '@/types/api';

export function OnboardingSection() {
  const [pipeline, setPipeline] = useState<OnboardingPipelineResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await onboardingService.getPipeline();
        setPipeline(data);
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
      <SectionShell title="Onboarding" subtitle="Signup funnel & pipeline">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  if (!pipeline) return null;

  // Funnel steps for visualization
  const funnelSteps = [
    { label: 'Signups', value: pipeline.signups_total, pct: 100 },
    {
      label: 'Verified Email',
      value: pipeline.verified_emails,
      pct: pipeline.signups_total
        ? Math.round((pipeline.verified_emails / pipeline.signups_total) * 100)
        : 0,
    },
    {
      label: 'Created Workspace',
      value: pipeline.created_workspace,
      pct: pipeline.signups_total
        ? Math.round(
            (pipeline.created_workspace / pipeline.signups_total) * 100,
          )
        : 0,
    },
    {
      label: 'Ran First Agent',
      value: pipeline.ran_first_agent,
      pct: pipeline.signups_total
        ? Math.round(
            (pipeline.ran_first_agent / pipeline.signups_total) * 100,
          )
        : 0,
    },
    {
      label: 'Became Paying',
      value: pipeline.became_paying,
      pct: pipeline.signups_total
        ? Math.round(
            (pipeline.became_paying / pipeline.signups_total) * 100,
          )
        : 0,
    },
  ];

  return (
    <SectionShell title="Onboarding" subtitle="Signup funnel & pipeline">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-1 mb-1">
        <StatCard
          label="Signups (Total)"
          value={pipeline.signups_total}
          icon={UserPlus}
        />
        <StatCard
          label="Signups (30d)"
          value={pipeline.signups_30d}
          icon={UserPlus}
        />
        <StatCard
          label="Signups (7d)"
          value={pipeline.signups_7d}
          icon={UserPlus}
        />
        <StatCard
          label="Conversion Rate"
          value={`${pipeline.conversion_rate}%`}
          icon={CreditCard}
        />
        <StatCard
          label="Pending Activations"
          value={pipeline.pending_activations}
          icon={Clock}
        />
      </div>

      {/* Funnel visualization */}
      <div className="border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
            Conversion Funnel
          </p>
        </div>
        <div className="divide-y divide-border">
          {funnelSteps.map((step, i) => (
            <div key={step.label} className="px-4 py-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm tracking-tighter text-foreground font-medium">
                  {step.label}
                </span>
                <div className="flex items-center gap-3 text-xs text-muted-foreground tracking-tighter">
                  <span className="tabular-nums">
                    {step.value.toLocaleString()}
                  </span>
                  <span className="tabular-nums">{step.pct}%</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/70 rounded-full transition-all duration-500"
                  style={{ width: `${step.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
