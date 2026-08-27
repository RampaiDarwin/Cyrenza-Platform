import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, X } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { creApi, type DiligenceIssue } from '@/lib/api/cre';
import {
  diligenceStatusLabel,
  documentKindLabel,
  formatProductDate,
  productFieldLabel,
  riskSeverityLabel,
} from '@/lib/product-language';

function evidenceLabel(locator: Record<string, unknown>): string {
  const source = locator.filename
    || locator.source_file_name
    || locator.document_name
    || 'Source';
  const position = [
    locator.page ? `p. ${locator.page}` : null,
    locator.sheet ? `sheet ${locator.sheet}` : null,
    locator.table ? `table ${locator.table}` : null,
    locator.normalized_row ? `row ${locator.normalized_row}` : null,
    locator.cell ? `cell ${locator.cell}` : null,
  ].filter(Boolean);
  return `${source}${position.length ? ` · ${position.join(' · ')}` : ''}`;
}

export function DealDiligence({
  dealId,
  issues,
  canManage,
  onRefresh,
  onOpenEvidence,
}: {
  dealId: string;
  issues: DiligenceIssue[];
  canManage: boolean;
  onRefresh: () => Promise<unknown>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<'all' | DiligenceIssue['status']>('open');
  const [severity, setSeverity] = useState<'all' | DiligenceIssue['severity']>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [owner, setOwner] = useState('all');
  const [blocking, setBlocking] = useState('all');
  const [economicImpact, setEconomicImpact] = useState('all');
  const [selected, setSelected] = useState<DiligenceIssue | null>(null);
  const [resolution, setResolution] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const visible = useMemo(() => issues.filter((issue) => {
    const query = search.trim().toLowerCase();
    if (query && ![issue.title, issue.description, issue.category, issue.impact || ''].some((value) => value.toLowerCase().includes(query))) return false;
    if (status !== 'all' && issue.status !== status) return false;
    if (severity !== 'all' && issue.severity !== severity) return false;
    if (category !== 'all' && issue.category !== category) return false;
    if (owner === 'unassigned' ? issue.owner_user_id : owner !== 'all' && issue.owner_user_id !== owner) return false;
    const isBlocking = issue.severity === 'critical' || issue.severity === 'high';
    if (blocking === 'blocking' && !isBlocking) return false;
    if (blocking === 'non_blocking' && isBlocking) return false;
    if (economicImpact === 'yes' && !issue.impact) return false;
    if (economicImpact === 'no' && issue.impact) return false;
    return true;
  }), [blocking, category, economicImpact, issues, owner, search, severity, status]);
  const categories = Array.from(new Set(issues.map((issue) => issue.category)));
  const owners = Array.from(new Set(issues.map((issue) => issue.owner_user_id).filter(Boolean))) as string[];

  const save = async (nextStatus: DiligenceIssue['status']) => {
    if (!selected) return;
    if (['resolved', 'dismissed'].includes(nextStatus) && resolution.trim().length < 3) return;
    setIsSaving(true);
    try {
      await creApi.updateDiligenceIssue(dealId, selected.issue_id, {
        status: nextStatus,
        resolution: resolution.trim() || undefined,
      });
      setSelected(null);
      setResolution('');
      await onRefresh();
    } finally {
      setIsSaving(false);
    }
  };

  if (issues.length === 0) {
    return (
      <EmptyState
        title="No material issues are recorded"
        description="Material findings connected to this assignment will appear here with their evidence and required resolution."
      />
    );
  }

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="grid flex-1 gap-2 md:grid-cols-[minmax(12rem,1fr)_repeat(6,minmax(8rem,auto))]">
          <SearchField aria-label="Search Diligence" placeholder="Search findings" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
            <SelectTrigger className="h-8 w-[124px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border">
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_review">In review</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="dismissed">Dismissed</SelectItem>
              <SelectItem value="accepted_risk">Accepted unresolved</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
          <DiligenceSelect label="Category" value={category} onChange={setCategory} items={categories} />
          <DiligenceSelect label="Owner" value={owner} onChange={setOwner} items={owners} includeUnassigned />
          <DiligenceSelect label="Blocking" value={blocking} onChange={setBlocking} items={['blocking', 'non_blocking']} />
          <DiligenceSelect label="Economic impact" value={economicImpact} onChange={setEconomicImpact} items={['yes', 'no']} />
          <Select value={severity} onValueChange={(value) => setSeverity(value as typeof severity)}>
            <SelectTrigger className="h-8 w-[140px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border">
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground">{visible.length} issues</span>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-[960px] text-left">
          <TableHeader>
            <TableRow className="text-xs text-muted-foreground hover:bg-transparent">
              {['Finding', 'Category', 'Severity', 'Materiality', 'Economic consequence', 'Status', 'Owner', 'Required resolution', 'Source', 'Related Work', 'Updated'].map((label) => (
                <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((issue) => (
              <TableRow
                key={issue.issue_id}
                onClick={() => {
                  setSelected(issue);
                  setResolution(issue.resolution || '');
                }}
                className="cursor-pointer align-top text-sm"
              >
                <TableCell className="max-w-72 px-3 py-3 text-foreground">
                  <p>{issue.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{issue.description}</p>
                </TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{productFieldLabel(issue.category, 'Other')}</TableCell>
                <TableCell className="px-3 py-3 text-foreground">{riskSeverityLabel(issue.severity)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{issue.severity === 'critical' || issue.severity === 'high' ? 'Material' : 'Monitor'}</TableCell>
                <TableCell className="max-w-56 px-3 py-3 text-muted-foreground">{issue.impact || '—'}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{diligenceStatusLabel(issue.status)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{issue.owner?.name || issue.owner_user_id || 'Unassigned'}</TableCell>
                <TableCell className="max-w-56 px-3 py-3 text-muted-foreground">{issue.recommendation || (issue.due_date ? `Due ${formatProductDate(issue.due_date)}` : '—')}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{issue.evidence.length ? `${issue.evidence.length} source${issue.evidence.length === 1 ? '' : 's'}` : '—'}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">—</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatProductDate(issue.updated_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selected && (
        <div className="mt-5 border-y border-border py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm text-foreground">{selected.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{selected.description}</p>
              {selected.recommendation && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{selected.recommendation}</p>
              )}
            </div>
            <button type="button" onClick={() => setSelected(null)} title="Close issue" className="ui-control-copy">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {selected.evidence.map((item, index) => {
              const fileId = item.vault_file_id;
              const locator = (item.source_locator || {}) as Record<string, unknown>;
              if (typeof fileId !== 'string') return null;
              return (
                <button
                  key={`${fileId}-${index}`}
                  type="button"
                  onClick={() => void onOpenEvidence(fileId)}
                  className="ui-control-copy inline-flex items-center gap-1 bg-muted px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
                >
                  {item.document_kind ? documentKindLabel(String(item.document_kind)) : 'Source'}
                  {Object.keys(locator).length ? ` · ${evidenceLabel(locator)}` : ''}
                  <ExternalLink className="h-3 w-3" />
                </button>
              );
            })}
          </div>
          <div className="mt-4 grid gap-4 border-y border-border py-4 sm:grid-cols-2 lg:grid-cols-4"><IssueFact label="Materiality" value={selected.severity === 'critical' || selected.severity === 'high' ? 'Material' : 'Monitor'} /><IssueFact label="Economic impact" value={selected.impact || 'Not established'} /><IssueFact label="Responsible professional" value={selected.owner?.name || selected.owner_user_id || 'Unassigned'} /><IssueFact label="Required resolution" value={selected.recommendation || 'Not established'} /><IssueFact label="Related variance" value={selected.source_variance_id || 'None'} /><IssueFact label="Status" value={diligenceStatusLabel(selected.status)} /><IssueFact label="Resolution" value={selected.resolution || 'Not resolved'} /><IssueFact label="Updated" value={formatProductDate(selected.updated_at)} /></div>
          <textarea
            value={resolution}
            readOnly={!canManage}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Resolution note"
            className="mt-4 min-h-20 w-full max-w-2xl resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {canManage && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" disabled={isSaving} onClick={() => void save('in_review')} className="ui-control-copy bg-muted px-3 py-2 text-foreground disabled:opacity-40">
                Mark in review
              </button>
              <button type="button" disabled={resolution.trim().length < 3 || isSaving} onClick={() => void save('resolved')} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">
                Resolve
              </button>
              <button type="button" disabled={resolution.trim().length < 3 || isSaving} onClick={() => void save('dismissed')} className="ui-control-copy px-3 py-2 text-muted-foreground disabled:opacity-40">
                Dismiss
              </button>
              <button type="button" disabled={resolution.trim().length < 3 || isSaving} onClick={() => void save('accepted_risk')} className="ui-control-copy px-3 py-2 text-muted-foreground disabled:opacity-40">Accept unresolved matter</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function DiligenceSelect({ label, value, onChange, items, includeUnassigned = false }: { label: string; value: string; onChange: (value: string) => void; items: string[]; includeUnassigned?: boolean }) { return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="h-8 min-w-32 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{includeUnassigned && <SelectItem value="unassigned">Unassigned</SelectItem>}{items.map((item) => <SelectItem key={item} value={item}>{productFieldLabel(item)}</SelectItem>)}</SelectContent></Select>; }

function IssueFact({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>; }
