import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import type { DealPositionExperience } from '@/lib/experience/deals';
import { dealDecisionsPath, dealRoomPath, dealWorkPath } from '@/lib/product-routes';
import { assetClassLabel, dealStageLabel, dealStatusLabel, dealTypeLabel, formatFinancialValue, formatProductDate, formatProductDateTime, productFieldLabel } from '@/lib/product-language';
import { navigateWorkspace } from '@/lib/workspace-navigation';

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map(valueLabel).join(' · ');
  if (typeof value === 'object') return Object.entries(value as Record<string, unknown>).map(([key, item]) => `${productFieldLabel(key)}: ${valueLabel(item)}`).join(' · ');
  return String(value);
}

export function DealPosition({ position }: { position?: DealPositionExperience }) {
  const [renderedAt] = useState(() => Date.now());
  if (!position) return <EmptyState title="Deal position unavailable" description="The Deal position could not be loaded." />;
  const { deal, property } = position.brief;
  const context = position.detail.commercial_context;
  const summary = position.detail.summary;
  const currentDecisionPackage = [...position.decisions.packages].sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at))[0];
  const economics: Array<[string, string]> = [
    [productFieldLabel(deal.headline_amount_type || 'Headline economics'), formatFinancialValue(deal.headline_amount ?? deal.target_price, deal.currency)],
    ...Object.entries(position.brief.brief.headline_metrics).map(([key, value]) => [productFieldLabel(key), typeof value === 'number' ? formatFinancialValue(value, deal.currency) : valueLabel(value)] as [string, string]),
  ];

  return <div className="space-y-8">
    <section>
      <SectionTitle title="Transaction identity" />
      <div className="grid gap-x-8 gap-y-5 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Deal type" value={dealTypeLabel(deal.deal_type)} />
        <Fact label="Subject" value={property?.name || deal.subject_label || 'Not established'} />
        <Fact label="Commercial stage" value={dealStageLabel(deal.stage)} />
        <Fact label="Status" value={dealStatusLabel(deal.status)} />
        <Fact label="Currency" value={deal.currency} />
        <Fact label="As of" value={formatProductDate(deal.as_of_date)} />
        {property && <Fact label="Asset class" value={assetClassLabel(property.asset_class)} />}
        {property && <Fact label="Location" value={[property.address.city, property.address.region, property.address.country_code].filter(Boolean).join(', ') || 'Not established'} />}
      </div>
    </section>

    <section>
      <SectionTitle title="Headline economics" />
      <div className="grid gap-x-8 gap-y-5 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4">{economics.map(([label, value]) => <div key={label}><Fact label={label} value={value} /><button type="button" onClick={() => navigateWorkspace(dealRoomPath(deal.deal_id))} className="ui-control-copy mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">Open source<ExternalLink className="h-3 w-3" /></button></div>)}</div>
    </section>

    <section>
      <SectionTitle title="Properties and subjects" />
      <Table><TableHeader><TableRow>{['Property / Subject', 'Role', 'Asset class', 'Primary', 'Position'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{position.properties.properties.map((item) => <TableRow key={item.link_id}><TableCell className="px-3 py-3 text-foreground">{item.property_name}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.role)}</TableCell><TableCell className="px-3 py-3 text-xs">{assetClassLabel(item.asset_class)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.is_primary ? 'Yes' : 'No'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.position}</TableCell></TableRow>)}{position.properties.properties.length === 0 && <TableRow><TableCell colSpan={5} className="px-3 py-4 text-muted-foreground">No structured Property has been linked.</TableCell></TableRow>}</TableBody></Table>
    </section>

    <div className="grid gap-8 lg:grid-cols-2">
      <section><SectionTitle title="Origination" /><DefinitionList value={{ channel: context.origin?.channel, originating_relationship: context.origin?.relationship, reference: context.origin?.reference }} /></section>
      <section><SectionTitle title="Participants" /><Table><TableHeader><TableRow><TableHead className="h-auto px-3 py-2.5">Role</TableHead><TableHead className="h-auto px-3 py-2.5">Name</TableHead><TableHead className="h-auto px-3 py-2.5">Relationship</TableHead></TableRow></TableHeader><TableBody>{context.participants.map((item) => <TableRow key={item.participant_id}><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.role)}</TableCell><TableCell className="px-3 py-3 text-sm">{item.name}</TableCell><TableCell className="px-3 py-3 text-xs">Deal participant</TableCell></TableRow>)}{context.participants.length === 0 && <TableRow><TableCell colSpan={3} className="px-3 py-4 text-muted-foreground">No participants recorded.</TableCell></TableRow>}</TableBody></Table></section>
    </div>

    <section><SectionTitle title="Critical dates" /><Table><TableHeader><TableRow>{['Date', 'Date type', 'Label', 'Status'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{context.critical_dates.map((item) => <TableRow key={item.critical_date_id}><TableCell className="px-3 py-3 text-sm">{formatProductDate(item.date)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.date_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.label || '—'}</TableCell><TableCell className="px-3 py-3 text-xs">{new Date(item.date).getTime() < renderedAt ? 'Passed' : 'Upcoming'}</TableCell></TableRow>)}{context.critical_dates.length === 0 && <TableRow><TableCell colSpan={4} className="px-3 py-4 text-muted-foreground">No critical dates recorded.</TableCell></TableRow>}</TableBody></Table></section>

    <section><SectionTitle title="Current Work" /><Table><TableHeader><TableRow>{['Assignment', 'Status', 'Owner', 'Due date', 'Attention', 'Expected output'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{position.work.items.map((item) => <TableRow key={item.professional_work_id} className="cursor-pointer" onClick={() => navigateWorkspace(dealWorkPath(deal.deal_id, item.professional_work_id))}><TableCell className="px-3 py-3 text-sm text-foreground">{item.title}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.status)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.owner_user_id || 'Unassigned'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(item.due_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.needs_attention ? 'Action required' : ''}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.expected_outputs)}</TableCell></TableRow>)}{position.work.items.length === 0 && <TableRow><TableCell colSpan={6} className="px-3 py-4 text-muted-foreground">No Work has been started.</TableCell></TableRow>}</TableBody></Table></section>

    <section><SectionTitle title="Material attention" /><Table><TableHeader><TableRow>{['Description', 'Related object', 'State', 'Expected actor', 'Source', 'Action'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{context.attention.map((item) => <TableRow key={item.attention_id}><TableCell className="px-3 py-3 text-sm">{item.professional_message}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.object_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.blocking ? 'Blocking' : 'Non-blocking'}</TableCell><TableCell className="px-3 py-3 text-xs">{item.is_mine ? 'You' : valueLabel(item.expected_actor)}</TableCell><TableCell className="px-3 py-3 text-xs">{valueLabel(item.supporting_source)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.action ? productFieldLabel(item.action.code) : '—'}</TableCell></TableRow>)}{context.attention.length === 0 && <TableRow><TableCell colSpan={6} className="px-3 py-4 text-muted-foreground">No material action is currently required.</TableCell></TableRow>}</TableBody></Table></section>

    <div className="grid gap-8 lg:grid-cols-2"><section><SectionTitle title="Decision position" /><button type="button" onClick={() => navigateWorkspace(dealDecisionsPath(deal.deal_id))} className="block w-full text-left"><DefinitionList value={{ current_decision_gate: currentDecisionPackage?.decision_gate_type, package_status: currentDecisionPackage?.status || summary.latest_decision_package?.status, next_required_authority: currentDecisionPackage?.next_checkpoint?.name, final_decision: currentDecisionPackage?.final_decision?.decision || summary.final_decision?.decision, conditions: currentDecisionPackage?.conditions, outcome_state: currentDecisionPackage?.outcome_recorded ? 'Recorded' : 'Not established' }} /></button></section><section><SectionTitle title="Recent activity" /><Table><TableHeader><TableRow>{['Event', 'Object', 'Actor', 'Professional summary', 'Date and time'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{position.activity.events.map((item) => <TableRow key={item.event_id}><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.event_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{productFieldLabel(item.object_type)}</TableCell><TableCell className="px-3 py-3 text-xs">{item.actor_user_id || 'Cyrenza'}</TableCell><TableCell className="px-3 py-3 text-sm text-foreground">{item.professional_summary}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDateTime(item.occurred_at)}</TableCell></TableRow>)}{position.activity.events.length === 0 && <TableRow><TableCell colSpan={5} className="px-3 py-4 text-muted-foreground">No recent activity.</TableCell></TableRow>}</TableBody></Table></section></div>
  </div>;
}

function SectionTitle({ title }: { title: string }) { return <h2 className="mb-3 text-sm text-foreground">{title}</h2>; }
function Fact({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>; }
function DefinitionList({ value }: { value: Record<string, unknown> }) { return <dl className="divide-y divide-border border-y border-border text-sm">{Object.entries(value).map(([key, item]) => <div key={key} className="flex items-start justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{productFieldLabel(key)}</dt><dd className="max-w-[65%] text-right text-foreground">{valueLabel(item)}</dd></div>)}</dl>; }
