import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/overlay/popover';

export interface ProfessionalFilterDefinition {
  id: string;
  label: string;
  active: boolean;
  valueLabel?: string;
  editor: ReactNode;
  clear: () => void;
}

export function ProfessionalFilters({
  filters,
  onClearAll,
}: {
  filters: ProfessionalFilterDefinition[];
  onClearAll: () => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const active = filters.filter((filter) => filter.active);
  const available = filters.filter((filter) => !filter.active);
  const editing = filters.find((filter) => filter.id === editingId);

  useEffect(() => {
    if (!addOpen) setEditingId(null);
  }, [addOpen]);
  useEffect(() => {
    if (addOpen && editingId && filters.find((filter) => filter.id === editingId)?.active) {
      setAddOpen(false);
      setEditingId(null);
    }
  }, [addOpen, editingId, filters]);

  return (
    <div className="flex min-w-0 shrink-0 flex-nowrap items-center gap-2">
      {active.map((filter) => (
        <Popover key={filter.id}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="ui-control-copy inline-flex h-8 max-w-[18rem] items-center gap-1.5 rounded-md bg-muted px-3 text-foreground transition-colors hover:bg-accent focus:outline-none focus-visible:outline-none data-[state=open]:bg-accent"
              aria-label={`Change ${filter.label} filter`}
            >
              <span className="truncate">{filter.label}: {filter.valueLabel}</span>
              <X
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                aria-label={`Remove ${filter.label} filter`}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  filter.clear();
                }}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" sideOffset={6} className="w-80 rounded-lg border-border p-2 shadow-lg">
            <FilterEditor title={filter.label} onClear={filter.clear}>{filter.editor}</FilterEditor>
          </PopoverContent>
        </Popover>
      ))}

      {available.length > 0 && (
        <Popover open={addOpen} onOpenChange={setAddOpen}>
          <PopoverTrigger asChild>
            <button type="button" className="ui-control-copy inline-flex h-8 items-center rounded-md bg-muted px-3 text-foreground transition-colors hover:bg-accent focus:outline-none focus-visible:outline-none data-[state=open]:bg-accent">
              Filter
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" sideOffset={6} className="w-80 rounded-lg border-border p-1 shadow-lg">
            {editing ? (
              <div className="p-1">
                <button type="button" onClick={() => setEditingId(null)} className="ui-control-copy mb-1 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus-visible:outline-none">
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Filters
                </button>
                <FilterEditor title={editing.label}>{editing.editor}</FilterEditor>
              </div>
            ) : (
              <div>
                <p className="ui-control-copy px-3 py-1.5 text-muted-foreground">Add a filter</p>
                <div className="max-h-72 space-y-0.5 overflow-y-auto pb-1">
                  {available.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setEditingId(filter.id)}
                      className="ui-control-copy mx-1.5 flex w-[calc(100%-0.75rem)] items-center justify-between rounded-lg px-2 py-1.5 text-left text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent focus:outline-none focus-visible:outline-none"
                    >
                      <span>{filter.label}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </PopoverContent>
        </Popover>
      )}

      {active.length > 1 && (
        <button type="button" onClick={onClearAll} className="ui-control-copy h-8 rounded-md px-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:outline-none">
          Clear all
        </button>
      )}
    </div>
  );
}

function FilterEditor({ title, children, onClear }: { title: string; children: ReactNode; onClear?: () => void }) {
  return (
    <div className="p-1">
      <div className="mb-1 flex items-center justify-between gap-4 px-2 py-1">
        <p className="ui-control-copy text-muted-foreground">{title}</p>
        {onClear && <button type="button" onClick={onClear} className="ui-control-copy rounded-md px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:outline-none">Remove</button>}
      </div>
      {children}
    </div>
  );
}

export interface FilterOption {
  value: string;
  label: string;
  group?: string;
}

export function FilterOptionPicker({
  value,
  options,
  onChange,
  searchable = false,
  searchPlaceholder = 'Find a value',
}: {
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, query]);

  return (
    <div>
      {searchable && (
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          className="workspace-input-copy mb-2 h-8 w-full rounded-md border border-transparent bg-muted px-3 text-foreground shadow-none outline-none"
        />
      )}
      <div className="max-h-64 space-y-0.5 overflow-y-auto">
        {visible.map((option, index) => {
          const showGroup = option.group && option.group !== visible[index - 1]?.group;
          return (
            <div key={option.value}>
              {showGroup && <p className="px-2 pb-1 pt-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">{option.group}</p>}
              <button
                type="button"
                onClick={() => onChange(option.value)}
                className="ui-control-copy flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent focus:outline-none focus-visible:outline-none"
              >
                <span>{option.label}</span>
                {value === option.value && <Check className="h-3.5 w-3.5" />}
              </button>
            </div>
          );
        })}
        {visible.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">No matching values.</p>}
      </div>
    </div>
  );
}

export function FilterTextValue({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: 'text' | 'number' | 'date';
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => onChange(draft.trim());
  return (
    <input
      type={type}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit();
          event.currentTarget.blur();
        }
      }}
      placeholder={placeholder}
      className="workspace-input-copy h-8 w-full rounded-md border border-transparent bg-muted px-3 text-foreground shadow-none outline-none"
    />
  );
}

export function FilterRange({
  from,
  to,
  onFrom,
  onTo,
  type = 'date',
  fromLabel = 'From',
  toLabel = 'To',
}: {
  from: string;
  to: string;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  type?: 'date' | 'number';
  fromLabel?: string;
  toLabel?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="space-y-1 text-xs text-muted-foreground"><span>{fromLabel}</span><input type={type} value={from} onChange={(event) => onFrom(event.target.value)} className="workspace-input-copy h-8 w-full rounded-md border border-transparent bg-muted px-2 text-foreground shadow-none outline-none" /></label>
      <label className="space-y-1 text-xs text-muted-foreground"><span>{toLabel}</span><input type={type} value={to} onChange={(event) => onTo(event.target.value)} className="workspace-input-copy h-8 w-full rounded-md border border-transparent bg-muted px-2 text-foreground shadow-none outline-none" /></label>
    </div>
  );
}
