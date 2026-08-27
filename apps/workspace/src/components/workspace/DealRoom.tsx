import { useMemo, useState } from 'react';
import { Check, ChevronDown, ExternalLink, FileText, X } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/forms/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/overlay/dropdown-menu';
import { documentIntelligenceApi, type CandidateFact } from '@/lib/api/documentIntelligence';
import { productionApi, type ProductionException } from '@/lib/api/production';
import type { DealDocument } from '@/lib/api/cre';
import type { DealRoomExperience } from '@/lib/experience';
import { notify } from '@/lib/notify';
import {
  documentKindLabel,
  extractionStatusLabel,
  formatProductDate,
  productFieldLabel,
} from '@/lib/product-language';
import { navigateWorkspace } from '@/lib/workspace-navigation';

function candidateValue(candidate: CandidateFact): string {
  const value = candidate.display_value
    ?? (typeof candidate.value === 'string'
      ? candidate.value
      : JSON.stringify(candidate.value));
  return [value, candidate.currency, candidate.unit].filter(Boolean).join(' · ');
}

function candidateSource(candidate: CandidateFact): string {
  const source = candidate.sources[0];
  if (!source) return 'Source location recorded';
  return [
    source.page_number ? `Page ${source.page_number}` : null,
    source.sheet_name ? `Sheet ${source.sheet_name}` : null,
    source.table_name ? `Table ${source.table_name}` : null,
    source.cell_range ? `Cells ${source.cell_range}` : null,
    source.row_label ? `Row ${source.row_label}` : null,
    source.column_label ? `Column ${source.column_label}` : null,
  ].filter(Boolean).join(' · ') || 'Source location recorded';
}

function attentionLabel(
  candidateFacts: CandidateFact[],
  exceptions: ProductionException[],
  relationshipCount: number,
): string {
  const parts = [
    candidateFacts.length > 0 ? `${candidateFacts.length} ${candidateFacts.length === 1 ? 'value' : 'values'}` : null,
    exceptions.some((item) => item.route === 'client_evidence') ? 'Evidence needed' : null,
    exceptions.some((item) => item.route === 'professional_judgment') ? 'Professional judgment' : null,
    relationshipCount > 0 ? `${relationshipCount} ${relationshipCount === 1 ? 'relationship' : 'relationships'}` : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'None';
}

function documentState(document: DealDocument, hasAttention: boolean): string {
  if (hasAttention) return 'Needs attention';
  const status = document.extraction_status.toLowerCase();
  if (['pending', 'queued', 'processing', 'classifying', 'extracting'].includes(status)) {
    return 'Processing';
  }
  if (['failed', 'error', 'needs_mapping'].includes(status)) {
    return 'Failed';
  }
  if (['completed', 'complete', 'extracted', 'ready'].includes(status)) {
    return 'Ready';
  }
  return extractionStatusLabel(document.extraction_status);
}

function metadataValue(metadata: Record<string, unknown>, key: string): string | null {
  const value = metadata[key];
  return typeof value === 'string' && value.trim() ? value : null;
}

function RoomSelect({ label, value, onChange, items }: { label: string; value: string; onChange: (value: string) => void; items: string[] }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="h-9 min-w-32 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{items.map((item) => <SelectItem key={item} value={item}>{productFieldLabel(item)}</SelectItem>)}</SelectContent></Select>;
}

function RoomFilterInput({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; type?: 'text' | 'date' }) {
  return <label className="space-y-1 text-xs text-muted-foreground"><span>{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-8 w-full bg-muted px-3 text-sm text-foreground outline-none" /></label>;
}

export function DealRoom({
  dealId,
  room,
  onRefresh,
  onOpenEvidence,
}: {
  dealId: string;
  room?: DealRoomExperience;
  onRefresh: () => Promise<unknown>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
}) {
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [documentKind, setDocumentKind] = useState('all');
  const [evidenceState, setEvidenceState] = useState('all');
  const [attentionFilter, setAttentionFilter] = useState('all');
  const [workArea, setWorkArea] = useState('all');
  const [sourceParty, setSourceParty] = useState('');
  const [relevance, setRelevance] = useState('all');
  const [authority, setAuthority] = useState('all');
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');
  const [addedFrom, setAddedFrom] = useState('');
  const [addedTo, setAddedTo] = useState('');
  const [sort, setSort] = useState('newest');
  const documents = useMemo(() => room?.documents ?? [], [room?.documents]);
  const attention = room?.documentAttention ?? [];
  const relationships = room?.proposedRelationships ?? [];
  const canManageDocuments = room?.detail.capabilities.can_manage_documents ?? false;
  const documentById = new Map(documents.map((document) => [document.document_id, document]));
  const relationshipCountByDocument = new Map<string, number>();
  for (const relationship of relationships) {
    relationshipCountByDocument.set(
      relationship.from_document_id,
      (relationshipCountByDocument.get(relationship.from_document_id) ?? 0) + 1,
    );
    relationshipCountByDocument.set(
      relationship.to_document_id,
      (relationshipCountByDocument.get(relationship.to_document_id) ?? 0) + 1,
    );
  }
  const actionableDocuments = attention.filter(
    (item) => item.candidateFacts.length > 0 || item.exceptions.length > 0,
  );
  const evidenceByDocumentId = useMemo(() => new Map((room?.register.evidence ?? []).map((item) => [item.document.document_id, item])), [room?.register.evidence]);
  const documentKinds = Array.from(new Set(documents.map((document) => document.document_kind)));
  const workAreas = Array.from(new Set((room?.register.evidence ?? []).flatMap((item) => item.professional_work_ids)));
  const visibleDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return documents.filter((document) => {
      const evidence = evidenceByDocumentId.get(document.document_id);
      if (query && ![document.filename, document.document_kind, document.source_party || ''].some((value) => value.toLowerCase().includes(query))) return false;
      if (documentKind !== 'all' && document.document_kind !== documentKind) return false;
      if (evidenceState !== 'all' && (evidence?.evidence_state ?? documentState(document, false).toLowerCase().replaceAll(' ', '_')) !== evidenceState) return false;
      const hasAttention = Boolean(evidence?.attention.length || evidence?.unresolved_candidate_count);
      if (attentionFilter === 'required' && !hasAttention) return false;
      if (attentionFilter === 'clear' && hasAttention) return false;
      if (workArea !== 'all' && !evidence?.professional_work_ids.includes(workArea)) return false;
      if (sourceParty.trim() && !document.source_party?.toLowerCase().includes(sourceParty.trim().toLowerCase())) return false;
      if (relevance !== 'all' && document.relevance_status !== relevance) return false;
      if (authority !== 'all' && evidence?.authority_state !== authority) return false;
      if (effectiveFrom && (!document.effective_date || document.effective_date < effectiveFrom)) return false;
      if (effectiveTo && (!document.effective_date || document.effective_date > effectiveTo)) return false;
      if (addedFrom && document.created_at.slice(0, 10) < addedFrom) return false;
      if (addedTo && document.created_at.slice(0, 10) > addedTo) return false;
      return true;
    }).sort((left, right) => {
      if (sort === 'oldest') return Date.parse(left.created_at) - Date.parse(right.created_at);
      if (sort === 'name') return left.filename.localeCompare(right.filename);
      if (sort === 'document_type') return left.document_kind.localeCompare(right.document_kind);
      return Date.parse(right.created_at) - Date.parse(left.created_at);
    });
  }, [addedFrom, addedTo, attentionFilter, authority, documentKind, documents, effectiveFrom, effectiveTo, evidenceByDocumentId, evidenceState, relevance, search, sort, sourceParty, workArea]);
  const recentlyAdded = [...documents].sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at)).slice(0, 4);

  const completeAction = async (
    actionId: string,
    action: () => Promise<unknown>,
    message: string,
  ) => {
    setPendingAction(actionId);
    try {
      await action();
      await onRefresh();
      notify.success(message);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The action could not be completed.');
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div><h2 className="text-base font-normal tracking-[-0.025em] text-foreground">Deal Room</h2><p className="mt-1 text-sm text-muted-foreground">The complete evidence register for this Deal.</p></div>
        {canManageDocuments && <DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="ui-control-copy flex items-center gap-1.5 bg-foreground px-3 py-2 text-background">Add evidence<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => navigateWorkspace('/vault')}>Upload files</DropdownMenuItem><DropdownMenuItem onSelect={() => navigateWorkspace('/vault')}>Link from Vault</DropdownMenuItem><DropdownMenuItem onSelect={() => navigateWorkspace('/settings/connections')}>Import from connected source</DropdownMenuItem></DropdownMenuContent></DropdownMenu>}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <SearchField aria-label="Search Deal Room" placeholder="Search evidence" value={search} onChange={(event) => setSearch(event.target.value)} />
        <RoomSelect label="Evidence state" value={evidenceState} onChange={setEvidenceState} items={['ready', 'processing', 'needs_attention', 'failed', 'unsupported']} />
        <RoomSelect label="Document kind" value={documentKind} onChange={setDocumentKind} items={documentKinds} />
        <RoomSelect label="Professional Work" value={workArea} onChange={setWorkArea} items={workAreas} />
        <Select value={attentionFilter} onValueChange={setAttentionFilter}><SelectTrigger aria-label="Attention" className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any attention</SelectItem><SelectItem value="required">Needs attention</SelectItem><SelectItem value="clear">No attention</SelectItem></SelectContent></Select>
        <DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="ui-control-copy inline-flex h-9 items-center gap-1.5 bg-muted px-3 text-muted-foreground">More filters<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-[36rem] max-w-[calc(100vw-2rem)]"><DropdownMenuLabel>Evidence filters</DropdownMenuLabel><div className="grid gap-2 px-2 pb-2 sm:grid-cols-2" onKeyDown={(event) => event.stopPropagation()}><RoomFilterInput label="Source party" value={sourceParty} onChange={setSourceParty} /><label className="space-y-1 text-xs text-muted-foreground"><span>Relevance</span><select value={relevance} onChange={(event) => setRelevance(event.target.value)} className="h-8 w-full bg-muted px-3 text-sm text-foreground outline-none"><option value="all">All relevance</option><option value="relevant">Relevant</option><option value="irrelevant">Irrelevant</option><option value="unreviewed">Unreviewed</option></select></label><label className="space-y-1 text-xs text-muted-foreground"><span>Authority state</span><select value={authority} onChange={(event) => setAuthority(event.target.value)} className="h-8 w-full bg-muted px-3 text-sm text-foreground outline-none"><option value="all">All authority states</option>{['current', 'executed', 'amendment', 'superseded', 'draft', 'not_established'].map((value) => <option key={value} value={value}>{productFieldLabel(value)}</option>)}</select></label><RoomFilterInput label="Effective from" value={effectiveFrom} onChange={setEffectiveFrom} type="date" /><RoomFilterInput label="Effective to" value={effectiveTo} onChange={setEffectiveTo} type="date" /><RoomFilterInput label="Added from" value={addedFrom} onChange={setAddedFrom} type="date" /><RoomFilterInput label="Added to" value={addedTo} onChange={setAddedTo} type="date" /></div><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => { setSourceParty(''); setRelevance('all'); setAuthority('all'); setEffectiveFrom(''); setEffectiveTo(''); setAddedFrom(''); setAddedTo(''); }}>Clear more filters</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        <Select value={sort} onValueChange={setSort}><SelectTrigger aria-label="Sort evidence" className="ml-auto h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="newest">Newest added</SelectItem><SelectItem value="oldest">Oldest added</SelectItem><SelectItem value="name">Name</SelectItem><SelectItem value="document_type">Document kind</SelectItem></SelectContent></Select>
      </div>

      {recentlyAdded.length > 0 && <div className="mb-5 border-y border-border py-3"><p className="mb-2 text-xs text-muted-foreground">Recently added</p><div className="flex flex-wrap gap-x-5 gap-y-2">{recentlyAdded.map((document) => <button key={document.document_id} type="button" onClick={() => void onOpenEvidence(document.vault_file_id)} className="text-xs text-foreground hover:underline">{document.filename}</button>)}</div></div>}

      {documents.length === 0 ? (
        <EmptyState
          title="No evidence has been added to this Deal"
          description="Add files or folders, link existing Vault evidence, or import from a connected source."
        />
      ) : (
        visibleDocuments.length === 0 ? <EmptyState title="No evidence matches these filters" description="Clear or change the filters to see other evidence." /> : <Table className="min-w-[1180px] text-left">
          <TableHeader>
            <TableRow className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:bg-transparent">
              {['Source', 'Document kind', 'Evidence state', 'Source party', 'As-of / effective date', 'Authority', 'Related Work', 'Decision use', 'Attention', 'Updated'].map((label) => (
                <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleDocuments.map((document) => {
              const item = attention.find((entry) => entry.documentId === document.document_id);
              const evidence = evidenceByDocumentId.get(document.document_id);
              const relationshipCount = relationshipCountByDocument.get(document.document_id) ?? 0;
              const hasAttention = Boolean(
                item && (item.candidateFacts.length > 0 || item.exceptions.length > 0),
              ) || relationshipCount > 0;
              return (
                <TableRow key={document.document_id} className="text-sm font-normal tracking-[-0.025em]">
                  <TableCell className="px-3 py-3 text-foreground">
                    <button
                      type="button"
                      onClick={() => void onOpenEvidence(document.vault_file_id)}
                      className="inline-flex items-center gap-1.5 text-left hover:underline"
                    >
                      {document.filename}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{documentKindLabel(document.document_kind)}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{evidence ? productFieldLabel(evidence.evidence_state) : documentState(document, hasAttention)}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{document.source_party || metadataValue(document.metadata, 'source_system') || 'Not established'}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{formatProductDate(document.as_of_date || document.effective_date)}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{evidence?.authority_state ? productFieldLabel(evidence.authority_state) : 'Not established'}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{evidence?.professional_work_ids.length ? String(evidence.professional_work_ids.length) : '—'}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">{evidence?.decision_package_ids.length ? String(evidence.decision_package_ids.length) : '—'}</TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {attentionLabel(item?.candidateFacts ?? [], item?.exceptions ?? [], relationshipCount)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {formatProductDate(document.updated_at)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {(actionableDocuments.length > 0 || relationships.length > 0) && (
        <section className="mt-10 border-t border-border pt-5">
          <h3 className="text-base font-normal tracking-[-0.025em] text-foreground">Needs your attention</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Only questions that require client evidence or authorized professional input appear here.
          </p>

          <div className="mt-5 border-t border-border">
            {actionableDocuments.map((item) => {
              const document = documentById.get(item.documentId);
              if (!document) return null;
              return (
                <div key={item.documentId} className="border-b border-border py-5">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-foreground">{document.filename}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {documentKindLabel(document.document_kind)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onOpenEvidence(document.vault_file_id)}
                      className="ui-control-copy inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      Open source
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {item.candidateFacts.map((candidate) => {
                    const actionId = `candidate-${candidate.candidate_fact_id}`;
                    return (
                      <div key={candidate.candidate_fact_id} className="grid gap-4 border-t border-border py-4 md:grid-cols-[minmax(0,1fr)_auto]">
                        <div>
                          <p className="text-sm text-foreground">{productFieldLabel(candidate.canonical_key)}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{candidateValue(candidate)}</p>
                          <p className="mt-2 text-xs text-muted-foreground">{candidateSource(candidate)}</p>
                          {candidate.sources[0]?.quoted_text ? (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              “{candidate.sources[0].quoted_text}”
                            </p>
                          ) : null}
                        </div>
                        {canManageDocuments ? (
                          <div className="flex items-start gap-2">
                          <button
                            type="button"
                            disabled={pendingAction === actionId}
                            onClick={() => void completeAction(
                              actionId,
                              () => documentIntelligenceApi.decideCandidateFact(
                                dealId,
                                document.document_id,
                                candidate.candidate_fact_id,
                                { decision: 'approved' },
                              ),
                              'Evidence confirmed',
                            )}
                            className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-1.5 text-xs text-background disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={pendingAction === actionId}
                            onClick={() => void completeAction(
                              actionId,
                              () => documentIntelligenceApi.decideCandidateFact(
                                dealId,
                                document.document_id,
                                candidate.candidate_fact_id,
                                { decision: 'rejected' },
                              ),
                              'Evidence rejected',
                            )}
                            className="ui-control-copy inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs text-foreground disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">An editor must resolve this.</p>
                        )}
                      </div>
                    );
                  })}

                  {item.exceptions.map((exception) => {
                    const actionId = `exception-${exception.production_exception_id}`;
                    const resolution = resolutions[exception.production_exception_id] ?? '';
                    return (
                      <div key={exception.production_exception_id} className="border-t border-border py-4">
                        <p className="text-xs uppercase tracking-[-0.025em] text-muted-foreground">
                          {exception.route === 'client_evidence' ? 'Evidence needed' : 'Professional judgment'}
                        </p>
                        <p className="mt-2 text-sm text-foreground">{exception.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{exception.detail}</p>
                        {canManageDocuments ? (
                          <div className="mt-3 flex flex-col gap-2 md:flex-row">
                          <textarea
                            aria-label={`Resolution for ${exception.title}`}
                            value={resolution}
                            onChange={(event) => setResolutions((current) => ({
                              ...current,
                              [exception.production_exception_id]: event.target.value,
                            }))}
                            placeholder={exception.route === 'client_evidence'
                              ? 'Record the controlling evidence or what changed'
                              : 'Record the judgment and its basis'}
                            className="min-h-20 flex-1 bg-muted px-3 py-2 text-sm outline-none"
                          />
                          <button
                            type="button"
                            disabled={pendingAction === actionId || resolution.trim().length < 3}
                            onClick={() => void completeAction(
                              actionId,
                              () => productionApi.resolveException(
                                dealId,
                                exception.production_exception_id,
                                { resolution: resolution.trim() },
                              ),
                              'Exception resolved',
                            )}
                            className="ui-control-copy self-start bg-foreground px-3 py-1.5 text-xs text-background disabled:opacity-50"
                          >
                            Record resolution
                          </button>
                          </div>
                        ) : (
                          <p className="mt-3 text-xs text-muted-foreground">An editor must resolve this.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {relationships.map((relationship) => {
              const from = documentById.get(relationship.from_document_id);
              const to = documentById.get(relationship.to_document_id);
              const actionId = `relationship-${relationship.relationship_id}`;
              return (
                <div key={relationship.relationship_id} className="grid gap-4 border-b border-border py-5 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div>
                    <p className="text-xs uppercase tracking-[-0.025em] text-muted-foreground">Document authority</p>
                    <p className="mt-2 text-sm text-foreground">
                      {from?.filename ?? 'Document'} → {to?.filename ?? 'Document'}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {productFieldLabel(relationship.relationship_type)}
                      {relationship.effective_date ? ` · Effective ${formatProductDate(relationship.effective_date)}` : ''}
                    </p>
                    {relationship.rationale ? (
                      <p className="mt-2 text-sm text-muted-foreground">{relationship.rationale}</p>
                    ) : null}
                  </div>
                  {canManageDocuments ? (
                    <div className="flex items-start gap-2">
                    <button
                      type="button"
                      disabled={pendingAction === actionId}
                      onClick={() => void completeAction(
                        actionId,
                        () => documentIntelligenceApi.decideRelationship(
                          dealId,
                          relationship.relationship_id,
                          { decision: 'confirmed' },
                        ),
                        'Document relationship confirmed',
                      )}
                      className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-1.5 text-xs text-background disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Confirm
                    </button>
                    <button
                      type="button"
                      disabled={pendingAction === actionId}
                      onClick={() => void completeAction(
                        actionId,
                        () => documentIntelligenceApi.decideRelationship(
                          dealId,
                          relationship.relationship_id,
                          { decision: 'rejected' },
                        ),
                        'Document relationship rejected',
                      )}
                      className="ui-control-copy inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs text-foreground disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">An editor must resolve this.</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {documents.length > 0 && actionableDocuments.length === 0 && relationships.length === 0 ? (
        <div className="mt-8 flex items-center gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
          <FileText className="h-4 w-4" />
          No evidence currently requires your attention.
        </div>
      ) : null}
    </section>
  );
}
