'use client';

/**
 * Personal Workspace Settings
 *
 * Only shown for personal workspaces (is_personal: true).
 * Two settings: default agent and default industry.
 */

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bot, Building2, Check, ChevronDown, Loader2 } from 'lucide-react';
import { workspacesApi } from '@/lib/api';
import { agentsApi } from '@/lib/api';
import { orgApi } from '@/lib/api/org';
import { cn } from '@/lib/utils';
import type { Agent } from '@/lib/api';
import type { WorkspaceUserSettings } from '@/lib/api';
import type { OrgSettings } from '@/lib/api/org';

interface WorkspaceSettingsProps {
  workspaceId: string;
}

export default function WorkspaceSettings({ workspaceId }: WorkspaceSettingsProps) {
  const [settings, setSettings] = useState<WorkspaceUserSettings>({
    default_agent_id: null,
    default_industry: null,
  });
  const [agents, setAgents] = useState<Agent[]>([]);
  const [enabledIndustries, setEnabledIndustries] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [wsSettings, agentResponse, orgSettings] = await Promise.all([
        workspacesApi.getSettings(workspaceId).catch(() => ({ default_agent_id: null, default_industry: null })),
        agentsApi.list().catch(() => ({ items: [] })),
        orgApi.getSettings().catch(() => null),
      ]);
      setSettings(wsSettings);
      setAgents(agentResponse.items);
      setEnabledIndustries((orgSettings as OrgSettings)?.enabled_industries ?? []);
    } catch {
      // Silent fail — show defaults
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAgentChange = async (agentId: string | null) => {
    setIsSaving(true);
    setAgentDropdownOpen(false);
    const prev = settings.default_agent_id;
    setSettings(s => ({ ...s, default_agent_id: agentId }));
    try {
      await workspacesApi.updateSettings(workspaceId, { default_agent_id: agentId });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch {
      setSettings(s => ({ ...s, default_agent_id: prev }));
    } finally {
      setIsSaving(false);
    }
  };

  const handleIndustryChange = async (industry: string | null) => {
    setIsSaving(true);
    setIndustryDropdownOpen(false);
    const prev = settings.default_industry;
    setSettings(s => ({ ...s, default_industry: industry }));
    try {
      await workspacesApi.updateSettings(workspaceId, { default_industry: industry });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch {
      setSettings(s => ({ ...s, default_industry: prev }));
    } finally {
      setIsSaving(false);
    }
  };

  const selectedAgent = agents.find(a => a.id === settings.default_agent_id);

  const INDUSTRY_LABELS: Record<string, string> = {
    business: 'Business',
    commercial_real_estate: 'Commercial Real Estate',
    consulting: 'Consulting',
    finance: 'Finance',
    insurance: 'Insurance',
    legal: 'Legal',
    marketing: 'Marketing',
    residential_real_estate: 'Residential Real Estate',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <p className="text-sm font-normal tracking-[-0.025em] mb-6 text-muted-foreground">
        Default agent and industry for this personal workspace
      </p>

      {/* Default Agent */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Default Agent
        </h3>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          Choose which agent handles your messages by default. Auto-routing still overrides when your message clearly fits a different agent.
        </p>

        <div className="relative">
          <button
            onClick={() => setAgentDropdownOpen(!agentDropdownOpen)}
            disabled={isSaving}
            className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none font-normal tracking-[-0.025em] text-foreground disabled:opacity-50"
          >
            <span className={cn(!selectedAgent && 'text-muted-foreground')}>
              {selectedAgent ? selectedAgent.name : 'Auto (let Cyrenza decide)'}
            </span>
            <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', agentDropdownOpen && 'rotate-180')} />
          </button>

          {agentDropdownOpen && (
            <div className="dropdown-reveal absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
              <button
                onClick={() => handleAgentChange(null)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground hover:bg-accent/50 transition-colors"
              >
                {!settings.default_agent_id && <Check className="w-3.5 h-3.5 text-foreground" />}
                {settings.default_agent_id && <span className="w-3.5" />}
                Auto (let Cyrenza decide)
              </button>
              {agents.map(agent => (
                <button
                  key={agent.id}
                  onClick={() => handleAgentChange(agent.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground hover:bg-accent/50 transition-colors"
                >
                  {settings.default_agent_id === agent.id && <Check className="w-3.5 h-3.5 text-foreground" />}
                  {settings.default_agent_id !== agent.id && <span className="w-3.5" />}
                  <span className="truncate">{agent.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{agent.industry}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Default Industry */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          Default Industry
        </h3>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          Filter agents by industry. Agents from your default industry get a routing boost.
        </p>

        <div className="relative">
          <button
            onClick={() => setIndustryDropdownOpen(!industryDropdownOpen)}
            disabled={isSaving}
            className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none font-normal tracking-[-0.025em] text-foreground disabled:opacity-50"
          >
            <span className={cn(!settings.default_industry && 'text-muted-foreground')}>
              {settings.default_industry
                ? INDUSTRY_LABELS[settings.default_industry] ?? settings.default_industry
                : 'All industries'}
            </span>
            <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', industryDropdownOpen && 'rotate-180')} />
          </button>

          {industryDropdownOpen && (
            <div className="dropdown-reveal absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
              <button
                onClick={() => handleIndustryChange(null)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground hover:bg-accent/50 transition-colors"
              >
                {!settings.default_industry && <Check className="w-3.5 h-3.5 text-foreground" />}
                {settings.default_industry && <span className="w-3.5" />}
                All industries
              </button>
              {enabledIndustries.map(ind => (
                <button
                  key={ind}
                  onClick={() => handleIndustryChange(ind)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground hover:bg-accent/50 transition-colors"
                >
                  {settings.default_industry === ind && <Check className="w-3.5 h-3.5 text-foreground" />}
                  {settings.default_industry !== ind && <span className="w-3.5" />}
                  {INDUSTRY_LABELS[ind] ?? ind}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background rounded-md z-50"
        >
          <Check className="w-4 h-4" />
          <span className="text-sm font-normal tracking-[-0.025em]">Settings saved</span>
        </motion.div>
      )}
    </div>
  );
}
