import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  policyApi,
  type FirmPolicySet,
  type FirmPolicyVersion,
  type FirmPolicyVersionDetail,
} from '@/lib/api';
import { notify } from '@/lib/notify';
import { productFieldLabel } from '@/lib/product-language';
import { useAuthStore } from '@/stores';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';

type RuleType = 'required_evidence' | 'threshold' | 'required_scenario' | 'prohibited_condition' | 'escalation_trigger' | 'required_approval';
type RuleSeverity = 'information' | 'warning' | 'blocking';

function commaValues(value: string): string[] {
  return value.split(',').map((part) => part.trim()).filter(Boolean);
}

function scalarValue(value: string): string | number | boolean {
  const normalized = value.trim();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  const number = Number(normalized);
  return normalized !== '' && Number.isFinite(number) ? number : normalized;
}

export function FirmPolicyManager() {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const [sets, setSets] = useState<FirmPolicySet[]>([]);
  const [selectedSetId, setSelectedSetId] = useState('');
  const [versions, setVersions] = useState<FirmPolicyVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const [detail, setDetail] = useState<FirmPolicyVersionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const [setName, setSetName] = useState('');
  const [setDescription, setSetDescription] = useState('');
  const [changeSummary, setChangeSummary] = useState('');
  const [scopeDealTypes, setScopeDealTypes] = useState('');
  const [scopeAssetClasses, setScopeAssetClasses] = useState('');
  const [scopeCountries, setScopeCountries] = useState('');

  const [ruleCode, setRuleCode] = useState('');
  const [ruleCategory, setRuleCategory] = useState('investment');
  const [ruleType, setRuleType] = useState<RuleType>('threshold');
  const [ruleSeverity, setRuleSeverity] = useState<RuleSeverity>('blocking');
  const [ruleTitle, setRuleTitle] = useState('');
  const [ruleDescription, setRuleDescription] = useState('');
  const [rulePath, setRulePath] = useState('analysis.metrics.');
  const [ruleOperator, setRuleOperator] = useState('gte');
  const [ruleValue, setRuleValue] = useState('');
  const [failureMessage, setFailureMessage] = useState('');
  const [exceptionPermitted, setExceptionPermitted] = useState(false);
  const [approvalRole, setApprovalRole] = useState('');

  const loadSets = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const response = await policyApi.listSets(workspaceId);
      setSets(response);
      setSelectedSetId((current) => (
        current && response.some((item) => item.policy_set_id === current)
          ? current
          : response[0]?.policy_set_id || ''
      ));
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Firm Policy could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  const loadVersions = useCallback(async (policySetId: string) => {
    if (!workspaceId || !policySetId) {
      setVersions([]);
      setSelectedVersionId('');
      setDetail(null);
      return;
    }
    try {
      const response = await policyApi.listVersions(workspaceId, policySetId);
      setVersions(response);
      setSelectedVersionId((current) => (
        current && response.some((item) => item.policy_version_id === current)
          ? current
          : response[0]?.policy_version_id || ''
      ));
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Policy versions could not be loaded.');
    }
  }, [workspaceId]);

  const loadDetail = useCallback(async (policySetId: string, versionId: string) => {
    if (!workspaceId || !policySetId || !versionId) {
      setDetail(null);
      return;
    }
    try {
      setDetail(await policyApi.getVersion(workspaceId, policySetId, versionId));
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy version could not be loaded.');
    }
  }, [workspaceId]);

  useEffect(() => { void loadSets(); }, [loadSets]);
  useEffect(() => { void loadVersions(selectedSetId); }, [loadVersions, selectedSetId]);
  useEffect(() => { void loadDetail(selectedSetId, selectedVersionId); }, [loadDetail, selectedSetId, selectedVersionId]);

  const createSet = async () => {
    if (!workspaceId || setName.trim().length < 3) return;
    setIsBusy(true);
    try {
      const created = await policyApi.createSet(workspaceId, {
        name: setName.trim(),
        description: setDescription.trim() || null,
      });
      setSetName('');
      setSetDescription('');
      await loadSets();
      setSelectedSetId(created.policy_set_id);
      notify.success('Firm Policy set created');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The Firm Policy set could not be created.');
    } finally {
      setIsBusy(false);
    }
  };

  const createVersion = async () => {
    if (!workspaceId || !selectedSetId || changeSummary.trim().length < 3) return;
    const scope: Record<string, unknown> = {};
    const dealTypes = commaValues(scopeDealTypes);
    const assetClasses = commaValues(scopeAssetClasses);
    const countries = commaValues(scopeCountries).map((country) => country.toUpperCase());
    if (dealTypes.length) scope.deal_types = dealTypes;
    if (assetClasses.length) scope.asset_classes = assetClasses;
    if (countries.length) scope.countries = countries;
    setIsBusy(true);
    try {
      const created = await policyApi.createVersion(workspaceId, selectedSetId, {
        change_summary: changeSummary.trim(),
        scope,
      });
      setChangeSummary('');
      await loadVersions(selectedSetId);
      setSelectedVersionId(created.policy_version_id);
      notify.success('Draft Firm Policy version created');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy version could not be created.');
    } finally {
      setIsBusy(false);
    }
  };

  const definition = useMemo<Record<string, unknown>>(() => {
    if (ruleType === 'required_evidence') {
      return { document_kinds: commaValues(ruleValue), minimum_each: 1 };
    }
    if (ruleType === 'required_scenario') {
      return { scenario_names: commaValues(ruleValue) };
    }
    if (ruleType === 'required_approval') {
      return { checkpoint_name: ruleValue.trim(), allowed_statuses: ['approved', 'conditional'] };
    }
    const value = ['in', 'not_in'].includes(ruleOperator)
      ? commaValues(ruleValue).map(scalarValue)
      : scalarValue(ruleValue);
    return { path: rulePath.trim(), operator: ruleOperator, value };
  }, [ruleOperator, rulePath, ruleType, ruleValue]);

  const addRule = async () => {
    if (!workspaceId || !selectedSetId || !selectedVersionId) return;
    if (ruleCode.trim().length < 2 || ruleTitle.trim().length < 3 || ruleDescription.trim().length < 3 || failureMessage.trim().length < 3) return;
    setIsBusy(true);
    try {
      await policyApi.createRule(workspaceId, selectedSetId, selectedVersionId, {
        rule_code: ruleCode.trim(),
        category: ruleCategory.trim(),
        rule_type: ruleType,
        severity: ruleSeverity,
        title: ruleTitle.trim(),
        description: ruleDescription.trim(),
        definition,
        failure_message: failureMessage.trim(),
        exception_permitted: exceptionPermitted,
        required_approval_role: exceptionPermitted ? approvalRole.trim() : null,
        position: detail?.rules.length || 0,
      });
      setRuleCode('');
      setRuleTitle('');
      setRuleDescription('');
      setRuleValue('');
      setFailureMessage('');
      setExceptionPermitted(false);
      setApprovalRole('');
      await loadDetail(selectedSetId, selectedVersionId);
      notify.success('Firm Policy rule added');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy rule could not be added.');
    } finally {
      setIsBusy(false);
    }
  };

  const activate = async () => {
    if (!workspaceId || !selectedSetId || !selectedVersionId) return;
    setIsBusy(true);
    try {
      await policyApi.activateVersion(workspaceId, selectedSetId, selectedVersionId, {});
      await loadVersions(selectedSetId);
      await loadDetail(selectedSetId, selectedVersionId);
      notify.success('Firm Policy version activated');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy version could not be activated.');
    } finally {
      setIsBusy(false);
    }
  };

  if (!workspaceId) return <p className="text-sm text-muted-foreground">Select a workspace to manage Firm Policy.</p>;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-sm text-foreground">Executable Firm Policy</h2>
        <p className="mt-1 max-w-3xl text-xs text-muted-foreground">Versioned CRE evidence requirements, thresholds, scenarios, prohibited conditions, escalation triggers, and approval requirements applied deterministically to Deals.</p>
      </div>

      <div className="grid gap-3 border-y border-border py-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="space-y-1"><span className="text-xs text-muted-foreground">Policy set name</span><input value={setName} onChange={(event) => setSetName(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
        <label className="space-y-1"><span className="text-xs text-muted-foreground">Purpose</span><input value={setDescription} onChange={(event) => setSetDescription(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
        <button type="button" disabled={isBusy || setName.trim().length < 3} onClick={() => void createSet()} className="ui-control-copy h-9 bg-foreground px-3 text-background disabled:opacity-40">Create set</button>
      </div>

      {isLoading ? <p className="text-sm text-muted-foreground">Loading Firm Policy…</p> : sets.length === 0 ? <p className="text-sm text-muted-foreground">No Firm Policy exists yet.</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1"><span className="text-xs text-muted-foreground">Policy set</span><Select value={selectedSetId} onValueChange={setSelectedSetId}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{sets.map((item) => <SelectItem key={item.policy_set_id} value={item.policy_set_id}>{item.name}</SelectItem>)}</SelectContent></Select></label>
            <label className="space-y-1"><span className="text-xs text-muted-foreground">Version</span><Select value={selectedVersionId} onValueChange={setSelectedVersionId}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue placeholder="Create a version" /></SelectTrigger><SelectContent>{versions.map((item) => <SelectItem key={item.policy_version_id} value={item.policy_version_id}>v{item.version} · {item.status}</SelectItem>)}</SelectContent></Select></label>
          </div>

          <div className="space-y-3 border-y border-border py-5">
            <h3 className="text-xs uppercase text-muted-foreground">New controlled version</h3>
            <input value={changeSummary} onChange={(event) => setChangeSummary(event.target.value)} placeholder="What this version establishes or changes" className="h-9 w-full bg-muted px-3 text-sm outline-none" />
            <div className="grid gap-2 md:grid-cols-3"><input value={scopeDealTypes} onChange={(event) => setScopeDealTypes(event.target.value)} placeholder="Deal types, comma-separated" className="h-9 bg-muted px-3 text-sm outline-none" /><input value={scopeAssetClasses} onChange={(event) => setScopeAssetClasses(event.target.value)} placeholder="Asset classes, comma-separated" className="h-9 bg-muted px-3 text-sm outline-none" /><input value={scopeCountries} onChange={(event) => setScopeCountries(event.target.value)} placeholder="Countries, e.g. ZA, GB" className="h-9 bg-muted px-3 text-sm outline-none" /></div>
            <button type="button" disabled={isBusy || !selectedSetId || changeSummary.trim().length < 3} onClick={() => void createVersion()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Create draft version</button>
          </div>

          {detail && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-foreground">Version {detail.version.version} · {detail.version.status}</p><p className="mt-1 text-xs text-muted-foreground">{detail.version.change_summary || 'No change summary'} · {detail.rules.length} rules</p></div>{detail.version.status === 'draft' && <button type="button" disabled={isBusy || detail.rules.length === 0} onClick={() => void activate()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Activate version</button>}</div>

              {detail.rules.length > 0 && <div className="divide-y divide-border border-y border-border">{detail.rules.map((rule) => <div key={rule.policy_rule_id} className="flex items-start justify-between gap-5 py-3"><div><p className="text-sm text-foreground">{rule.title}</p><p className="mt-1 text-xs text-muted-foreground">{rule.rule_code} · {productFieldLabel(rule.rule_type)} · {rule.severity}</p><p className="mt-1 text-xs text-muted-foreground">{rule.description}</p></div><span className="text-xs text-muted-foreground">{rule.exception_permitted ? `Exception: ${rule.required_approval_role}` : 'No exception'}</span></div>)}</div>}

              {detail.version.status === 'draft' && (
                <div className="space-y-3 border-y border-border py-5">
                  <h3 className="text-xs uppercase text-muted-foreground">Add deterministic rule</h3>
                  <div className="grid gap-2 md:grid-cols-3"><input value={ruleCode} onChange={(event) => setRuleCode(event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))} placeholder="Rule code" className="h-9 bg-muted px-3 text-sm outline-none" /><input value={ruleCategory} onChange={(event) => setRuleCategory(event.target.value)} placeholder="CRE category" className="h-9 bg-muted px-3 text-sm outline-none" /><Select value={ruleType} onValueChange={(value) => setRuleType(value as RuleType)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['required_evidence', 'threshold', 'required_scenario', 'prohibited_condition', 'escalation_trigger', 'required_approval'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select></div>
                  <div className="grid gap-2 md:grid-cols-[1fr_160px]"><input value={ruleTitle} onChange={(event) => setRuleTitle(event.target.value)} placeholder="Rule title" className="h-9 bg-muted px-3 text-sm outline-none" /><Select value={ruleSeverity} onValueChange={(value) => setRuleSeverity(value as RuleSeverity)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{(['information', 'warning', 'blocking'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select></div>
                  <textarea value={ruleDescription} onChange={(event) => setRuleDescription(event.target.value)} placeholder="Professional requirement" className="min-h-16 w-full bg-muted px-3 py-2 text-sm outline-none" />
                  {!['required_evidence', 'required_scenario', 'required_approval'].includes(ruleType) && <div className="grid gap-2 md:grid-cols-[1fr_140px_1fr]"><input value={rulePath} onChange={(event) => setRulePath(event.target.value)} placeholder="Controlled field path" className="h-9 bg-muted px-3 text-sm outline-none" /><Select value={ruleOperator} onValueChange={setRuleOperator}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent>{['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'not_in'].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select><input value={ruleValue} onChange={(event) => setRuleValue(event.target.value)} placeholder="Required value" className="h-9 bg-muted px-3 text-sm outline-none" /></div>}
                  {['required_evidence', 'required_scenario', 'required_approval'].includes(ruleType) && <input value={ruleValue} onChange={(event) => setRuleValue(event.target.value)} placeholder={ruleType === 'required_evidence' ? 'Document types, comma-separated' : ruleType === 'required_scenario' ? 'Scenario names, comma-separated' : 'Required checkpoint name'} className="h-9 w-full bg-muted px-3 text-sm outline-none" />}
                  <input value={failureMessage} onChange={(event) => setFailureMessage(event.target.value)} placeholder="Message shown when the rule is not met" className="h-9 w-full bg-muted px-3 text-sm outline-none" />
                  <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={exceptionPermitted} onChange={(event) => setExceptionPermitted(event.target.checked)} /> Allow a controlled exception</label>
                  {exceptionPermitted && <input value={approvalRole} onChange={(event) => setApprovalRole(event.target.value)} placeholder="Role required to approve the exception" className="h-9 w-full bg-muted px-3 text-sm outline-none" />}
                  <button type="button" disabled={isBusy || ruleCode.trim().length < 2 || ruleTitle.trim().length < 3 || ruleDescription.trim().length < 3 || failureMessage.trim().length < 3 || (exceptionPermitted && approvalRole.trim().length < 2)} onClick={() => void addRule()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Add rule</button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
