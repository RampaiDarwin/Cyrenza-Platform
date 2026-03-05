'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { tenantsService } from '@/services';
import type { Tenant } from '@/types/api';

export function TenantsSection() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await tenantsService.list();
        const items = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setTenants(items);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statusVariant = (s: string) =>
    s === 'active'
      ? 'success'
      : s === 'suspended'
        ? 'error'
        : s === 'pending'
          ? 'warning'
          : ('muted' as const);

  return (
    <SectionShell title="Tenants" subtitle="Manage platform tenants">
      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'slug', label: 'Slug', className: 'hidden md:table-cell' },
          {
            key: 'status',
            label: 'Status',
            render: (t: Tenant) => (
              <StatusBadge label={t.status} variant={statusVariant(t.status)} />
            ),
          },
          { key: 'plan', label: 'Plan', className: 'hidden lg:table-cell' },
          {
            key: 'member_count',
            label: 'Members',
            className: 'hidden lg:table-cell',
            render: (t: Tenant) => (
              <span className="tabular-nums">{t.member_count}</span>
            ),
          },
          {
            key: 'owner_email',
            label: 'Owner',
            className: 'hidden xl:table-cell',
          },
        ]}
        data={tenants}
        emptyMessage="No tenants found"
      />
    </SectionShell>
  );
}
