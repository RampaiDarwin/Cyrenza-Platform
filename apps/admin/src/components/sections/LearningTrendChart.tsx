'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LearningMetric } from '@/types/learning';

interface LearningTrendChartProps {
  weeks: LearningMetric[];
}

interface ChartDatum {
  week: string;
  reviewer_pass_rate: number;
  artifact_edit_rate: number;
  quality_score: number;
  eval_composite: number;
}

const METRIC_COLORS = {
  reviewer_pass_rate: 'hsl(142 70% 45%)',
  artifact_edit_rate: 'hsl(25 95% 55%)',
  quality_score: 'hsl(210 80% 55%)',
  eval_composite: 'hsl(280 70% 60%)',
} as const;

const METRIC_LABELS: Record<keyof typeof METRIC_COLORS, string> = {
  reviewer_pass_rate: 'Reviewer pass rate',
  artifact_edit_rate: 'Artifact edit rate',
  quality_score: 'Quality score',
  eval_composite: 'Eval composite',
};

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatScore(value: number) {
  return value.toFixed(1);
}

export function LearningTrendChart({ weeks }: LearningTrendChartProps) {
  if (!weeks.length) {
    return (
      <div className="flex h-72 items-center justify-center rounded-md border border-dashed border-border bg-muted/10">
        <p className="text-xs text-muted-foreground tracking-tighter">
          No learning telemetry recorded for this window.
        </p>
      </div>
    );
  }

  const data: ChartDatum[] = weeks.map((w) => ({
    week: w.week,
    reviewer_pass_rate: w.reviewer_pass_rate,
    artifact_edit_rate: w.artifact_edit_rate,
    quality_score: w.quality_score,
    eval_composite: w.eval_composite,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 12, right: 12, bottom: 4, left: -8 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            opacity={0.4}
          />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="rate"
            orientation="left"
            domain={[0, 1]}
            tickFormatter={formatPercent}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="score"
            orientation="right"
            domain={[0, 10]}
            tickFormatter={formatScore}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 6,
              fontSize: 12,
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            formatter={(value, name) => {
              const v = typeof value === 'number' ? value : Number(value ?? 0);
              const key = String(name) as keyof typeof METRIC_COLORS;
              const formatted =
                key === 'reviewer_pass_rate' || key === 'artifact_edit_rate'
                  ? formatPercent(v)
                  : formatScore(v);
              return [formatted, METRIC_LABELS[key] ?? String(name)];
            }}
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            formatter={(value: string) => {
              const key = value as keyof typeof METRIC_COLORS;
              return METRIC_LABELS[key] ?? value;
            }}
          />
          <Line
            yAxisId="rate"
            type="monotone"
            dataKey="reviewer_pass_rate"
            stroke={METRIC_COLORS.reviewer_pass_rate}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            yAxisId="rate"
            type="monotone"
            dataKey="artifact_edit_rate"
            stroke={METRIC_COLORS.artifact_edit_rate}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            yAxisId="score"
            type="monotone"
            dataKey="quality_score"
            stroke={METRIC_COLORS.quality_score}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            yAxisId="score"
            type="monotone"
            dataKey="eval_composite"
            stroke={METRIC_COLORS.eval_composite}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
