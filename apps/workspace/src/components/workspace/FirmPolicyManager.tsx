import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Loader2, Plus } from 'lucide-react';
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
  const [showCreateSet, setShowCreateSet] = useState(false);
  const [showCreateVersion, setShowCreateVersion] = useState(false);
  const [showAddRule, setShowAddRule] = useState(false);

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
      notify.error(error instanceof Error ? error.message : 'Standards could not be loaded.');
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
      setShowCreateSet(false);
      await loadSets();
      setSelectedSetId(created.policy_set_id);
      notify.success('Policy set created');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy set could not be created.');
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
      setShowCreateVersion(false);
      await loadVersions(selectedSetId);
      setSelectedVersionId(created.policy_version_id);
      notify.success('Draft Standard version created');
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
      setShowAddRule(false);
      await loadDetail(selectedSetId, selectedVersionId);
      notify.success('Standard rule added');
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
      notify.success('Standard version activated');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The policy version could not be activated.');
    } finally {
      setIsBusy(false);
    }
  };

  if (!workspaceId) {
    return (
      <section className="border border-border/40 bg-card p-6">
        <h2 className="text-sm text-foreground">Firm standards</h2>
        <p className="mt-1 text-xs text-muted-foreground">Select a workspace to manage its standards.</p>
      </section>
    );
  }

  const fieldClassName = 'h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground';
  const textAreaClassName = 'min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground';
  const selectClassName = 'h-9 rounded-md border-input bg-background';
  const secondaryButtonClassName = 'ui-control-copy inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 text-foreground transition-colors hover:bg-accent disabled:opacity-40';
  const primaryButtonClassName = 'ui-control-copy inline-flex h-9 items-center justify-center rounded-md bg-foreground px-3 text-background transition-opacity hover:opacity-90 disabled:opacity-40';

  return (
    <section className="space-y-5 border border-border/40 bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h2 className="text-sm text-foreground">Firm standards</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Version-controlled evidence, thresholds, scenarios, escalation, and approvals applied consistently across Deals.
          </p>
        </div>
        {!showCreateSet && (
          <button type="button" onClick={() => setShowCreateSet(true)} className={secondaryButtonClassName}>
            <Plus className="h-3.5 w-3.5" />
            New policy set
          </button>
        )}
      </div>

      {showCreateSet && (
        <div className="space-y-4 border-t border-border pt-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm text-foreground">Create a policy set</h3>
              <p className="mt-1 text-xs text-muted-foreground">Group standards that share the same purpose and version history.</p>
            </div>
            <button type="button" onClick={() => setShowCreateSet(false)} className="ui-control-copy text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1.5"><span className="text-xs text-muted-foreground">Policy set name</span><input value={setName} onChange={(event) => setSetName(event.target.value)} placeholder="Investment committee standards" className={fieldClassName} /></label>
            <label className="space-y-1.5"><span className="text-xs text-muted-foreground">Purpose</span><input value={setDescription} onChange={(event) => setSetDescription(event.target.value)} placeholder="When and where these standards apply" className={fieldClassName} /></label>
          </div>
          <button type="button" disabled={isBusy || setName.trim().length < 3} onClick={() => void createSet()} className={primaryButtonClassName}>Create policy set</button>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-2 border-t border-border pt-5 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading firm standards…</div>
      ) : sets.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-background px-5 py-6">
          <p className="text-sm text-foreground">No firm standards have been created.</p>
          <p className="mt-1 text-xs text-muted-foreground">Create a policy set when the firm is ready to formalise reusable review requirements.</p>
        </div>
      ) : (
        <div className="space-y-5 border-t border-border pt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5"><span className="text-xs text-muted-foreground">Policy set</span><Select value={selectedSetId} onValueChange={setSelectedSetId}><SelectTrigger className={selectClassName}><SelectValue /></SelectTrigger><SelectContent>{sets.map((item) => <SelectItem key={item.policy_set_id} value={item.policy_set_id}>{item.name}</SelectItem>)}</SelectContent></Select></label>
            <label className="space-y-1.5"><span className="text-xs text-muted-foreground">Version</span><Select value={selectedVersionId} onValueChange={setSelectedVersionId}><SelectTrigger className={selectClassName}><SelectValue placeholder="Create a version" /></SelectTrigger><SelectContent>{versions.map((item) => <SelectItem key={item.policy_version_id} value={item.policy_version_id}>Version {item.version} · {productFieldLabel(item.status)}</SelectItem>)}</SelectContent></Select></label>
          </div>

          {!showCreateVersion ? (
            <button type="button" onClick={() => setShowCreateVersion(true)} className={secondaryButtonClassName}>
              <Plus className="h-3.5 w-3.5" />
              New version
            </button>
          ) : (
            <div className="space-y-4 rounded-md border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <div><h3 className="text-sm text-foreground">Create a controlled version</h3><p className="mt-1 text-xs text-muted-foreground">Describe the change and optionally narrow its scope.</p></div>
                <button type="button" onClick={() => setShowCreateVersion(false)} className="ui-control-copy text-muted-foreground hover:text-foreground">Cancel</button>
              </div>
              <label className="block space-y-1.5"><span className="text-xs text-muted-foreground">Change summary</span><input value={changeSummary} onChange={(event) => setChangeSummary(event.target.value)} placeholder="What this version establishes or changes" className={fieldClassName} /></label>
              <div className="grid gap-3 md:grid-cols-3"><input aria-label="Deal types" value={scopeDealTypes} onChange={(event) => setScopeDealTypes(event.target.value)} placeholder="Deal types" className={fieldClassName} /><input aria-label="Asset classes" value={scopeAssetClasses} onChange={(event) => setScopeAssetClasses(event.target.value)} placeholder="Asset classes" className={fieldClassName} /><input aria-label="Countries" value={scopeCountries} onChange={(event) => setScopeCountries(event.target.value)} placeholder="Countries, e.g. ZA, GB" className={fieldClassName} /></div>
              <button type="button" disabled={isBusy || !selectedSetId || changeSummary.trim().length < 3} onClick={() => void createVersion()} className={primaryButtonClassName}>Create draft version</button>
            </div>
          )}

          {detail ? (
            <div className="space-y-4 rounded-md border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2"><p className="text-sm text-foreground">Version {detail.version.version}</p><span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{productFieldLabel(detail.version.status)}</span></div>
                  <p className="mt-1 text-xs text-muted-foreground">{detail.version.change_summary || 'No change summary'} · {detail.rules.length} {detail.rules.length === 1 ? 'rule' : 'rules'}</p>
                </div>
                {detail.version.status === 'draft' && <button type="button" disabled={isBusy || detail.rules.length === 0} onClick={() => void activate()} className={primaryButtonClassName}>Activate version</button>}
              </div>

              {detail.rules.length > 0 ? (
                <div className="divide-y divide-border border-y border-border">
                  {detail.rules.map((rule) => <div key={rule.policy_rule_id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5"><div><p className="text-sm text-foreground">{rule.title}</p><p className="mt-1 text-xs text-muted-foreground">{rule.rule_code} · {productFieldLabel(rule.rule_type)} · {productFieldLabel(rule.severity)}</p><p className="mt-1 text-xs text-muted-foreground">{rule.description}</p></div><span className="shrink-0 text-xs text-muted-foreground">{rule.exception_permitted ? `Exception: ${rule.required_approval_role}` : 'No exception'}</span></div>)}
                </div>
              ) : (
                <p className="border-y border-border py-4 text-xs text-muted-foreground">This version has no rules yet.</p>
              )}

              {detail.version.status === 'draft' && (
                <div className="space-y-3">
                  <button type="button" onClick={() => setShowAddRule((current) => !current)} aria-expanded={showAddRule} className={secondaryButtonClassName}>
                    {showAddRule ? 'Close rule editor' : 'Add a rule'}
                    {showAddRule ? <ChevronDown className="h-3.5 w-3.5 rotate-180" /> : <Plus className="h-3.5 w-3.5" />}
                  </button>
                  {showAddRule && (
                    <div className="space-y-3 border-t border-border pt-4">
                      <div><h3 className="text-sm text-foreground">Rule details</h3><p className="mt-1 text-xs text-muted-foreground">Define the professional requirement and what happens when it is not met.</p></div>
                      <div className="grid gap-3 md:grid-cols-3"><input aria-label="Rule code" value={ruleCode} onChange={(event) => setRuleCode(event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))} placeholder="Rule code" className={fieldClassName} /><input aria-label="CRE category" value={ruleCategory} onChange={(event) => setRuleCategory(event.target.value)} placeholder="CRE category" className={fieldClassName} /><Select value={ruleType} onValueChange={(value) => setRuleType(value as RuleType)}><SelectTrigger aria-label="Rule type" className={selectClassName}><SelectValue /></SelectTrigger><SelectContent>{(['required_evidence', 'threshold', 'required_scenario', 'prohibited_condition', 'escalation_trigger', 'required_approval'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select></div>
                      <div className="grid gap-3 md:grid-cols-[1fr_160px]"><input aria-label="Rule title" value={ruleTitle} onChange={(event) => setRuleTitle(event.target.value)} placeholder="Rule title" className={fieldClassName} /><Select value={ruleSeverity} onValueChange={(value) => setRuleSeverity(value as RuleSeverity)}><SelectTrigger aria-label="Severity" className={selectClassName}><SelectValue /></SelectTrigger><SelectContent>{(['information', 'warning', 'blocking'] as const).map((value) => <SelectItem key={value} value={value}>{productFieldLabel(value)}</SelectItem>)}</SelectContent></Select></div>
                      <textarea aria-label="Professional requirement" value={ruleDescription} onChange={(event) => setRuleDescription(event.target.value)} placeholder="Professional requirement" className={textAreaClassName} />
                      {!['required_evidence', 'required_scenario', 'required_approval'].includes(ruleType) && <div className="grid gap-3 md:grid-cols-[1fr_140px_1fr]"><input aria-label="Controlled field path" value={rulePath} onChange={(event) => setRulePath(event.target.value)} placeholder="Controlled field path" className={fieldClassName} /><Select value={ruleOperator} onValueChange={setRuleOperator}><SelectTrigger aria-label="Operator" className={selectClassName}><SelectValue /></SelectTrigger><SelectContent>{['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'not_in'].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select><input aria-label="Required value" value={ruleValue} onChange={(event) => setRuleValue(event.target.value)} placeholder="Required value" className={fieldClassName} /></div>}
                      {['required_evidence', 'required_scenario', 'required_approval'].includes(ruleType) && <input aria-label="Required value" value={ruleValue} onChange={(event) => setRuleValue(event.target.value)} placeholder={ruleType === 'required_evidence' ? 'Document types, comma-separated' : ruleType === 'required_scenario' ? 'Scenario names, comma-separated' : 'Required checkpoint name'} className={fieldClassName} />}
                      <input aria-label="Failure message" value={failureMessage} onChange={(event) => setFailureMessage(event.target.value)} placeholder="Message shown when the rule is not met" className={fieldClassName} />
                      <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={exceptionPermitted} onChange={(event) => setExceptionPermitted(event.target.checked)} />Allow a controlled exception</label>
                      {exceptionPermitted && <input aria-label="Approval role" value={approvalRole} onChange={(event) => setApprovalRole(event.target.value)} placeholder="Role required to approve the exception" className={fieldClassName} />}
                      <button type="button" disabled={isBusy || ruleCode.trim().length < 2 || ruleTitle.trim().length < 3 || ruleDescription.trim().length < 3 || failureMessage.trim().length < 3 || (exceptionPermitted && approvalRole.trim().length < 2)} onClick={() => void addRule()} className={primaryButtonClassName}>Add rule</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : versions.length === 0 ? (
            <p className="rounded-md border border-dashed border-border bg-background px-5 py-4 text-xs text-muted-foreground">Create the first controlled version for this policy set.</p>
          ) : null}
        </div>
      )}
    </section>
  );
}
