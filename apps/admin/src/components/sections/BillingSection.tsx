'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatCard } from '@/components/ui/StatCard';
import { Building2, CreditCard, Zap, Coins } from 'lucide-react';
import { billingService } from '@/services';
import type { RevenueOverviewResponse } from '@/types/api';

export function BillingSection() {
  const [revenue, setRevenue] = useState<RevenueOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await billingService.getOverview();
        setRevenue(data);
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
      <SectionShell title="Revenue" subtitle="Billing & usage overview">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Revenue" subtitle="Billing & usage overview">
      {revenue && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-1 mb-1">
            <StatCard
              label="Total Customers"
              value={revenue.total_customers}
              icon={Building2}
            />
            <StatCard
              label="Paying Customers"
              value={revenue.paying_customers}
              icon={CreditCard}
            />
            <StatCard
              label="Runs This Month"
              value={revenue.total_runs_this_month}
              icon={Zap}
            />
            <StatCard
              label="Tokens This Month"
              value={revenue.total_tokens_this_month}
              icon={Coins}
            />
          </div>

          {/* Tier breakdown */}
          {revenue.tier_breakdown &&
            Object.keys(revenue.tier_breakdown).length > 0 && (
              <div className="border border-border overflow-hidden mb-1">
                <div className="px-4 py-3 border-b border-border bg-muted/30">
                  <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                    Tier Breakdown
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {Object.entries(revenue.tier_breakdown).map(
                    ([tier, count]) => (
                      <div
                        key={tier}
                        className="flex items-center justify-between px-4 py-3"
                      >
                        <span className="text-sm tracking-tighter text-foreground capitalize">
                          {tier}
                        </span>
                        <span className="text-sm tracking-tighter text-foreground tabular-nums">
                          {count}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

          {/* Top customers by usage */}
          {revenue.top_customers_by_usage?.length > 0 && (
            <div className="border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium tracking-tighter text-muted-foreground uppercase">
                  Top Customers by Usage
                </p>
              </div>
              <div className="divide-y divide-border">
                {revenue.top_customers_by_usage.map((cust) => (
                  <div
                    key={cust.tenant_id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div>
                      <span className="text-sm tracking-tighter text-foreground font-medium">
                        {cust.name}
                      </span>
                      <span className="text-xs text-muted-foreground tracking-tighter ml-2 capitalize">
                        {cust.plan}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground tracking-tighter">
                      <span className="tabular-nums">
                        {cust.runs.toLocaleString()} runs
                      </span>
                      <span className="tabular-nums">
                        {cust.tokens.toLocaleString()} tokens
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </SectionShell>
  );
}
