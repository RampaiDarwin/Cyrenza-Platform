'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Target, Pencil, Star, BarChart3 } from 'lucide-react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { FormField, Select } from '@/components/ui/FormField';
import { learningService } from '@/services';
import type {
  LearningEffectivenessResponse,
  LearningMetric,
} from '@/types/learning';

// Recharts is heavy — code-split it so the base admin bundle doesn't pay.
const LearningTrendChart = dynamic(
  () => import('./LearningTrendChart').then((m) => m.LearningTrendChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-72 rounded-md border border-border bg-muted/20 animate-pulse" />
    ),
  },
);

type MetricKey = keyof Omit<LearningMetric, 'week'>;

const METRIC_META: Record<
  MetricKey,
  { label: string; format: (v: number) => string }
> = {
  reviewer_pass_rate: {
    label: 'Reviewer pass rate',
    format: (v) => `${Math.round(v * 100)}%`,
  },
  artifact_edit_rate: {
    label: 'Artifact edit rate',
    format: (v) => `${Math.round(v * 100)}%`,
  },
  quality_score: {
    label: 'Quality score',
    format: (v) => v.toFixed(1),
  },
  eval_composite: {
    label: 'Eval composite',
    format: (v) => v.toFixed(1),
  },
};

export function LearningEffectivenessSection() {
  const [data, setData] = useState<LearningEffectivenessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [agentId, setAgentId] = useState<string | ''>('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    learningService
      .getEffectiveness(agentId || undefined)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [agentId]);

  const latestWeek = useMemo(() => {
    if (!data?.weeks?.length) return null;
    return data.weeks[data.weeks.length - 1];
  }, [data]);

  return (
    <SectionShell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-normal tracking-tighter text-foreground">
            Learning Effectiveness
          </h1>
          <p className="text-sm text-muted-foreground tracking-tighter mt-0.5">
            Eight-week trend in reviewer pass rate, artifact edit rate, quality
            score, and eval composite.
          </p>
        </div>
        <div className="w-64">
          <FormField label="Agent" htmlFor="agent-filter">
            <Select
              id="agent-filter"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
            >
              <option value="">All agents</option>
              {(data?.agents ?? []).map((a) => (
                <option key={a.agent_id} value={a.agent_id}>
                  {a.agent_name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
          const meta = METRIC_META[key];
          const current = latestWeek?.[key];
          const delta = data?.deltas?.[key];
          return (
            <StatCard
              key={key}
              label={meta.label}
              value={current != null ? meta.format(current) : '—'}
              icon={
                key === 'reviewer_pass_rate'
                  ? Target
                  : key === 'artifact_edit_rate'
                    ? Pencil
                    : key === 'quality_score'
                      ? Star
                      : BarChart3
              }
              trend={
                delta != null
                  ? {
                      value: Math.round(Math.abs(delta) * 100),
                      positive:
                        key === 'artifact_edit_rate' ? delta < 0 : delta >= 0,
                    }
                  : undefined
              }
              subtitle={loading ? 'Loading…' : 'vs 8 weeks ago'}
            />
          );
        })}
      </div>

      <div className="rounded-md border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-medium tracking-tighter text-foreground">
              Eight-week trend
            </h2>
            <p className="text-xs text-muted-foreground tracking-tighter">
              {data?.agent_name ?? 'All agents'}
            </p>
          </div>
        </div>
        <LearningTrendChart weeks={data?.weeks ?? []} />
      </div>
    </SectionShell>
  );
}
