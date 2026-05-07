'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
} from '@/components/ui/Modal';
import { benchmarksService } from '@/services';
import type {
  BenchmarkRunDetail,
  BenchmarkRunSummary,
  BenchmarkVertical,
} from '@/types/learning';

const VERTICAL_LABELS: Record<BenchmarkVertical, string> = {
  all: 'All verticals',
  finance: 'Finance',
  legal: 'Legal',
  commercial_real_estate: 'Commercial Real Estate',
};

function formatPct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function formatDelta(v: number) {
  const pct = Math.round(v * 100);
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct} pts`;
}

export function BenchmarksSection() {
  const [items, setItems] = useState<BenchmarkRunSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [vertical, setVertical] = useState<BenchmarkVertical>('all');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [detail, setDetail] = useState<BenchmarkRunDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    benchmarksService
      .listRuns({ vertical, limit: 50 })
      .then((res) => {
        if (!cancelled) setItems(res.items ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [vertical]);

  useEffect(() => {
    if (!selectedRunId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    benchmarksService
      .getRun(selectedRunId, true)
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRunId]);

  return (
    <SectionShell>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-normal tracking-tighter text-foreground">
            Benchmarks
          </h1>
          <p className="text-sm text-muted-foreground tracking-tighter mt-0.5">
            Head-to-head win rates vs. Claude and GPT-5 across regulated verticals.
          </p>
        </div>
        <select
          value={vertical}
          onChange={(e) => setVertical(e.target.value as BenchmarkVertical)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
        >
          {(Object.keys(VERTICAL_LABELS) as BenchmarkVertical[]).map((v) => (
            <option key={v} value={v}>
              {VERTICAL_LABELS[v]}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        loading={loading}
        emptyMessage="No benchmark runs recorded for this vertical"
        onRowClick={(row: BenchmarkRunSummary) => setSelectedRunId(row.run_id)}
        columns={[
          {
            key: 'run_date',
            label: 'Date',
            render: (r: BenchmarkRunSummary) => (
              <span className="text-xs text-muted-foreground tabular-nums">
                {new Date(r.run_date).toLocaleDateString()}
              </span>
            ),
          },
          {
            key: 'vertical',
            label: 'Vertical',
            render: (r: BenchmarkRunSummary) => (
              <span className="capitalize">
                {r.vertical.replace(/_/g, ' ')}
              </span>
            ),
          },
          {
            key: 'prompts_total',
            label: 'Prompts',
            className: 'hidden md:table-cell',
            render: (r: BenchmarkRunSummary) => (
              <span className="tabular-nums">{r.prompts_total}</span>
            ),
          },
          {
            key: 'cyrenza_win_rate',
            label: 'Cyrenza',
            render: (r: BenchmarkRunSummary) => (
              <span className="tabular-nums font-medium text-foreground">
                {formatPct(r.cyrenza_win_rate)}
              </span>
            ),
          },
          {
            key: 'claude_win_rate',
            label: 'Claude',
            className: 'hidden md:table-cell',
            render: (r: BenchmarkRunSummary) => (
              <span className="tabular-nums text-muted-foreground">
                {formatPct(r.claude_win_rate)}
              </span>
            ),
          },
          {
            key: 'gpt5_win_rate',
            label: 'GPT-5',
            className: 'hidden md:table-cell',
            render: (r: BenchmarkRunSummary) => (
              <span className="tabular-nums text-muted-foreground">
                {formatPct(r.gpt5_win_rate)}
              </span>
            ),
          },
          {
            key: 'delta_vs_best_competitor',
            label: 'Δ vs best',
            render: (r: BenchmarkRunSummary) => (
              <StatusBadge
                label={formatDelta(r.delta_vs_best_competitor)}
                variant={
                  r.delta_vs_best_competitor > 0
                    ? 'success'
                    : r.delta_vs_best_competitor < 0
                      ? 'error'
                      : 'muted'
                }
                dot={false}
              />
            ),
          },
        ]}
        data={items}
      />

      <Modal
        open={selectedRunId != null}
        onOpenChange={(open) => {
          if (!open) setSelectedRunId(null);
        }}
      >
        <ModalContent size="xl">
          <ModalHeader>
            <ModalTitle>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-muted-foreground" />
                <span>
                  {detail
                    ? `${VERTICAL_LABELS[detail.vertical]} — ${new Date(detail.run_date).toLocaleDateString()}`
                    : 'Benchmark run'}
                </span>
              </div>
            </ModalTitle>
            <ModalDescription>
              Losing prompts only — where Cyrenza tied or lost the head-to-head.
            </ModalDescription>
          </ModalHeader>
          <ModalBody>
            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
                  Loading detail…
                </div>
              </div>
            ) : detail && detail.prompts.length > 0 ? (
              <div className="max-h-[60vh] overflow-y-auto">
                <DataTable
                  emptyMessage="Cyrenza won every prompt in this run."
                  columns={[
                    {
                      key: 'prompt_text',
                      label: 'Prompt',
                      render: (p) => (
                        <span className="text-xs text-foreground tracking-tighter line-clamp-2">
                          {p.prompt_text}
                        </span>
                      ),
                    },
                    {
                      key: 'cyrenza_score',
                      label: 'Cyrenza',
                      render: (p) => (
                        <span className="tabular-nums">
                          {p.cyrenza_score.toFixed(1)}
                        </span>
                      ),
                    },
                    {
                      key: 'claude_score',
                      label: 'Claude',
                      className: 'hidden md:table-cell',
                      render: (p) => (
                        <span className="tabular-nums text-muted-foreground">
                          {p.claude_score.toFixed(1)}
                        </span>
                      ),
                    },
                    {
                      key: 'gpt5_score',
                      label: 'GPT-5',
                      className: 'hidden md:table-cell',
                      render: (p) => (
                        <span className="tabular-nums text-muted-foreground">
                          {p.gpt5_score.toFixed(1)}
                        </span>
                      ),
                    },
                    {
                      key: 'winner',
                      label: 'Winner',
                      render: (p) => (
                        <StatusBadge
                          label={p.winner}
                          variant={
                            p.winner === 'cyrenza'
                              ? 'success'
                              : p.winner === 'tie'
                                ? 'muted'
                                : 'error'
                          }
                        />
                      ),
                    },
                    {
                      key: 'loss_reason',
                      label: 'Reason',
                      className: 'hidden lg:table-cell',
                      render: (p) => (
                        <span className="text-xs text-muted-foreground tracking-tighter">
                          {p.loss_reason ?? '—'}
                        </span>
                      ),
                    },
                  ]}
                  data={detail.prompts}
                />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground tracking-tighter py-8 text-center">
                Cyrenza won every prompt in this run.
              </p>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </SectionShell>
  );
}
