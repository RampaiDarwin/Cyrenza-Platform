'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/primitives/switch';
import { getAgentGradient } from '@/data/agentGradients';
import { orgApi } from '@/lib/api/org';
import type { OrgSettings, Industry } from '@/lib/api/org';
import { agentsApi } from '@/lib/api';
import type { Agent } from '@/lib/api';

// =============================================================================
// CONSTANTS
// =============================================================================

const ALL_INDUSTRIES: { id: Industry; label: string; description: string }[] = [
  { id: 'business', label: 'Business', description: 'General business operations and strategy' },
  { id: 'commercial_real_estate', label: 'Commercial Real Estate', description: 'CRE analysis, valuation, and management' },
  { id: 'consulting', label: 'Consulting', description: 'Management and strategy consulting' },
  { id: 'finance', label: 'Finance', description: 'Financial analysis, risk, and compliance' },
  { id: 'insurance', label: 'Insurance', description: 'Underwriting, claims, and policy analysis' },
  { id: 'legal', label: 'Legal', description: 'Legal research, contracts, and compliance' },
  { id: 'marketing', label: 'Marketing', description: 'Marketing strategy, content, and analytics' },
  { id: 'residential_real_estate', label: 'Residential Real Estate', description: 'Property analysis and transactions' },
];

const MODEL_TIERS: { id: string; label: string; input: string; output: string }[] = [
  { id: 'basic', label: 'Basic', input: '$0.10', output: '$0.40' },
  { id: 'standard', label: 'Standard', input: '$0.80', output: '$4.00' },
  { id: 'advanced', label: 'Advanced', input: '$3.00', output: '$15.00' },
  { id: 'expert', label: 'Expert', input: '$3.00', output: '$15.00' },
  { id: 'frontier', label: 'Frontier', input: '$15.00', output: '$75.00' },
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function IndustriesAgentsSection() {
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedIndustry, setExpandedIndustry] = useState<string | null>(null);
  const [savingIndustry, setSavingIndustry] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [settingsData, agentsData] = await Promise.all([
        orgApi.getSettings(),
        agentsApi.list(),
      ]);
      setSettings(settingsData);
      setAgents(agentsData.items);
    } catch (err) {
      console.error('Failed to load industries/agents settings', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleTierChange = useCallback(
    async (tier: string) => {
      if (!settings) return;
      // Optimistic update
      setSettings((prev) =>
        prev ? { ...prev, settings: { ...prev.settings, default_model_tier: tier } } : prev
      );
      try {
        await orgApi.updateSettings({ default_model_tier: tier });
      } catch (err) {
        console.error('Failed to update model tier', err);
        // Revert
        fetchData();
      }
    },
    [settings, fetchData]
  );

  const handleIndustryToggle = useCallback(
    async (industry: Industry, currentlyEnabled: boolean) => {
      if (!settings) return;
      setSavingIndustry(industry);

      // Optimistic update
      setSettings((prev) => {
        if (!prev) return prev;
        const updated = currentlyEnabled
          ? prev.enabled_industries.filter((i) => i !== industry)
          : [...prev.enabled_industries, industry];
        return { ...prev, enabled_industries: updated };
      });

      try {
        if (currentlyEnabled) {
          const res = await orgApi.removeIndustry(industry);
          setSettings((prev) =>
            prev ? { ...prev, enabled_industries: res.enabled_industries } : prev
          );
        } else {
          const res = await orgApi.addIndustry(industry);
          setSettings((prev) =>
            prev ? { ...prev, enabled_industries: res.enabled_industries } : prev
          );
        }
      } catch (err) {
        console.error('Failed to toggle industry', err);
        fetchData();
      } finally {
        setSavingIndustry(null);
      }
    },
    [settings, fetchData]
  );

  const handleAgentToggle = useCallback(
    async (agentId: string) => {
      if (!settings) return;
      const disabled = settings.settings.disabled_agents || [];
      const isDisabled = disabled.includes(agentId);
      const updated = isDisabled
        ? disabled.filter((id) => id !== agentId)
        : [...disabled, agentId];

      // Optimistic
      setSettings((prev) =>
        prev ? { ...prev, settings: { ...prev.settings, disabled_agents: updated } } : prev
      );

      try {
        await orgApi.updateSettings({ disabled_agents: updated });
      } catch (err) {
        console.error('Failed to toggle agent', err);
        fetchData();
      }
    },
    [settings, fetchData]
  );

  const agentsForIndustry = useCallback(
    (industryId: string) => agents.filter((a) => a.industry === industryId),
    [agents]
  );

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  const activeTier = settings.settings.default_model_tier;

  return (
    <div className="space-y-1">
      {/* ================================================================= */}
      {/* MODEL TIER */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Default Model Tier
        </p>
        <div className="flex flex-wrap gap-2">
          {MODEL_TIERS.map((tier) => {
            const isActive = activeTier === tier.id;
            return (
              <button
                key={tier.id}
                onClick={() => handleTierChange(tier.id)}
                className={cn(
                  'px-4 py-2 rounded-md text-xs font-normal tracking-[-0.025em] transition-colors',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'border border-border text-muted-foreground hover:text-foreground'
                )}
              >
                <span className="block">{tier.label}</span>
                <span className="block mt-0.5 opacity-70">
                  {tier.input} / {tier.output}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-3">
          Price per 1M tokens (input / output)
        </p>
      </div>

      {/* ================================================================= */}
      {/* INDUSTRIES GRID */}
      {/* ================================================================= */}
      <div>
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Enabled Verticals
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          Select which industry agents your organization can access. 10 agents per vertical.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_INDUSTRIES.map((industry) => {
            const isEnabled = settings.enabled_industries.includes(industry.id);
            const isSaving = savingIndustry === industry.id;
            const isExpanded = expandedIndustry === industry.id;
            const industryAgents = agentsForIndustry(industry.id);

            return (
              <div key={industry.id} className="p-6 border bg-card border-border">
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium tracking-[-0.025em] text-foreground">
                      {industry.label}
                    </p>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                      {industry.description}
                    </p>
                  </div>
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={() => handleIndustryToggle(industry.id, isEnabled)}
                    disabled={isSaving}
                  />
                </div>

                {/* Agent expand toggle */}
                {isEnabled && industryAgents.length > 0 && (
                  <div className="mt-3">
                    <button
                      onClick={() =>
                        setExpandedIndustry(isExpanded ? null : industry.id)
                      }
                      className="flex items-center gap-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3 h-3" />
                          Hide agents
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3 h-3" />
                          Show agents ({industryAgents.length})
                        </>
                      )}
                    </button>

                    {/* Agent list */}
                    {isExpanded && (
                      <div className="mt-3 space-y-2">
                        {industryAgents.map((agent) => {
                          const isAgentDisabled =
                            (settings.settings.disabled_agents || []).includes(agent.id);
                          return (
                            <div
                              key={agent.id}
                              className="flex items-center justify-between py-2 border-b border-border last:border-b-0"
                            >
                              <div className="flex items-center gap-2.5 flex-1 min-w-0 mr-3">
                                <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
                                  <img
                                    src={getAgentGradient(agent.name, industry.id)}
                                    alt=""
                                    className="w-full h-full object-cover rounded-full"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                                    {agent.name}
                                  </p>
                                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                                    {agent.description}
                                  </p>
                                </div>
                              </div>
                              <Switch
                                checked={!isAgentDisabled}
                                onCheckedChange={() => handleAgentToggle(agent.id)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
