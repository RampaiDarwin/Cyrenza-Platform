import React, { useState } from 'react';
import { ChevronRight, Database, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
interface ContextInfo {
  documents_used: Array<{ id: string; title: string; relevance: number }>;
  memory_accessed: boolean;
  memory_included: boolean;
  web_search_used: boolean;
  total_context_tokens: number;
  elements_count: number;
  total_tokens: number;
  workspace_context: boolean;
  conversation_history_turns: number;
}

interface ContextPanelProps {
  context: ContextInfo;
  className?: string;
}

/**
 * Collapsible context transparency panel — shows what context was compiled.
 * Collapsed by default. Expands to show full context breakdown.
 */
export const ContextPanel: React.FC<ContextPanelProps> = React.memo(({
  context,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const summaryParts: string[] = [];
  summaryParts.push(`${context.elements_count} sources`);
  summaryParts.push(`${context.total_tokens.toLocaleString()} tokens`);

  return (
    <div className={cn('mb-2', className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 cursor-pointer select-none px-2.5 py-1.5 -mx-2.5 rounded-md w-[calc(100%+20px)] transition-colors duration-150',
          !isOpen && 'hover:bg-muted/60 active:bg-muted',
        )}
      >
        <Database className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" />
        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 flex-1 text-left">
          Using {summaryParts.join(' · ')}
        </span>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/40">
          {context.memory_included && <span>Memory</span>}
          {context.workspace_context && <span>Workspace</span>}
          {context.conversation_history_turns > 0 && (
            <span>{context.conversation_history_turns} turns</span>
          )}
        </div>
        <ChevronRight
          className={cn(
            'w-3 h-3 text-muted-foreground/40 flex-shrink-0 transition-transform duration-200 ease-out',
            isOpen && 'rotate-90',
          )}
        />
      </button>
      {isOpen && (
        <div className="mt-1 ml-1 pl-3 border-l border-border/40 space-y-1 pb-1">
          <Row label="Elements" value={`${context.elements_count} context elements`} />
          <Row label="Total tokens" value={context.total_tokens.toLocaleString()} />
          <BoolRow label="Memory" value={context.memory_included} />
          <BoolRow label="Workspace" value={context.workspace_context} />
          <Row label="History" value={`${context.conversation_history_turns} conversation turns`} />
        </div>
      )}
    </div>
  );
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/50">{label}</span>
      <span className="text-xs font-normal tracking-[-0.07em] text-foreground/70">{value}</span>
    </div>
  );
}

function BoolRow({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/50">{label}</span>
      {value ? (
        <span className="flex items-center gap-1 text-xs text-foreground/70">
          <Check className="w-2.5 h-2.5" /> Included
        </span>
      ) : (
        <span className="flex items-center gap-1 text-xs text-muted-foreground/40">
          <X className="w-2.5 h-2.5" /> Not included
        </span>
      )}
    </div>
  );
}

ContextPanel.displayName = 'ContextPanel';

export default ContextPanel;
