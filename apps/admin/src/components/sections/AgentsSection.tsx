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

  useEffect(() => {
    async function load() {
      try {
        const res = await agentsService.list();
        setAgents(Array.isArray(res) ? res : []);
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
      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'type', label: 'Type', className: 'hidden md:table-cell' },
          {
            key: 'industry',
            label: 'Industry',
            className: 'hidden lg:table-cell',
          },
          {
            key: 'status',
            label: 'Status',
            render: (a: Agent) => (
              <StatusBadge
                label={a.status}
                variant={a.status === 'active' ? 'success' : 'muted'}
              />
            ),
          },
          { key: 'model', label: 'Model', className: 'hidden xl:table-cell' },
        ]}
        data={agents}
        emptyMessage="No agents found"
      />
    </SectionShell>
  );
}
