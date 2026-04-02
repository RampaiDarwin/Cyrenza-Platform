'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { agentsService } from '@/services';
import type { Agent } from '@/types/api';

export function AgentsSection() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [byIndustry, setByIndustry] = useState<Record<string, number>>({});

  useEffect(() => {
    async function load() {
      try {
        const res = await agentsService.list();
        setAgents(res.agents ?? []);
        setTotal(res.total ?? 0);
        setByIndustry(res.by_industry ?? {});
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <SectionShell title="Agents" subtitle="AI Knowledge Workers">
      {/* Industry breakdown */}
      {!loading && Object.keys(byIndustry).length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap text-xs text-muted-foreground tracking-tighter">
          <span className="tabular-nums font-medium text-foreground">
            {total} agents
          </span>
          <span>—</span>
          {Object.entries(byIndustry).map(([industry, count]) => (
            <span key={industry} className="capitalize tabular-nums">
              {industry}: {count}
            </span>
          ))}
        </div>
      )}

      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          {
            key: 'industry',
            label: 'Industry',
            className: 'hidden md:table-cell',
            render: (a: Agent) => (
              <span className="capitalize">{a.industry}</span>
            ),
          },
          {
            key: 'archetype',
            label: 'Archetype',
            className: 'hidden lg:table-cell',
            render: (a: Agent) => (
              <span className="capitalize">{a.archetype}</span>
            ),
          },
          {
            key: 'is_valid',
            label: 'Valid',
            render: (a: Agent) => (
              <StatusBadge
                label={a.is_valid ? 'Valid' : 'Invalid'}
                variant={a.is_valid ? 'success' : 'error'}
              />
            ),
          },
          {
            key: 'description',
            label: 'Description',
            className: 'hidden xl:table-cell',
            render: (a: Agent) => (
              <span className="text-xs text-muted-foreground truncate max-w-[200px] block">
                {a.description}
              </span>
            ),
          },
        ]}
        data={agents}
        emptyMessage="No agents found"
      />
    </SectionShell>
  );
}
