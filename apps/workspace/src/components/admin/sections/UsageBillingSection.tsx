'use client';

import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { orgApi } from '@/lib/api/org';
import type { OrgBilling } from '@/lib/api/org';

// =============================================================================
// HELPERS
// =============================================================================

const fmtTokens = (n: number) => new Intl.NumberFormat('en-US').format(n);
const fmtDollars = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n);
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// =============================================================================
// COMPONENT
// =============================================================================

export default function UsageBillingSection() {
  const [billing, setBilling] = useState<OrgBilling | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBilling = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await orgApi.getBilling();
      setBilling(data);
    } catch (err) {
      console.error('Failed to load billing data', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBilling();
  }, [fetchBilling]);

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading || !billing) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Derived values
  // ---------------------------------------------------------------------------

  const { tokens, cost_usd, plan, enabled_industries, billing_period, by_agent, by_user, warning } = billing;
  const totalAgentTokens = by_agent.reduce((sum, a) => sum + a.tokens, 0) || 1;
  const totalUserTokens = by_user.reduce((sum, u) => sum + u.tokens, 0) || 1;
  const sortedAgents = [...by_agent].sort((a, b) => b.tokens - a.tokens);
  const sortedUsers = [...by_user].sort((a, b) => b.tokens - a.tokens);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-1">
      {/* ================================================================= */}
      {/* WARNING BANNER */}
      {/* ================================================================= */}
      {warning && (
        <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/30">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <p className="text-sm font-normal tracking-[-0.025em] text-amber-600 dark:text-amber-400">
            {warning}
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* STATS ROW */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Token Usage */}
        <div className="p-6 border bg-card border-border">
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-2">
            Token Usage
          </p>
          <p className="text-lg font-normal tracking-[-0.025em] text-foreground">
            {fmtTokens(tokens.used)}{' '}
            <span className="text-muted-foreground">/ {fmtTokens(tokens.limit)}</span>
          </p>
          <div className="mt-3 w-full h-2 bg-border rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                tokens.percent_used < 60
                  ? 'bg-emerald-500'
                  : tokens.percent_used < 80
                    ? 'bg-amber-500'
                    : 'bg-red-500'
              )}
              style={{ width: `${Math.min(tokens.percent_used, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {fmtTokens(tokens.remaining)} remaining
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {tokens.percent_used}% used
            </p>
          </div>
        </div>

        {/* Cost This Period */}
        <div className="p-6 border bg-card border-border">
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-2">
            Cost This Period
          </p>
          <p className="text-lg font-normal tracking-[-0.025em] text-foreground">
            {fmtDollars(cost_usd)}
          </p>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-2">
            {fmtDate(billing_period.start)} &ndash; {fmtDate(billing_period.end)}
          </p>
        </div>

        {/* Plan */}
        <div className="p-6 border bg-card border-border">
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-2">
            Plan
          </p>
          <p className="text-lg font-normal tracking-[-0.025em] text-foreground">
            {plan}
          </p>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-2">
            {enabled_industries.length} vertical{enabled_industries.length !== 1 ? 's' : ''} active
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BY AGENT TABLE */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Usage by Agent
        </p>
        {sortedAgents.length === 0 ? (
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            No agent usage this period
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    Agent Name
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    Tokens Used
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    Runs
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2 w-24">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedAgents.map((agent) => {
                  const pct = Math.round((agent.tokens / totalAgentTokens) * 100);
                  return (
                    <tr key={agent.agent_id} className="border-b border-border last:border-b-0">
                      <td className="py-3 pr-4">
                        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                          {agent.name}
                        </p>
                        <div className="mt-1 w-full h-1.5 bg-border rounded-full overflow-hidden max-w-[160px]">
                          <div
                            className="h-full rounded-full bg-foreground/40 transition-all"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-foreground py-3">
                        {fmtTokens(agent.tokens)}
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-muted-foreground py-3">
                        {fmtTokens(agent.runs)}
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-muted-foreground py-3">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* BY USER TABLE */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Usage by User
        </p>
        {sortedUsers.length === 0 ? (
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            No user usage this period
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    User
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    Tokens Used
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2">
                    Runs
                  </th>
                  <th className="text-right text-xs font-normal tracking-[-0.025em] text-muted-foreground pb-2 w-24">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedUsers.map((user) => {
                  const pct = Math.round((user.tokens / totalUserTokens) * 100);
                  return (
                    <tr key={user.user_id} className="border-b border-border last:border-b-0">
                      <td className="py-3 pr-4">
                        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                          {user.email}
                        </p>
                        <div className="mt-1 w-full h-1.5 bg-border rounded-full overflow-hidden max-w-[160px]">
                          <div
                            className="h-full rounded-full bg-foreground/40 transition-all"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-foreground py-3">
                        {fmtTokens(user.tokens)}
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-muted-foreground py-3">
                        {fmtTokens(user.runs)}
                      </td>
                      <td className="text-right text-sm font-normal tracking-[-0.025em] text-muted-foreground py-3">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
