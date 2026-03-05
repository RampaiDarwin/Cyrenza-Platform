'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { modelsService } from '@/services';
import type { Model } from '@/types/api';

export function ModelsSection() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await modelsService.list();
        setModels(Array.isArray(res) ? res : []);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <SectionShell title="Models" subtitle="Available LLM models">
      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          {
            key: 'provider',
            label: 'Provider',
            className: 'hidden md:table-cell',
          },
          {
            key: 'status',
            label: 'Status',
            render: (m: Model) => (
              <StatusBadge
                label={m.status}
                variant={
                  m.status === 'active'
                    ? 'success'
                    : m.status === 'beta'
                      ? 'warning'
                      : 'muted'
                }
              />
            ),
          },
          {
            key: 'context_window',
            label: 'Context',
            className: 'hidden lg:table-cell',
            render: (m: Model) => (
              <span className="tabular-nums">
                {m.context_window?.toLocaleString()}
              </span>
            ),
          },
          {
            key: 'cost_per_1k_input',
            label: '$/1K in',
            className: 'hidden xl:table-cell',
            render: (m: Model) => (
              <span className="tabular-nums">
                ${m.cost_per_1k_input?.toFixed(4)}
              </span>
            ),
          },
        ]}
        data={models}
        emptyMessage="No models found"
      />
    </SectionShell>
  );
}
