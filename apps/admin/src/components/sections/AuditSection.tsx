'use client';

import { useCallback, useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { auditService } from '@/services';
import type { AuditLog } from '@/types/api';

export function AuditSection() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await auditService.getLogs({
        page_size: 50,
        q: search || undefined,
        action: actionFilter || undefined,
      });
      setLogs(res.logs ?? []);
      setTotal(res.total ?? 0);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }, [actionFilter, search]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SectionShell title="Audit Logs" subtitle="Platform activity trail">
      {/* Filters */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search actions, resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md w-64 focus:outline-none focus:ring-1 focus:ring-foreground/20"
        />
        <input
          type="text"
          placeholder="Filter by action prefix..."
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md w-52 focus:outline-none focus:ring-1 focus:ring-foreground/20"
        />
        <span className="text-xs text-muted-foreground tracking-tighter ml-auto tabular-nums">
          {total} total
        </span>
      </div>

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
          { key: 'actor_id', label: 'Actor' },
          { key: 'action', label: 'Action' },
          {
            key: 'resource_type',
            label: 'Resource',
            className: 'hidden md:table-cell',
          },
          {
            key: 'resource_id',
            label: 'Resource ID',
            className: 'hidden lg:table-cell',
            render: (log: AuditLog) => (
              <span className="font-mono text-xs truncate max-w-[160px] block">
                {log.resource_id}
              </span>
            ),
          },
          {
            key: 'tenant_id',
            label: 'Tenant',
            className: 'hidden xl:table-cell',
            render: (log: AuditLog) => (
              <span className="font-mono text-xs truncate max-w-[120px] block">
                {log.tenant_id || '—'}
              </span>
            ),
          },
        ]}
        data={logs}
        emptyMessage="No audit logs found"
      />
    </SectionShell>
  );
}
