'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { featuresService } from '@/services';
import type { FeatureFlag, FeatureFlagStatus } from '@/types/api';

export function FeaturesSection() {
  const [features, setFeatures] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await featuresService.list();
        setFeatures(res.flags ?? []);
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
    const newStatus: FeatureFlagStatus =
      flag.status === 'enabled' ? 'disabled' : 'enabled';
    try {
      const updated = await featuresService.update(flag.name, {
        status: newStatus,
      });
      setFeatures((prev) =>
        prev.map((f) => (f.name === flag.name ? updated : f)),
      );
    } catch {
      // handle
    } finally {
      setToggling(null);
    }
  }

  const statusVariant = (s: FeatureFlagStatus) => {
    switch (s) {
      case 'enabled':
        return 'success' as const;
      case 'rollout':
      case 'ab_test':
        return 'warning' as const;
      case 'disabled':
        return 'muted' as const;
      default:
        return 'default' as const;
    }
  };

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
                  <StatusBadge
                    label={flag.status}
                    variant={statusVariant(flag.status)}
                    dot={false}
                  />
                  {flag.rollout_strategy !== 'all' && (
                    <span className="text-xs text-muted-foreground tracking-tighter">
                      {flag.rollout_strategy}
                    </span>
                  )}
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

              <button
                onClick={() => handleToggle(flag)}
                disabled={
                  toggling === flag.name ||
                  flag.status === 'rollout' ||
                  flag.status === 'ab_test'
                }
                className={`relative w-9 h-5 rounded-full transition-colors duration-200 shrink-0 ml-4 ${
                  flag.status === 'enabled'
                    ? 'bg-foreground'
                    : 'bg-muted-foreground/30'
                } ${toggling === flag.name ? 'opacity-50' : ''} ${
                  flag.status === 'rollout' || flag.status === 'ab_test'
                    ? 'opacity-30 cursor-not-allowed'
                    : ''
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-transform duration-200 ${
                    flag.status === 'enabled'
                      ? 'translate-x-[18px]'
                      : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
