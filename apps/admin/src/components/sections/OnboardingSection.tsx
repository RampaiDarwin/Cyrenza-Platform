'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { GitPullRequestArrow } from 'lucide-react';
import { onboardingService } from '@/services';
import type { OnboardingPipeline } from '@/types/api';

export function OnboardingSection() {
  const [pipeline, setPipeline] = useState<OnboardingPipeline | null>(null);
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
      <SectionShell title="Onboarding" subtitle="Onboarding pipeline">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Onboarding" subtitle="Onboarding pipeline">
      {pipeline && (
        <>
          <div className="mb-1">
            <StatCard
              label="Total in Pipeline"
              value={pipeline.total_in_pipeline}
              icon={GitPullRequestArrow}
              className="max-w-xs"
            />
          </div>

          {pipeline.stages?.length > 0 && (
            <div className="border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                  Pipeline Stages
                </p>
              </div>
              <div className="divide-y divide-border">
                {pipeline.stages.map((stage) => (
                  <div
                    key={stage.name}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <span className="text-sm tracking-tighter text-foreground font-medium">
                      {stage.name}
                    </span>
                    <div className="flex items-center gap-6 text-xs text-muted-foreground tracking-tighter">
                      <span className="tabular-nums">
                        {stage.count} prospects
                      </span>
                      <span className="tabular-nums">
                        ~{stage.avg_days_in_stage}d avg
                      </span>
                      <span className="tabular-nums">
                        {stage.conversion_rate}% conversion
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
