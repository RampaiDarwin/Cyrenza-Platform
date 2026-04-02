'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { operatorsService } from '@/services';
import type { Operator } from '@/types/api';

export function OperatorsSection() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await operatorsService.list();
        setOperators(res.operators ?? []);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const roleVariant = (role: string) =>
    role === 'SUPER_ADMIN'
      ? 'error'
      : role === 'PLATFORM_ADMIN'
        ? 'warning'
        : ('muted' as const);

  return (
    <SectionShell title="Operators" subtitle="Platform staff management">
      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          {
            key: 'email',
            label: 'Email',
            className: 'hidden md:table-cell',
          },
          {
            key: 'role',
            label: 'Role',
            render: (op: Operator) => (
              <StatusBadge
                label={op.role}
                variant={roleVariant(op.role)}
                dot={false}
              />
            ),
          },
          {
            key: 'is_active',
            label: 'Status',
            render: (op: Operator) => (
              <StatusBadge
                label={op.is_active ? 'Active' : 'Inactive'}
                variant={op.is_active ? 'success' : 'muted'}
              />
            ),
          },
          {
            key: 'last_login',
            label: 'Last Login',
            className: 'hidden lg:table-cell',
            render: (op: Operator) => (
              <span className="tabular-nums text-xs">
                {op.last_login
                  ? new Date(op.last_login).toLocaleString()
                  : '—'}
              </span>
            ),
          },
        ]}
        data={operators}
        emptyMessage="No operators found"
      />
    </SectionShell>
  );
}
