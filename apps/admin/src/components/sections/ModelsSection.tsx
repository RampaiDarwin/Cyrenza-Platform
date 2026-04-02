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
  const [total, setTotal] = useState(0);
  const [byProvider, setByProvider] = useState<Record<string, number>>({});

  useEffect(() => {
    async function load() {
      try {
        const res = await modelsService.list();
        setModels(res.models ?? []);
        setTotal(res.total ?? 0);
        setByProvider(res.by_provider ?? {});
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
      {/* Provider breakdown */}
      {!loading && Object.keys(byProvider).length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap text-xs text-muted-foreground tracking-tighter">
          <span className="tabular-nums font-medium text-foreground">
            {total} models
          </span>
          <span>—</span>
          {Object.entries(byProvider).map(([provider, count]) => (
            <span key={provider} className="capitalize tabular-nums">
              {provider}: {count}
            </span>
          ))}
        </div>
      )}

      <DataTable
        loading={loading}
        columns={[
          { key: 'id', label: 'Model ID' },
          {
            key: 'provider',
            label: 'Provider',
            render: (m: Model) => (
              <span className="capitalize">{m.provider}</span>
            ),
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
            key: 'is_default',
            label: 'Default',
            render: (m: Model) =>
              m.is_default ? (
                <StatusBadge label="Default" variant="default" dot={false} />
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              ),
          },
        ]}
        data={models}
        emptyMessage="No models found"
      />
    </SectionShell>
  );
}
