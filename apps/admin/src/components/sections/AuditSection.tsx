'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { auditService } from '@/services';
import type { AuditLog } from '@/types/api';

export function AuditSection() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await auditService.getLogs({ limit: 50 });
        const items = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setLogs(items);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <SectionShell title="Audit Logs" subtitle="Platform activity trail">
      <DataTable
        loading={loading}
        columns={[
          {
            key: 'timestamp',
            label: 'Time',
            render: (log: AuditLog) => (
              <span className="tabular-nums text-xs">
                {log.timestamp
                  ? new Date(log.timestamp).toLocaleString()
                  : '—'}
              </span>
            ),
          },
          { key: 'actor', label: 'Actor' },
          {
            key: 'actor_type',
            label: 'Type',
            className: 'hidden md:table-cell',
            render: (log: AuditLog) => (
              <StatusBadge
                label={log.actor_type}
                variant="muted"
                dot={false}
              />
            ),
          },
          { key: 'action', label: 'Action' },
          {
            key: 'resource_type',
            label: 'Resource',
            className: 'hidden lg:table-cell',
          },
          {
            key: 'ip_address',
            label: 'IP',
            className: 'hidden xl:table-cell',
            render: (log: AuditLog) => (
              <span className="font-mono text-xs">{log.ip_address}</span>
            ),
          },
        ]}
        data={logs}
        emptyMessage="No audit logs found"
      />
    </SectionShell>
  );
}
