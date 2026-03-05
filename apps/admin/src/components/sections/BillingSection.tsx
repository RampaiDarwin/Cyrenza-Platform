'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { DollarSign, TrendingUp, CreditCard, Percent } from 'lucide-react';
import { billingService } from '@/services';
import type { BillingOverview } from '@/types/api';

export function BillingSection() {
  const [billing, setBilling] = useState<BillingOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await billingService.getOverview();
        setBilling(data);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <SectionShell title="Billing" subtitle="Revenue & subscriptions">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Billing" subtitle="Revenue & subscriptions">
      {billing && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-1 mb-1">
            <StatCard
              label="MRR"
              value={`$${billing.mrr?.toLocaleString() ?? '0'}`}
              icon={DollarSign}
            />
            <StatCard
              label="ARR"
              value={`$${billing.arr?.toLocaleString() ?? '0'}`}
              icon={TrendingUp}
            />
            <StatCard
              label="Active Subscriptions"
              value={billing.active_subscriptions}
              icon={CreditCard}
            />
            <StatCard
              label="Churn Rate"
              value={`${billing.churn_rate?.toFixed(1) ?? '0'}%`}
              icon={Percent}
            />
          </div>

          <div className="grid grid-cols-2 gap-1 mb-1">
            <StatCard
              label="Total Revenue"
              value={`$${billing.total_revenue?.toLocaleString() ?? '0'}`}
            />
            <StatCard
              label="Avg Revenue / Tenant"
              value={`$${billing.average_revenue_per_tenant?.toLocaleString() ?? '0'}`}
            />
          </div>

          {billing.revenue_by_plan &&
            Object.keys(billing.revenue_by_plan).length > 0 && (
              <div className="border border-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted/30">
                  <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                    Revenue by Plan
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {Object.entries(billing.revenue_by_plan).map(
                    ([plan, amount]) => (
                      <div
                        key={plan}
                        className="flex items-center justify-between px-4 py-3"
                      >
                        <span className="text-sm tracking-tighter text-foreground capitalize">
                          {plan}
                        </span>
                        <span className="text-sm tracking-tighter text-foreground tabular-nums">
                          ${amount.toLocaleString()}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
        </>
      )}
    </SectionShell>
  );
}
