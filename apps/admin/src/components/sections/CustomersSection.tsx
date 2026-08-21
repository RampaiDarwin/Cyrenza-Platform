'use client';

import { useCallback, useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { customersService } from '@/services';
import type { Customer } from '@/types/api';

export function CustomersSection() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customersService.list({
        q: search || undefined,
        status: (statusFilter as 'active' | 'suspended' | 'deleted') || undefined,
        plan: planFilter || undefined,
      });
      setCustomers(res.customers ?? []);
      setTotal(res.total ?? 0);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }, [planFilter, search, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const statusVariant = (s: string) =>
    s === 'active'
      ? 'success'
      : s === 'suspended'
        ? 'error'
        : ('muted' as const);

  return (
    <SectionShell title="Customers" subtitle="Manage platform customers">
      {/* Filters */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by name, slug, or org_id..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md w-64 focus:outline-none focus:ring-1 focus:ring-foreground/20"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="deleted">Deleted</option>
        </select>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
        >
          <option value="">All plans</option>
          <option value="starter">Starter</option>
          <option value="business">Business</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <span className="text-xs text-muted-foreground tracking-tighter ml-auto tabular-nums">
          {total} total
        </span>
      </div>

      <DataTable
        loading={loading}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'slug', label: 'Slug', className: 'hidden md:table-cell' },
          {
            key: 'status',
            label: 'Status',
            render: (c: Customer) => (
              <StatusBadge label={c.status} variant={statusVariant(c.status)} />
            ),
          },
          {
            key: 'plan_id',
            label: 'Plan',
            className: 'hidden lg:table-cell',
            render: (c: Customer) => (
              <span className="capitalize">{c.plan_id}</span>
            ),
          },
          {
            key: 'member_count',
            label: 'Members',
            className: 'hidden lg:table-cell',
            render: (c: Customer) => (
              <span className="tabular-nums">{c.member_count}</span>
            ),
          },
          {
            key: 'workspace_count',
            label: 'Workspaces',
            className: 'hidden xl:table-cell',
            render: (c: Customer) => (
              <span className="tabular-nums">{c.workspace_count}</span>
            ),
          },
          {
            key: 'enabled_industries',
            label: 'Industries',
            className: 'hidden xl:table-cell',
            render: (c: Customer) => (
              <span className="text-xs text-muted-foreground">
                {c.enabled_industries?.join(', ') || '—'}
              </span>
            ),
          },
        ]}
        data={customers}
        emptyMessage="No customers found"
      />
    </SectionShell>
  );
}
