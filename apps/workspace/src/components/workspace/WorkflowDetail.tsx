import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Workflow, Play, MoreHorizontal, Trash2, Plus, X, FileText, Clock, Loader2 } from 'lucide-react';
import { useWorkflowsStore, useUIStore, useChatStore } from '@/stores';
import { artifactTemplatesApi } from '@/lib/api/artifactTemplates';
import type { ArtifactTemplate } from '@/lib/api/artifactTemplates';
import { VaultPickerModal } from '@/components/workspace/VaultPickerModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { formatRelativeTime } from '@/utils';
import { notify } from '@/lib/notify';
import type { GoldenExample, WorkflowSpecUpdates } from '@/lib/api/workflows';
import { RunWorkflowSheet } from './run-workflow-sheet';

type DetailTab = 'knowledge' | 'history';

interface WorkflowDetailProps {
  workflowId: string;
  onBack: () => void;
}

export function WorkflowDetail({ workflowId, onBack }: WorkflowDetailProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('knowledge');

  // Store
  const detail = useWorkflowsStore((s) => s.currentWorkflowDetail);
  const isLoading = useWorkflowsStore((s) => s.isLoading);
  const isSaving = useWorkflowsStore((s) => s.isSaving);
  const loadWorkflowDetail = useWorkflowsStore((s) => s.loadWorkflowDetail);
  const patchWorkflow = useWorkflowsStore((s) => s.patchWorkflow);
  const archiveWorkflow = useWorkflowsStore((s) => s.archiveWorkflow);
  const loadRunHistory = useWorkflowsStore((s) => s.loadRunHistory);
  const runHistory = useWorkflowsStore((s) => s.runHistory);

  // Navigation
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);
  const selectConversation = useChatStore((s) => s.selectConversation);

  // Local state for editors
  const [showAddExample, setShowAddExample] = useState(false);
  const [exampleInput, setExampleInput] = useState('');
  const [exampleOutput, setExampleOutput] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [showVaultPicker, setShowVaultPicker] = useState(false);
  const [editingIntent, setEditingIntent] = useState(false);
  const [intentValue, setIntentValue] = useState('');
  const [editingHouseRules, setEditingHouseRules] = useState(false);
  const [houseRulesValue, setHouseRulesValue] = useState('');
  const [templates, setTemplates] = useState<ArtifactTemplate[]>([]);
  const [patchError, setPatchError] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRunSheet, setShowRunSheet] = useState(false);

  // Load detail on mount
  useEffect(() => {
    loadWorkflowDetail(workflowId);
  }, [workflowId, loadWorkflowDetail]);

  // Load run history when switching to history tab
  useEffect(() => {
    if (activeTab === 'history') {
      loadRunHistory(workflowId);
    }
  }, [activeTab, workflowId, loadRunHistory]);

  // Load artifact templates for dropdown
  useEffect(() => {
    artifactTemplatesApi.list()
      .then(setTemplates)
      .catch(() => { /* templates are optional */ });
  }, []);

  // Sync editor values when detail loads
  useEffect(() => {
    if (detail?.current_revision?.spec.intent != null) {
      setIntentValue(detail.current_revision.spec.intent);
    }
  }, [detail?.current_revision?.spec.intent]);

  useEffect(() => {
    if (detail?.current_revision?.spec.house_rules != null) {
      setHouseRulesValue(detail.current_revision.spec.house_rules);
    }
  }, [detail?.current_revision?.spec.house_rules]);

  const spec = detail?.current_revision?.spec;
  const runs = runHistory.get(workflowId) ?? [];

  // Patch helper
  const doPatch = useCallback(async (specUpdates: WorkflowSpecUpdates, note: string) => {
    setPatchError(null);
    try {
      await patchWorkflow(workflowId, { change_note: note, spec_updates: specUpdates });
    } catch (err) {
      const msg = (err as Error).message || 'Failed to update workflow';
      setPatchError(msg);
    }
  }, [patchWorkflow, workflowId]);

  // Archive
  const handleArchive = useCallback(async () => {
    setShowMenu(false);
    try {
      await archiveWorkflow(workflowId);
      onBack();
    } catch (err) {
      notify.error((err as Error).message || 'Failed to archive');
    }
  }, [archiveWorkflow, workflowId, onBack]);

  // Add golden example
  const handleAddExample = useCallback(async () => {
    if (!exampleInput.trim() || !exampleOutput.trim()) return;
    await doPatch(
      { golden_examples_add: [{ input: exampleInput.trim(), output: exampleOutput.trim() }] },
      changeNote.trim() || 'Added golden example',
    );
    setShowAddExample(false);
    setExampleInput('');
    setExampleOutput('');
    setChangeNote('');
  }, [doPatch, exampleInput, exampleOutput, changeNote]);

  // Remove golden example
  const handleRemoveExample = useCallback(async (index: number) => {
    await doPatch(
      { golden_examples_remove_indices: [index] },
      'Removed golden example',
    );
  }, [doPatch]);

  // Save intent
  const handleSaveIntent = useCallback(async () => {
    await doPatch({ intent: intentValue }, 'Updated default prompt');
    setEditingIntent(false);
  }, [doPatch, intentValue]);

  // Save house rules
  const handleSaveHouseRules = useCallback(async () => {
    await doPatch({ house_rules: houseRulesValue }, 'Updated house rules');
    setEditingHouseRules(false);
  }, [doPatch, houseRulesValue]);

  // Set reference documents (full replacement)
  const handleAddReferenceDoc = useCallback(async (item: { id: string }) => {
    const current = spec?.reference_document_ids ?? [];
    if (current.includes(item.id)) return;
    await doPatch(
      { reference_document_ids: [...current, item.id] },
      'Added reference document',
    );
  }, [doPatch, spec?.reference_document_ids]);

  // Remove reference doc
  const handleRemoveReferenceDoc = useCallback(async (docId: string) => {
    const current = spec?.reference_document_ids ?? [];
    await doPatch(
      { reference_document_ids: current.filter((id) => id !== docId) },
      'Removed reference document',
    );
  }, [doPatch, spec?.reference_document_ids]);

  // Set output template
  const handleSetTemplate = useCallback(async (templateId: string | null) => {
    await doPatch({ output_template_id: templateId }, 'Updated output template');
  }, [doPatch]);

  // Navigate to conversation from run history
  const navigateToConversation = useCallback((conversationId: string | null) => {
    if (!conversationId) return;
    selectConversation(conversationId);
    setCurrentRoute('session');
  }, [selectConversation, setCurrentRoute]);

  if (isLoading && !detail) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] mb-4 transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workflows
        </button>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">Workflow not found.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] mb-4 transition-colors text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Workflows
      </button>

      {/* Header card */}
      <div className="p-6 mb-4 border bg-card border-border">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4 flex-1">
            <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
              {detail.icon ? (
                <span className="text-3xl">{detail.icon}</span>
              ) : (
                <Workflow className="w-8 h-8 text-muted-foreground/50" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-normal tracking-[-0.07em] mb-2 text-foreground">{detail.name}</h1>
              {detail.description && (
                <p className="text-sm font-normal tracking-[-0.07em] mb-2 text-muted-foreground">{detail.description}</p>
              )}
              <div className="flex items-center gap-3 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                <span>{detail.run_count} run{detail.run_count !== 1 ? 's' : ''}</span>
                {detail.last_run_at && <span>Last run {formatRelativeTime(detail.last_run_at)}</span>}
                {detail.current_revision && <span>Revision {detail.current_revision.revision_number}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRunSheet(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:bg-foreground/90"
            >
              <Play className="w-3.5 h-3.5" />
              Run Workflow
            </button>
            {/* Kebab menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded transition-colors hover:bg-accent text-muted-foreground hover:text-foreground"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-popover border-border">
                  <button
                    onClick={handleArchive}
                    className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                  >
                    <Trash2 className="w-3 h-3" />
                    Archive
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b gap-2 border-border mb-6">
        {([
          { key: 'knowledge' as const, label: 'Knowledge' },
          { key: 'history' as const, label: 'Run History' },
        ]).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Patch error */}
      {patchError && (
        <div className="mb-4 px-4 py-3 border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800/50 text-red-800 dark:text-red-200 text-xs font-normal tracking-[-0.07em] flex items-center justify-between">
          <span>{patchError}</span>
          <button onClick={() => setPatchError(null)} className="ml-2 hover:text-red-600">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Knowledge Tab */}
      {activeTab === 'knowledge' && spec && (
        <div className="space-y-6">

          {/* Default Prompt */}
          <div className="border bg-card border-border p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground uppercase">Default Prompt</h3>
              {!editingIntent && (
                <button
                  onClick={() => setEditingIntent(true)}
                  className="px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  Edit
                </button>
              )}
            </div>
            {editingIntent ? (
              <div className="space-y-2">
                <textarea
                  value={intentValue}
                  onChange={(e) => setIntentValue(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 text-xs font-normal tracking-[-0.07em] bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground resize-y"
                  disabled={isSaving}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveIntent}
                    disabled={isSaving}
                    className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-colors disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingIntent(false);
                      setIntentValue(spec.intent);
                    }}
                    className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap">
                {spec.intent || '(none)'}
              </p>
            )}
          </div>

          {/* Golden Examples */}
          <div className="border bg-card border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground uppercase">Golden Examples</h3>
              <button
                onClick={() => setShowAddExample(true)}
                className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>
            {spec.golden_examples.length === 0 ? (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">No golden examples yet.</p>
            ) : (
              <div className="space-y-3">
                {spec.golden_examples.map((ex: GoldenExample, idx: number) => (
                  <div key={idx} className="border border-border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase mb-1">Input</p>
                        <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap line-clamp-3">{ex.input}</p>
                        <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase mt-2 mb-1">Output</p>
                        <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap line-clamp-3">{ex.output}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveExample(idx)}
                        disabled={isSaving}
                        className="flex-shrink-0 p-1 text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-50"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reference Documents */}
          <div className="border bg-card border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground uppercase">Reference Documents</h3>
              <button
                onClick={() => setShowVaultPicker(true)}
                className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>
            {(!spec.reference_document_ids || spec.reference_document_ids.length === 0) ? (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">No reference documents bound. These are vault files the workflow always consults.</p>
            ) : (
              <div className="space-y-1">
                {spec.reference_document_ids.map((docId: string) => (
                  <div key={docId} className="flex items-center justify-between py-1.5 px-2 bg-muted/30">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">{docId}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveReferenceDoc(docId)}
                      disabled={isSaving}
                      className="flex-shrink-0 p-0.5 text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-50"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* House Rules */}
          <div className="border bg-card border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground uppercase">House Rules</h3>
              {!editingHouseRules && (
                <button
                  onClick={() => setEditingHouseRules(true)}
                  className="px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  Edit
                </button>
              )}
            </div>
            {editingHouseRules ? (
              <div className="space-y-2">
                <textarea
                  value={houseRulesValue}
                  onChange={(e) => setHouseRulesValue(e.target.value)}
                  rows={6}
                  placeholder="Markdown rules injected into every run (e.g. &quot;Always cite the firm's clause library by section number&quot;)"
                  className="w-full px-3 py-2 text-xs font-normal tracking-[-0.07em] bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground placeholder:text-muted-foreground resize-y"
                  disabled={isSaving}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveHouseRules}
                    disabled={isSaving}
                    className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-colors disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingHouseRules(false);
                      setHouseRulesValue(spec.house_rules);
                    }}
                    className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap">
                {spec.house_rules || '(none)'}
              </p>
            )}
          </div>

          {/* Output Template */}
          <div className="border bg-card border-border p-4">
            <h3 className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-2 uppercase">Output Template</h3>
            {templates.length === 0 ? (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">No templates available for this tenant.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleSetTemplate(null)}
                  disabled={isSaving}
                  className={`px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] border transition-colors disabled:opacity-50 ${
                    !spec.output_template_id
                      ? 'border-foreground text-foreground bg-accent'
                      : 'border-border text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  None
                </button>
                {templates.map((tmpl) => (
                  <button
                    key={tmpl.template_id}
                    onClick={() => handleSetTemplate(tmpl.template_id)}
                    disabled={isSaving}
                    className={`px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] border transition-colors disabled:opacity-50 ${
                      spec.output_template_id === tmpl.template_id
                        ? 'border-foreground text-foreground bg-accent'
                        : 'border-border text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    {tmpl.name} ({tmpl.format})
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Run History Tab */}
      {activeTab === 'history' && (
        <div>
          {runs.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">No Runs Yet</h3>
              <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto text-muted-foreground">
                Run this workflow to see results here.
              </p>
            </div>
          ) : (
            <div className="border border-border bg-card">
              {/* Table header */}
              <div className="grid grid-cols-5 gap-4 px-4 py-2 border-b border-border text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase">
                <span>Status</span>
                <span>Started</span>
                <span>Duration</span>
                <span>Tokens</span>
                <span></span>
              </div>
              {/* Rows */}
              {runs.map((run) => (
                <div
                  key={run.run_id}
                  className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border last:border-b-0 text-xs font-normal tracking-[-0.07em] hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => navigateToConversation(run.conversation_id)}
                >
                  <span className={`${
                    run.status === 'completed' ? 'text-green-600' :
                    run.status === 'failed' ? 'text-red-500' :
                    run.status === 'running' ? 'text-blue-500' :
                    'text-muted-foreground'
                  }`}>
                    {run.status}
                  </span>
                  <span className="text-muted-foreground">{formatRelativeTime(run.started_at)}</span>
                  <span className="text-muted-foreground">
                    {run.duration_ms > 0 ? `${(run.duration_ms / 1000).toFixed(1)}s` : '—'}
                  </span>
                  <span className="text-muted-foreground">
                    {run.total_tokens > 0 ? run.total_tokens.toLocaleString() : '—'}
                  </span>
                  <span className="text-muted-foreground text-right">
                    {run.conversation_id ? 'View →' : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Golden Example Modal */}
      <Dialog open={showAddExample} onOpenChange={(open) => { if (!open) setShowAddExample(false); }}>
        <DialogContent className="sm:max-w-[480px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">Add Golden Example</DialogTitle>
            <DialogDescription className="sr-only">Add an input/output pair as a few-shot example</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">Input</p>
              <textarea
                value={exampleInput}
                onChange={(e) => setExampleInput(e.target.value)}
                rows={3}
                placeholder="The user's request..."
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
                autoFocus
              />
            </div>
            <div>
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">Output</p>
              <textarea
                value={exampleOutput}
                onChange={(e) => setExampleOutput(e.target.value)}
                rows={3}
                placeholder="The ideal assistant response..."
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
              />
            </div>
            <div>
              <input
                type="text"
                value={changeNote}
                onChange={(e) => setChangeNote(e.target.value)}
                placeholder="Change note (optional)"
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => { setShowAddExample(false); setExampleInput(''); setExampleOutput(''); setChangeNote(''); }}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={handleAddExample}
              disabled={!exampleInput.trim() || !exampleOutput.trim() || isSaving}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Add'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Vault Picker for Reference Documents */}
      <VaultPickerModal
        isOpen={showVaultPicker}
        onClose={() => setShowVaultPicker(false)}
        onSelect={(item) => handleAddReferenceDoc(item)}
        mode="file"
      />

      {/* Run Workflow Sheet */}
      {detail && (
        <RunWorkflowSheet
          isOpen={showRunSheet}
          onClose={() => setShowRunSheet(false)}
          workflow={detail}
        />
      )}
    </div>
  );
}
