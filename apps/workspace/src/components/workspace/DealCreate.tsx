import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { creApi, vaultApi, workspacesApi } from '@/lib/api';
import { notify } from '@/lib/notify';
import type { MemberResponse } from '@/lib/api/workspaces';
import type { AssetClass, DealContract, DealCreate as DealCreatePayload, DealType, Property } from '@/lib/api/cre';
import { dealPath } from '@/lib/product-routes';
import {
  assetClassLabel,
  dealStageLabel,
  dealTypeLabel,
  productFieldLabel,
} from '@/lib/product-language';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useChatStore } from '@/stores';
import { Session } from './Session';

type DealCreationMode = 'assistant' | 'manual';
type SubjectMode = 'existing_property' | 'multiple_properties' | 'new_property' | 'property_group' | 'lease_requirement' | 'loan_collateral' | 'development_project' | 'document_set' | 'provisional';
type DealStage = NonNullable<DealCreatePayload['stage']>;

const DEAL_TYPES: DealType[] = [
  'acquisition',
  'refinance',
  'debt_placement',
  'development',
  'lease_transaction',
  'disposition',
  'workout',
  'asset_review',
];

const ASSET_CLASSES: AssetClass[] = [
  'office',
  'retail',
  'industrial',
  'logistics',
  'multifamily',
  'hospitality',
  'self_storage',
  'data_center',
  'mixed_use',
  'land',
  'other',
];

type ManualDealState = {
  dealType: DealType | '';
  subjectMode: SubjectMode | '';
  propertyId: string;
  propertyIds: string[];
  propertyName: string;
  assetClass: AssetClass | '';
  city: string;
  subjectLabel: string;
  stage: DealStage | '';
  ownerUserId: string;
  name: string;
  dealCode: string;
  currency: string;
  headlineAmountType: string;
  headlineAmount: string;
  originRelationship: string;
  originChannel: string;
  originReference: string;
  participants: string;
  instruction: string;
};

const EMPTY_MANUAL_DEAL: ManualDealState = {
  dealType: '',
  subjectMode: '',
  propertyId: '',
  propertyIds: [],
  propertyName: '',
  assetClass: '',
  city: '',
  subjectLabel: '',
  stage: '',
  ownerUserId: '',
  name: '',
  dealCode: '',
  currency: '',
  headlineAmountType: '',
  headlineAmount: '',
  originRelationship: '',
  originChannel: '',
  originReference: '',
  participants: '',
  instruction: '',
};

const FORM_FIELD_CLASS_NAME = 'w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:ring-0';
const FORM_TEXTAREA_CLASS_NAME = 'min-h-20 w-full resize-y border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:ring-0';
const FORM_SELECT_CLASS_NAME = 'h-auto rounded-none border-0 border-b border-border bg-transparent px-0 py-2 shadow-none focus:border-foreground';

export function DealCreate() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get('mode');
  const mode: DealCreationMode = requestedMode === 'manual' ? 'manual' : 'assistant';
  const createConversation = useChatStore((state) => state.createConversation);
  const initializedAssistantVisit = useRef(false);

  useEffect(() => {
    const isAssistantCreationRoute = pathname === '/deals/new' && mode === 'assistant';
    if (!isAssistantCreationRoute) {
      initializedAssistantVisit.current = false;
      return;
    }
    if (initializedAssistantVisit.current) return;
    initializedAssistantVisit.current = true;
    createConversation('New Deal');
    sessionStorage.removeItem('cyrenza:selected-deal');
  }, [createConversation, mode, pathname]);

  if (mode === 'manual') {
    return <ManualDealForm />;
  }

  return (
    <div className="h-full overflow-hidden bg-background">
      <Session creationIntent />
    </div>
  );
}

function ManualDealForm() {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUser = useAuthStore((state) => state.user);
  const [contract, setContract] = useState<DealContract | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [members, setMembers] = useState<MemberResponse[]>([]);
  const [state, setState] = useState<ManualDealState>(EMPTY_MANUAL_DEAL);
  const [showKnownDetails, setShowKnownDetails] = useState(false);
  const [supportingEvidence, setSupportingEvidence] = useState<File[]>([]);
  const [criticalDates, setCriticalDates] = useState<Array<{ id: string; dateType: string; date: string; label: string }>>([
    { id: 'critical-1', dateType: '', date: '', label: '' },
  ]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    let active = true;
    Promise.all([
      creApi.getDealContract(workspaceId),
      creApi.listProperties(workspaceId),
      workspacesApi.listMembers(workspaceId),
    ]).then(([nextContract, propertyResponse, memberResponse]) => {
      if (!active) return;
      setContract(nextContract);
      setProperties(propertyResponse.properties);
      setMembers(memberResponse.members.filter((member) => member.is_active));
      setState((current) => ({
        ...current,
        ownerUserId: current.ownerUserId || currentUser?.user_id || '',
      }));
    }).catch((requestError) => {
      if (active) setError(errorMessage(requestError, 'Deal creation options could not be loaded.'));
    });
    return () => { active = false; };
  }, [currentUser?.user_id, workspaceId]);

  const stages = state.dealType
    ? contract?.stages_by_deal_type[state.dealType] ?? []
    : [];
  const amountTypes = state.dealType
    ? contract?.headline_amount_types_by_deal_type[state.dealType] ?? []
    : [];
  const selectedProperty = useMemo(
    () => properties.find((property) => property.property_id === state.propertyId),
    [properties, state.propertyId],
  );

  const chooseDealType = (dealType: DealType) => {
    setState((current) => ({
      ...current,
      dealType,
      stage: (contract?.initial_stage_by_deal_type[dealType]
        ?? contract?.stages_by_deal_type[dealType]?.[0]
        ?? '') as DealStage | '',
      headlineAmountType: contract?.default_headline_amount_type_by_deal_type[dealType]
        ?? contract?.headline_amount_types_by_deal_type[dealType]?.[0]
        ?? '',
    }));
    setCriticalDates((current) => current.map((item, index) => index === 0 && !item.dateType ? { ...item, dateType: criticalDateType(dealType) } : item));
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!workspaceId || !state.dealType || !state.subjectMode || !state.stage || !state.ownerUserId) {
      setError('Type, subject, stage and owner are required.');
      return;
    }
    const subjectName = state.subjectMode === 'existing_property'
      ? selectedProperty?.name
      : state.subjectMode === 'multiple_properties'
        ? properties.filter((property) => state.propertyIds.includes(property.property_id)).map((property) => property.name).join(', ')
      : state.subjectMode === 'new_property'
        ? state.propertyName.trim()
        : state.subjectLabel.trim();
    if (!subjectName) {
      setError('Choose or describe the subject of this Deal.');
      return;
    }
    if (state.subjectMode === 'new_property' && !state.assetClass) {
      setError('Choose the asset class for the new Property.');
      return;
    }
    if (state.headlineAmount && !state.currency) {
      setError('Choose the currency for the headline amount.');
      return;
    }

    setIsCreating(true);
    setError(null);
    try {
      const submittedCriticalDates = criticalDates.filter((item) => item.date).map((item) => ({
        date_type: item.dateType.trim() || criticalDateType(state.dealType as DealType),
        date: item.date,
        ...(item.label.trim() ? { label: item.label.trim() } : {}),
      }));
      const response = await creApi.createDeal({
        workspace_id: workspaceId,
        name: state.name.trim() || `${subjectName} ${dealTypeLabel(state.dealType)}`,
        ...(state.dealCode.trim() ? { deal_code: state.dealCode.trim() } : {}),
        deal_type: state.dealType,
        stage: state.stage as DealStage,
        assigned_user_id: state.ownerUserId,
        ...(state.subjectMode === 'existing_property'
          ? { property_id: state.propertyId }
          : state.subjectMode === 'multiple_properties'
            ? { property_id: state.propertyIds[0], additional_property_ids: state.propertyIds.slice(1) }
          : state.subjectMode === 'new_property'
            ? {
                property: {
                  name: state.propertyName.trim(),
                  asset_class: state.assetClass as AssetClass,
                  ...(state.city.trim() ? { city: state.city.trim() } : {}),
                  ...(state.currency ? { currency: state.currency.toUpperCase() } : {}),
                },
              }
            : { subject_label: state.subjectLabel.trim(), metadata: { subject_kind: state.subjectMode } }),
        ...(state.currency ? { currency: state.currency.toUpperCase() } : {}),
        ...(state.headlineAmount
          ? {
              headline_amount: state.headlineAmount,
              headline_amount_type: state.headlineAmountType,
            }
          : {}),
        ...(submittedCriticalDates.length
          ? {
              target_close_date: submittedCriticalDates[0].date,
              critical_dates: submittedCriticalDates,
            }
          : {}),
        ...(state.originRelationship.trim() || state.originChannel.trim() || state.originReference.trim()
          ? { origin: { channel: state.originChannel.trim() || 'relationship', relationship: state.originRelationship.trim() || undefined, reference: state.originReference.trim() || undefined } }
          : {}),
        ...(state.participants.trim() ? { participants: state.participants.split('\n').map((line) => { const [role, ...name] = line.split(':'); return { role: role.trim() || 'participant', name: name.join(':').trim() || line.trim() }; }).filter((item) => item.name) } : {}),
        ...(state.instruction.trim()
          ? {
              professional_work: {
                assignment_type: contract!.initial_assignment_type_by_deal_type[state.dealType],
                subject_type: 'deal',
                title: initialWorkTitle(state.dealType),
                purpose: state.instruction.trim(),
                instructions: state.instruction.trim(),
                owner_user_id: state.ownerUserId,
              },
            }
          : {}),
      });
      if (supportingEvidence.length > 0) {
        let failedEvidence = 0;
        for (const file of supportingEvidence) {
          try {
            const uploaded = await vaultApi.uploadFile(file);
            await creApi.linkDocument(response.deal.deal_id, {
              vault_file_id: uploaded.file_id,
              document_kind: 'other',
              metadata: { uploaded_during_deal_creation: true },
            });
          } catch {
            failedEvidence += 1;
          }
        }
        if (failedEvidence > 0) notify.error(`${failedEvidence} supporting evidence file${failedEvidence === 1 ? '' : 's'} could not be linked. The Deal was created.`);
      }
      navigateWorkspace(dealPath(response.deal.deal_id));
    } catch (requestError) {
      setError(errorMessage(requestError, 'The Deal could not be created.'));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 pb-6 md:px-6">
          <form onSubmit={create} className="space-y-4 border border-border/40 bg-card p-6">
            <div>
              <h1 className="text-sm font-normal tracking-[-0.025em] text-foreground">Deal details</h1>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Record what the firm knows now. Everything else can develop with the Deal.
              </p>
            </div>

              <section className="grid gap-4 sm:grid-cols-2">
                  <Field label="Deal type">
                    <Select value={state.dealType} onValueChange={(value) => chooseDealType(value as DealType)}>
                      <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder="Choose transaction type" /></SelectTrigger>
                      <SelectContent>{DEAL_TYPES.map((value) => <SelectItem key={value} value={value}>{dealTypeLabel(value)}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                  <Field label="Subject">
                    <Select value={state.subjectMode} onValueChange={(value) => setState({ ...state, subjectMode: value as SubjectMode })}>
                      <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder="Choose subject" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="existing_property">Existing Property</SelectItem>
                        <SelectItem value="multiple_properties">Several existing Properties</SelectItem>
                        <SelectItem value="new_property">New provisional Property</SelectItem>
                        <SelectItem value="property_group">Property group</SelectItem>
                        <SelectItem value="lease_requirement">Lease or premises requirement</SelectItem>
                        <SelectItem value="loan_collateral">Loan and collateral</SelectItem>
                        <SelectItem value="development_project">Development project</SelectItem>
                        <SelectItem value="document_set">Document set</SelectItem>
                        <SelectItem value="provisional">Provisional transaction subject</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  {state.subjectMode === 'existing_property' && (
                    <Field label="Property" className="md:col-span-2">
                      <Select value={state.propertyId} onValueChange={(value) => setState({ ...state, propertyId: value })}>
                        <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder={properties.length ? 'Choose Property' : 'No Properties yet'} /></SelectTrigger>
                        <SelectContent>{properties.map((property) => <SelectItem key={property.property_id} value={property.property_id}>{property.name} · {assetClassLabel(property.asset_class)}</SelectItem>)}</SelectContent>
                      </Select>
                    </Field>
                  )}

                  {state.subjectMode === 'multiple_properties' && (
                    <Field label="Included Properties" className="md:col-span-2">
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {properties.map((property) => <label key={property.property_id} className="flex items-center gap-2 border-b border-border py-2 text-sm text-foreground"><input type="checkbox" checked={state.propertyIds.includes(property.property_id)} onChange={() => setState({ ...state, propertyIds: state.propertyIds.includes(property.property_id) ? state.propertyIds.filter((id) => id !== property.property_id) : [...state.propertyIds, property.property_id] })} />{property.name}</label>)}
                      </div>
                    </Field>
                  )}

                  {state.subjectMode === 'new_property' && (
                    <>
                      <Field label="Property name"><input className={FORM_FIELD_CLASS_NAME} value={state.propertyName} onChange={(event) => setState({ ...state, propertyName: event.target.value })} /></Field>
                      <Field label="Asset class">
                        <Select value={state.assetClass} onValueChange={(value) => setState({ ...state, assetClass: value as AssetClass })}>
                          <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder="Choose asset class" /></SelectTrigger>
                          <SelectContent>{ASSET_CLASSES.map((value) => <SelectItem key={value} value={value}>{assetClassLabel(value)}</SelectItem>)}</SelectContent>
                        </Select>
                      </Field>
                      <Field label="City or market" className="md:col-span-2"><input className={FORM_FIELD_CLASS_NAME} placeholder="Optional" value={state.city} onChange={(event) => setState({ ...state, city: event.target.value })} /></Field>
                    </>
                  )}

                  {state.subjectMode && !['existing_property', 'multiple_properties', 'new_property'].includes(state.subjectMode) && (
                    <Field label="Subject description" className="md:col-span-2"><input className={FORM_FIELD_CLASS_NAME} placeholder="Describe the transaction subject known today" value={state.subjectLabel} onChange={(event) => setState({ ...state, subjectLabel: event.target.value })} /></Field>
                  )}

                  <Field label="Commercial stage">
                    <Select key={`${state.dealType}:${state.stage}`} disabled={!state.dealType} value={state.stage} onValueChange={(value) => setState({ ...state, stage: value as DealStage })}>
                      <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder={state.dealType ? 'Choose commercial stage' : 'Choose Deal type first'} /></SelectTrigger>
                      <SelectContent>{stages.map((value) => <SelectItem key={value} value={value}>{dealStageLabel(value)}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                  <Field label="Owner">
                    <Select key={`${members.length}:${state.ownerUserId}`} value={state.ownerUserId} onValueChange={(value) => setState({ ...state, ownerUserId: value })}>
                      <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder="Choose owner" /></SelectTrigger>
                      <SelectContent>{members.map((member) => <SelectItem key={member.user_id} value={member.user_id}>{member.name} · {member.role}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
              </section>

              <button
                type="button"
                onClick={() => setShowKnownDetails((visible) => !visible)}
                aria-expanded={showKnownDetails}
                className="ui-control-copy inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showKnownDetails ? 'Hide known details' : 'Add known details'}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showKnownDetails ? 'rotate-180' : ''}`} />
              </button>

              {showKnownDetails && (
                <section className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  <Field label="Deal name" className="md:col-span-2"><input className={FORM_FIELD_CLASS_NAME} placeholder="Cyrenza will suggest one if left blank" value={state.name} onChange={(event) => setState({ ...state, name: event.target.value })} /></Field>
                  <Field label="Deal code"><input className={FORM_FIELD_CLASS_NAME} placeholder="Optional" value={state.dealCode} onChange={(event) => setState({ ...state, dealCode: event.target.value })} /></Field>
                  <Field label="Origin channel"><input className={FORM_FIELD_CLASS_NAME} placeholder="Relationship, broker, direct…" value={state.originChannel} onChange={(event) => setState({ ...state, originChannel: event.target.value })} /></Field>
                  <Field label="Originating relationship"><input className={FORM_FIELD_CLASS_NAME} placeholder="Broker, borrower, lender, tenant…" value={state.originRelationship} onChange={(event) => setState({ ...state, originRelationship: event.target.value })} /></Field>
                  <Field label="Reference"><input className={FORM_FIELD_CLASS_NAME} placeholder="External or firm reference" value={state.originReference} onChange={(event) => setState({ ...state, originReference: event.target.value })} /></Field>
                  <Field label="Participants and counterparties" className="md:col-span-2"><textarea className={FORM_TEXTAREA_CLASS_NAME} placeholder="One per line, for example Lender: Acme Bank" value={state.participants} onChange={(event) => setState({ ...state, participants: event.target.value })} /></Field>
                  <div className="space-y-2 sm:col-span-2"><div className="flex items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Critical dates</p><button type="button" onClick={() => setCriticalDates((current) => [...current, { id: `critical-${Date.now()}`, dateType: state.dealType ? criticalDateType(state.dealType) : '', date: '', label: '' }])} className="ui-control-copy text-muted-foreground">Add date</button></div>{criticalDates.map((item, index) => <div key={item.id} className="grid gap-3 sm:grid-cols-[1fr_11rem_1fr_auto]"><input aria-label={`Critical date ${index + 1} type`} value={item.dateType} onChange={(event) => setCriticalDates((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, dateType: event.target.value } : candidate))} placeholder="Date type" className={FORM_FIELD_CLASS_NAME} /><input aria-label={`Critical date ${index + 1}`} type="date" value={item.date} onChange={(event) => setCriticalDates((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, date: event.target.value } : candidate))} className={FORM_FIELD_CLASS_NAME} /><input aria-label={`Critical date ${index + 1} label`} value={item.label} onChange={(event) => setCriticalDates((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, label: event.target.value } : candidate))} placeholder="Label (optional)" className={FORM_FIELD_CLASS_NAME} /><button type="button" disabled={criticalDates.length === 1} onClick={() => setCriticalDates((current) => current.filter((candidate) => candidate.id !== item.id))} className="ui-control-copy text-muted-foreground disabled:opacity-30">Remove</button></div>)}</div>
                  <Field label="Supporting evidence" className="md:col-span-2"><input type="file" multiple className={FORM_FIELD_CLASS_NAME} onChange={(event) => setSupportingEvidence(Array.from(event.target.files ?? []))} /><span className="mt-1 block text-xs text-muted-foreground">{supportingEvidence.length ? `${supportingEvidence.length} file${supportingEvidence.length === 1 ? '' : 's'} selected` : 'Files are preserved in Vault and linked to the new Deal.'}</span></Field>
                  {amountTypes.length > 0 && (
                    <>
                      <Field label={productFieldLabel('headline_amount_type', 'Headline amount')}>
                        <Select value={state.headlineAmountType} onValueChange={(value) => setState({ ...state, headlineAmountType: value })}>
                          <SelectTrigger className={FORM_SELECT_CLASS_NAME}><SelectValue placeholder="Choose meaning" /></SelectTrigger>
                          <SelectContent>{amountTypes.map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value, value)}</SelectItem>)}</SelectContent>
                        </Select>
                      </Field>
                      <div className="grid grid-cols-[6rem_1fr] gap-4">
                        <Field label="Currency"><input className={`${FORM_FIELD_CLASS_NAME} uppercase`} minLength={3} maxLength={3} placeholder="USD" value={state.currency} onChange={(event) => setState({ ...state, currency: event.target.value.toUpperCase() })} /></Field>
                        <Field label={productFieldLabel(state.headlineAmountType, state.dealType ? headlineAmountLabel(state.dealType) : 'Headline amount')}><input className={FORM_FIELD_CLASS_NAME} type="number" min="0" step="any" value={state.headlineAmount} onChange={(event) => setState({ ...state, headlineAmount: event.target.value })} /></Field>
                      </div>
                    </>
                  )}
                  <Field label="Instruction for Cyrenza (optional)" className="md:col-span-2">
                    <textarea className={FORM_TEXTAREA_CLASS_NAME} placeholder="If supplied, the Deal and this bounded work begin together." value={state.instruction} onChange={(event) => setState({ ...state, instruction: event.target.value })} />
                  </Field>
                </section>
              )}

              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="flex items-center justify-end pt-2">
            <button type="submit" disabled={isCreating || !contract} className="ui-control-copy inline-flex h-9 items-center justify-center rounded-md bg-foreground px-4 text-background transition-opacity hover:opacity-90 disabled:opacity-40">
              {isCreating ? 'Creating…' : state.instruction.trim() ? 'Create Deal and begin work' : 'Create Deal'}
            </button>
          </div>
          </form>
        </div>
    </div>
  );
}

function Field({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return <label className={className}><span className="block text-xs font-normal tracking-[-0.025em] text-muted-foreground">{label}</span>{children}</label>;
}

function criticalDateType(dealType: DealType): string {
  return {
    acquisition: 'bid_or_loi_deadline',
    refinance: 'loan_maturity',
    debt_placement: 'target_close',
    development: 'next_project_milestone',
    lease_transaction: 'lease_or_proposal_date',
    disposition: 'bid_deadline',
    workout: 'trigger_or_resolution_date',
    asset_review: 'reporting_or_action_date',
  }[dealType];
}

function headlineAmountLabel(dealType: DealType): string {
  switch (dealType) {
    case 'acquisition': return 'Guide price / purchase price';
    case 'refinance': return 'Payoff / requested proceeds';
    case 'debt_placement': return 'Requested loan amount';
    case 'development': return 'Total development cost / capital requirement';
    case 'lease_transaction': return 'Occupancy economics';
    case 'disposition': return 'Target sale value';
    case 'workout': return 'Outstanding exposure';
    case 'asset_review': return 'Headline economics';
  }
}

function initialWorkTitle(dealType: DealType): string {
  return {
    acquisition: 'Acquisition screening',
    refinance: 'Refinancing analysis',
    debt_placement: 'Debt placement analysis',
    development: 'Development feasibility',
    lease_transaction: 'Lease economics review',
    disposition: 'Disposition analysis',
    workout: 'Workout alternatives analysis',
    asset_review: 'Asset performance review',
  }[dealType];
}

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message || fallback);
  }
  return fallback;
}
