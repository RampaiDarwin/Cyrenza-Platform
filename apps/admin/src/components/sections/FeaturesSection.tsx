'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { cn } from '@/lib/utils';
import { featuresService } from '@/services';
import type { FeatureFlag } from '@/types/api';

export function FeaturesSection() {
  const [features, setFeatures] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await featuresService.list();
        setFeatures(Array.isArray(res) ? res : []);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleToggle(flag: FeatureFlag) {
    setToggling(flag.name);
    try {
      await featuresService.toggle(flag.name, { enabled: !flag.enabled });
      setFeatures((prev) =>
        prev.map((f) =>
          f.name === flag.name ? { ...f, enabled: !f.enabled } : f,
        ),
      );
    } catch {
      // handle
    } finally {
      setToggling(null);
    }
  }

  if (loading) {
    return (
      <SectionShell title="Feature Flags" subtitle="Toggle platform features">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Feature Flags" subtitle="Toggle platform features">
      {features.length === 0 ? (
        <div className="text-center text-sm text-muted-foreground tracking-tighter py-12 border border-border">
          No feature flags configured
        </div>
      ) : (
        <div className="border border-border overflow-hidden divide-y divide-border">
          {features.map((flag) => (
            <div
              key={flag.name}
              className="flex items-center justify-between px-4 py-3.5"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm tracking-tighter text-foreground font-medium">
                    {flag.name}
                  </span>
                  {flag.rollout_percentage != null && (
                    <span className="text-xs text-muted-foreground tabular-nums tracking-normal">
                      {flag.rollout_percentage}%
                    </span>
                  )}
                </div>
                {flag.description && (
                  <p className="text-xs text-muted-foreground tracking-tighter mt-0.5 truncate">
                    {flag.description}
                  </p>
                )}
              </div>

              {/* Toggle switch */}
              <button
                onClick={() => handleToggle(flag)}
                disabled={toggling === flag.name}
                className={cn(
                  'relative w-9 h-5 rounded-full transition-colors duration-200 shrink-0 ml-4',
                  flag.enabled
                    ? 'bg-foreground'
                    : 'bg-muted-foreground/30',
                  toggling === flag.name && 'opacity-50',
                )}
              >
                <div
                  className={cn(
                    'absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform duration-200',
                    flag.enabled ? 'translate-x-[18px]' : 'translate-x-0.5',
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
