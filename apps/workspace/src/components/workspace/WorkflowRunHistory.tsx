'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Pause,
  Loader2,
  Play,
  ChevronDown,
  Check,
  FolderOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkflowRun, WorkflowTemplate } from '@/stores/workflows/types';

interface WorkflowRunHistoryProps {
  runs: WorkflowRun[];
  templates: Map<string, WorkflowTemplate>;
  isLoading: boolean;
  onSelectRun: (runId: string) => void;
}

const STATUS_CONFIG: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  draft: { icon: Clock, color: 'text-muted-foreground', label: 'Draft' },
  initializing: { icon: Loader2, color: 'text-blue-500', label: 'Starting' },
  in_progress: { icon: Play, color: 'text-blue-500', label: 'In Progress' },
  running: { icon: Play, color: 'text-blue-500', label: 'Running' },
  awaiting_input: { icon: AlertCircle, color: 'text-amber-500', label: 'Awaiting Input' },
  paused: { icon: Pause, color: 'text-muted-foreground', label: 'Paused' },
  completed: { icon: CheckCircle2, color: 'text-green-600', label: 'Completed' },
  failed: { icon: XCircle, color: 'text-red-500', label: 'Failed' },
  cancelled: { icon: XCircle, color: 'text-muted-foreground', label: 'Cancelled' },
};

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'awaiting_input', label: 'Awaiting Input' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function formatDuration(startedAt: string, completedAt?: string): string {
  const start = new Date(startedAt).getTime();
  const end = completedAt ? new Date(completedAt).getTime() : Date.now();
  const seconds = Math.floor((end - start) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

/** Custom dropdown matching Workflows.tsx industry dropdown pattern */
function FilterDropdown({ value, options, onChange }: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedLabel = options.find(o => o.value === value)?.label || options[0]?.label;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-muted text-muted-foreground hover:bg-accent"
      >
        {selectedLabel}
        <ChevronDown className={cn('w-3 h-3 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-44 py-1 border shadow-lg rounded-lg z-10 overflow-hidden bg-card border-border">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className="w-[calc(100%-12px)] mx-1.5 flex items-center justify-between px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-all rounded-lg text-muted-foreground hover:bg-accent"
            >
              {opt.label}
              {value === opt.value && <Check className="w-3 h-3" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function WorkflowRunHistory({ runs, templates, isLoading, onSelectRun }: WorkflowRunHistoryProps) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const templateOptions = useMemo(() => {
    const opts: { value: string; label: string }[] = [{ value: 'all', label: 'All Templates' }];
    const seen = new Set<string>();
    runs.forEach((run) => {
      if (!seen.has(run.template_id)) {
        seen.add(run.template_id);
        const tpl = templates.get(run.template_id);
        opts.push({ value: run.template_id, label: tpl?.name || 'Unknown' });
      }
    });
    return opts;
  }, [runs, templates]);

  const filtered = useMemo(() => {
    return runs
      .filter((r) => statusFilter === 'all' || r.status === statusFilter)
      .filter((r) => templateFilter === 'all' || r.template_id === templateFilter)
      .filter((r) => !searchQuery || r.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
  }, [runs, statusFilter, templateFilter, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Search and Filters — matches My Workflows layout */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative w-full md:w-[calc(33.333%-2px)]">
          <input
            type="text"
            placeholder="Find session..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <FilterDropdown value={statusFilter} options={STATUS_OPTIONS} onChange={setStatusFilter} />
          {templateOptions.length > 2 && (
            <FilterDropdown value={templateFilter} options={templateOptions} onChange={setTemplateFilter} />
          )}
        </div>
      </div>

      {/* Runs grid or empty state */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <FolderOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.07em] mb-2 text-foreground">
            No Sessions Found
          </h3>
          <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
            Start a work session from a template to see it here.
          </p>
        </div>
      ) : (
        <div className="max-w-7xl">
          <div className="grid md:grid-cols-3 gap-1">
            {filtered.map((run) => {
              const config = STATUS_CONFIG[run.status] || STATUS_CONFIG.draft;
              const Icon = config.icon;
              const templateName = templates.get(run.template_id)?.name || 'Unknown';
              const duration = formatDuration(run.started_at, run.completed_at);
              const dateLabel = formatDate(run.started_at);
              const phaseCount = run.phases?.length || 0;
              const completedPhases = run.phases?.filter(p => p.status === 'completed').length || 0;

              return (
                <div
                  key={run.run_id}
                  onClick={() => onSelectRun(run.run_id)}
                  className="relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group bg-card border-border hover:border-border/80"
                >
                  {/* Top row — status + date */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn('inline-flex items-center gap-1 text-[10px] font-normal tracking-wider uppercase', config.color)}>
                      <Icon className={cn('w-3 h-3', run.status === 'in_progress' && 'animate-spin')} />
                      {config.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{dateLabel}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground line-clamp-2 mb-auto">
                    {run.title}
                  </h3>

                  {/* Bottom row — template + duration + phases */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                    <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate max-w-[60%]">
                      {templateName}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
                      {phaseCount > 0 && (
                        <span>{completedPhases}/{phaseCount} phases</span>
                      )}
                      <span>{duration}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
