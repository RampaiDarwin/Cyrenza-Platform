import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  MoreHorizontal,
  Trash2,
  Plus,
  X,
  FileText,
  Clock,
  Loader2,
  GitFork,
  History,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { useWorkflowsStore, useUIStore, useChatStore } from '@/stores';
import { artifactTemplatesApi } from '@/lib/api/artifactTemplates';
import type { ArtifactTemplate } from '@/lib/api/artifactTemplates';
import { VaultPickerModal } from '@/components/workspace/VaultPickerModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { formatRelativeTime } from '@/utils';
import { notify } from '@/lib/notify';
import type {
  GoldenExample,
  WorkflowSpecUpdates,
  CatalogRequiredInput,
  WorkflowRevisionListItem,
  WorkflowSpec,
} from '@/lib/api/workflows';
import { RunWorkflowSheet } from './run-workflow-sheet';
import { ForkDialog } from './ForkDialog';

type DetailTab = 'knowledge' | 'history' | 'revisions';

interface WorkflowDetailProps {
  workflowId: string;
  onBack: () => void;
}

// =============================================================================
// DETAILS CARD — bordered container with header + always-visible content
// =============================================================================

function DetailsCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border bg-card border-border">
      <div className="px-4 py-3">
        <span className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
          {title}
        </span>
      </div>
      <div className="px-4 pb-4 border-t border-border">{children}</div>
    </div>
  );
}

// In-disclosure content block — title + content, separated by border-t
function ContentBlock({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="group py-5 border-t border-border first:border-t-0 first:pt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
          {title}
        </h3>
        {actions}
      </div>
      <div>{children}</div>
    </section>
  );
}

// Standalone card — used for the user-only customization surfaces
function SectionCard({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="group p-4 border bg-card border-border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
          {title}
        </h3>
        {actions}
      </div>
      <div>{children}</div>
    </div>
  );
}

// Sidebar grouping — title + content
function SidebarBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-2.5">
        {title}
      </h3>
      {children}
    </div>
  );
}

// =============================================================================
// MAIN
// =============================================================================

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
  const [editingProcedure, setEditingProcedure] = useState(false);
  const [procedureValue, setProcedureValue] = useState('');
  const [templates, setTemplates] = useState<ArtifactTemplate[]>([]);
  const [patchError, setPatchError] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRunSheet, setShowRunSheet] = useState(false);
  const [showForkDialog, setShowForkDialog] = useState(false);

  useEffect(() => {
    loadWorkflowDetail(workflowId);
  }, [workflowId, loadWorkflowDetail]);

  useEffect(() => {
    if (activeTab === 'history') loadRunHistory(workflowId);
  }, [activeTab, workflowId, loadRunHistory]);

  useEffect(() => {
    if (detail?.source === 'user') {
      artifactTemplatesApi.list().then(setTemplates).catch(() => {});
    }
  }, [detail?.source]);

  useEffect(() => {
    if (detail?.current_revision?.spec.intent != null) setIntentValue(detail.current_revision.spec.intent);
  }, [detail?.current_revision?.spec.intent]);

  useEffect(() => {
    if (detail?.current_revision?.spec.house_rules != null)
      setHouseRulesValue(detail.current_revision.spec.house_rules);
  }, [detail?.current_revision?.spec.house_rules]);

  useEffect(() => {
    if (detail?.current_revision?.spec.procedure != null)
      setProcedureValue(detail.current_revision.spec.procedure);
  }, [detail?.current_revision?.spec.procedure]);

  const spec = detail?.current_revision?.spec;
  const runs = runHistory.get(workflowId) ?? [];
  const isPlatform = detail?.source === 'platform';
  const readOnly = isPlatform;

  const doPatch = useCallback(
    async (specUpdates: WorkflowSpecUpdates, note: string) => {
      setPatchError(null);
      try {
        await patchWorkflow(workflowId, { change_note: note, spec_updates: specUpdates });
      } catch (err) {
        const msg = (err as Error).message || 'Failed to update workflow';
        setPatchError(msg);
      }
    },
    [patchWorkflow, workflowId],
  );

  const handleArchive = useCallback(async () => {
    setShowMenu(false);
    try {
      await archiveWorkflow(workflowId);
      onBack();
    } catch (err) {
      notify.error((err as Error).message || 'Failed to archive');
    }
  }, [archiveWorkflow, workflowId, onBack]);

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

  const handleRemoveExample = useCallback(
    async (index: number) => {
      await doPatch({ golden_examples_remove_indices: [index] }, 'Removed golden example');
    },
    [doPatch],
  );

  const handleSaveIntent = useCallback(async () => {
    await doPatch({ intent: intentValue }, 'Updated default prompt');
    setEditingIntent(false);
  }, [doPatch, intentValue]);

  const handleSaveHouseRules = useCallback(async () => {
    await doPatch({ house_rules: houseRulesValue }, 'Updated house rules');
    setEditingHouseRules(false);
  }, [doPatch, houseRulesValue]);

  const handleSaveProcedure = useCallback(async () => {
    await doPatch({ procedure: procedureValue }, 'Updated procedure');
    setEditingProcedure(false);
  }, [doPatch, procedureValue]);

  const handleAddReferenceDoc = useCallback(
    async (item: { id: string }) => {
      const current = spec?.reference_document_ids ?? [];
      if (current.includes(item.id)) return;
      await doPatch({ reference_document_ids: [...current, item.id] }, 'Added reference document');
    },
    [doPatch, spec?.reference_document_ids],
  );

  const handleRemoveReferenceDoc = useCallback(
    async (docId: string) => {
      const current = spec?.reference_document_ids ?? [];
      await doPatch(
        { reference_document_ids: current.filter((id) => id !== docId) },
        'Removed reference document',
      );
    },
    [doPatch, spec?.reference_document_ids],
  );

  const handleSetTemplate = useCallback(
    async (templateId: string | null) => {
      await doPatch({ output_template_id: templateId }, 'Updated output template');
    },
    [doPatch],
  );

  const navigateToConversation = useCallback(
    (conversationId: string | null) => {
      if (!conversationId) return;
      selectConversation(conversationId);
      setCurrentRoute('session');
    },
    [selectConversation, setCurrentRoute],
  );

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

  const requiredInputs: CatalogRequiredInput[] = spec?.catalog?.required_inputs ?? [];
  const hasActivity =
    detail.run_count > 0 || !!detail.last_run_at || (!isPlatform && !!detail.current_revision);

  return (
    <div>
      {/* Back */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] mb-6 transition-colors text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Workflows
      </button>

      {/* Hero — body type, no card */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-normal tracking-[-0.07em] text-foreground mb-3 max-w-3xl">
            {detail.name}
          </h1>
          {detail.description && (
            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground max-w-2xl leading-relaxed">
              {detail.description}
            </p>
          )}
        </div>
        {!isPlatform && (
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowMenu((s) => !s)}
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
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6">
        {(
          [
            { key: 'knowledge' as const, label: 'Knowledge' },
            { key: 'history' as const, label: 'Run History' },
            ...(!isPlatform
              ? [{ key: 'revisions' as const, label: 'Revisions' }]
              : []),
          ]
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 -mb-px rounded-none transition-colors ${
              activeTab === tab.key
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {patchError && (
        <div className="mb-4 px-4 py-3 border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800/50 text-red-800 dark:text-red-200 text-xs font-normal tracking-[-0.07em] flex items-center justify-between">
          <span>{patchError}</span>
          <button onClick={() => setPatchError(null)} className="ml-2 hover:text-red-600">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* KNOWLEDGE — two-column document layout */}
      {activeTab === 'knowledge' && spec && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main column */}
          <div className="lg:col-span-8 min-w-0 space-y-1">
            {/* Procedure details */}
            <DetailsCard title="Procedure details">
              {/* How it runs */}
              <ContentBlock
                title="How it runs"
                actions={
                  !readOnly && spec.procedure && !editingProcedure ? (
                    <button
                      onClick={() => setEditingProcedure(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      Edit
                    </button>
                  ) : null
                }
              >
                {!readOnly && editingProcedure ? (
                  <div className="space-y-2">
                    <textarea
                      value={procedureValue}
                      onChange={(e) => setProcedureValue(e.target.value)}
                      rows={10}
                      className="w-full px-3 py-2 text-sm font-normal tracking-[-0.07em] bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground resize-y leading-relaxed"
                      disabled={isSaving}
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleSaveProcedure}
                        disabled={isSaving}
                        className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-colors disabled:opacity-50"
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingProcedure(false);
                          setProcedureValue(spec.procedure ?? '');
                        }}
                        className="px-2.5 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : spec.procedure ? (
                  <p className="text-sm font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap leading-relaxed">
                    {spec.procedure}
                  </p>
                ) : (
                  <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                    No procedure prose yet.{' '}
                    {!readOnly && (
                      <button
                        onClick={() => setEditingProcedure(true)}
                        className="underline hover:text-foreground transition-colors"
                      >
                        Add one
                      </button>
                    )}
                  </p>
                )}
              </ContentBlock>

              {/* House rules */}
              <ContentBlock
                title="House rules"
                actions={
                  !readOnly && !editingHouseRules ? (
                    <button
                      onClick={() => setEditingHouseRules(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      Edit
                    </button>
                  ) : null
                }
              >
                {!readOnly && editingHouseRules ? (
                  <div className="space-y-2">
                    <textarea
                      value={houseRulesValue}
                      onChange={(e) => setHouseRulesValue(e.target.value)}
                      rows={6}
                      placeholder="Markdown rules injected into every run..."
                      className="w-full px-3 py-2 text-sm font-normal tracking-[-0.07em] bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground placeholder:text-muted-foreground resize-y leading-relaxed"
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
                ) : spec.house_rules ? (
                  <p className="text-sm font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap leading-relaxed">
                    {spec.house_rules}
                  </p>
                ) : (
                  <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                    No house rules.
                  </p>
                )}
              </ContentBlock>

              {/* Default prompt */}
              <ContentBlock
                title="Default prompt"
                actions={
                  !readOnly && !editingIntent ? (
                    <button
                      onClick={() => setEditingIntent(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      Edit
                    </button>
                  ) : null
                }
              >
                {!readOnly && editingIntent ? (
                  <div className="space-y-2">
                    <textarea
                      value={intentValue}
                      onChange={(e) => setIntentValue(e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 text-sm font-normal tracking-[-0.07em] bg-transparent border border-border focus:border-foreground focus:outline-none transition-colors text-foreground resize-y leading-relaxed"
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
                ) : spec.intent ? (
                  <p className="text-sm font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap leading-relaxed">
                    {spec.intent}
                  </p>
                ) : (
                  <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                    No default prompt set.
                  </p>
                )}
              </ContentBlock>
            </DetailsCard>

            {/* User-only customization sections */}
            {!isPlatform && (
              <>
                <SectionCard
                  title="Golden examples"
                  actions={
                    <button
                      onClick={() => setShowAddExample(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="w-3 h-3" />
                      Add
                    </button>
                  }
                >
                  {spec.golden_examples.length === 0 ? (
                    <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                      No golden examples yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {spec.golden_examples.map((ex: GoldenExample, idx: number) => (
                        <div key={idx} className="group/example border border-border p-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <p className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
                              Example {idx + 1}
                            </p>
                            <button
                              onClick={() => handleRemoveExample(idx)}
                              disabled={isSaving}
                              className="opacity-0 group-hover/example:opacity-100 transition-opacity text-xs text-muted-foreground hover:text-red-500 disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                          <p className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground/70 mb-1">
                            Input
                          </p>
                          <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap line-clamp-2 mb-2 leading-relaxed">
                            {ex.input}
                          </p>
                          <p className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground/70 mb-1">
                            Output
                          </p>
                          <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap line-clamp-2 leading-relaxed">
                            {ex.output}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>

                <SectionCard
                  title="Reference documents"
                  actions={
                    <button
                      onClick={() => setShowVaultPicker(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="w-3 h-3" />
                      Add
                    </button>
                  }
                >
                  {!spec.reference_document_ids || spec.reference_document_ids.length === 0 ? (
                    <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                      No reference documents bound. These are vault files the workflow always consults.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {spec.reference_document_ids.map((docId: string) => (
                        <div
                          key={docId}
                          className="group/ref flex items-center justify-between py-1.5 px-2 bg-muted/30"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" />
                            <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">
                              {docId}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveReferenceDoc(docId)}
                            disabled={isSaving}
                            className="opacity-0 group-hover/ref:opacity-100 transition-opacity text-xs text-muted-foreground hover:text-red-500 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>

                <SectionCard title="Output template">
                  {templates.length === 0 ? (
                    <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                      No templates available for this tenant.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleSetTemplate(null)}
                        disabled={isSaving}
                        className={`px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] border transition-colors disabled:opacity-50 ${
                          !spec.output_template_id
                            ? 'border-foreground bg-foreground text-background'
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
                              ? 'border-foreground bg-foreground text-background'
                              : 'border-border text-muted-foreground hover:text-foreground hover:bg-accent'
                          }`}
                        >
                          {tmpl.name} ({tmpl.format})
                        </button>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
            <div className="border bg-card border-border p-5 space-y-5">
              <div className="space-y-2">
                <button
                  onClick={() => setShowRunSheet(true)}
                  className="w-full flex items-center justify-center px-3 py-2.5 text-sm font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:bg-foreground/90"
                >
                  Run
                </button>
                {isPlatform && (
                  <button
                    onClick={() => setShowForkDialog(true)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-normal tracking-[-0.07em] transition-colors border border-border text-foreground hover:bg-accent"
                  >
                    <GitFork className="w-4 h-4" />
                    Save your version
                  </button>
                )}
              </div>

              {requiredInputs.length > 0 && (
                <>
                  <div className="h-px bg-border" />
                  <SidebarBlock title="Inputs">
                    <div className="space-y-3">
                      {requiredInputs.map((input) => (
                        <div key={input.id}>
                          <p className="text-xs font-normal tracking-[-0.07em] text-foreground">
                            {input.label}
                          </p>
                          <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground mt-0.5">
                            {[
                              input.required ? 'Required' : 'Optional',
                              input.auto_detect ? 'Auto-detected' : null,
                              input.accepts && input.accepts.length > 0
                                ? input.accepts.map((a) => a.toUpperCase()).join(', ')
                                : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </SidebarBlock>
                </>
              )}

              {hasActivity && (
                <>
                  <div className="h-px bg-border" />
                  <SidebarBlock title="Activity">
                    <dl className="space-y-1.5">
                      {detail.run_count > 0 && (
                        <div className="flex items-baseline justify-between text-xs">
                          <dt className="font-normal tracking-[-0.07em] text-muted-foreground">Runs</dt>
                          <dd className="font-normal tracking-[-0.07em] text-foreground">
                            {detail.run_count}
                          </dd>
                        </div>
                      )}
                      {detail.last_run_at && (
                        <div className="flex items-baseline justify-between text-xs">
                          <dt className="font-normal tracking-[-0.07em] text-muted-foreground">Last run</dt>
                          <dd className="font-normal tracking-[-0.07em] text-foreground">
                            {formatRelativeTime(detail.last_run_at)}
                          </dd>
                        </div>
                      )}
                      {!isPlatform && detail.current_revision && (
                        <div className="flex items-baseline justify-between text-xs">
                          <dt className="font-normal tracking-[-0.07em] text-muted-foreground">Revision</dt>
                          <dd className="font-normal tracking-[-0.07em] text-foreground">
                            {detail.current_revision.revision_number}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </SidebarBlock>
                </>
              )}

              {readOnly && (
                <>
                  <div className="h-px bg-border" />
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
                    Cyrenza-shipped procedure — read-only.{' '}
                    <button
                      onClick={() => setShowForkDialog(true)}
                      className="underline hover:text-foreground transition-colors"
                    >
                      Save your version
                    </button>{' '}
                    to customize.
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* RUN HISTORY */}
      {activeTab === 'history' && (
        <div>
          {runs.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">No runs yet</h3>
              <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto text-muted-foreground">
                Run this workflow to see results here.
              </p>
            </div>
          ) : (
            <div className="border border-border bg-card">
              <div className="grid grid-cols-5 gap-4 px-4 py-2 border-b border-border text-[10px] font-normal tracking-[-0.07em] text-muted-foreground uppercase">
                <span>Status</span>
                <span>Started</span>
                <span>Duration</span>
                <span>Tokens</span>
                <span></span>
              </div>
              {runs.map((run) => (
                <div
                  key={run.run_id}
                  className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border last:border-b-0 text-xs font-normal tracking-[-0.07em] hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => navigateToConversation(run.conversation_id)}
                >
                  <span
                    className={`${
                      run.status === 'completed'
                        ? 'text-green-600'
                        : run.status === 'failed'
                          ? 'text-red-500'
                          : run.status === 'running'
                            ? 'text-foreground'
                            : 'text-muted-foreground'
                    }`}
                  >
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

      {/* REVISIONS */}
      {activeTab === 'revisions' && !isPlatform && (
        <RevisionsTab workflowId={workflowId} />
      )}

      {/* Add Golden Example Modal */}
      <Dialog open={showAddExample} onOpenChange={(open) => { if (!open) setShowAddExample(false); }}>
        <DialogContent className="sm:max-w-[480px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">Add golden example</DialogTitle>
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
              onClick={() => {
                setShowAddExample(false);
                setExampleInput('');
                setExampleOutput('');
                setChangeNote('');
              }}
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

      <VaultPickerModal
        isOpen={showVaultPicker}
        onClose={() => setShowVaultPicker(false)}
        onSelect={(item) => handleAddReferenceDoc(item)}
        mode="file"
      />

      {detail && (
        <RunWorkflowSheet
          isOpen={showRunSheet}
          onClose={() => setShowRunSheet(false)}
          workflow={detail}
        />
      )}

      {detail && (
        <ForkDialog
          isOpen={showForkDialog}
          onClose={() => setShowForkDialog(false)}
          workflow={detail}
        />
      )}
    </div>
  );
}

// =============================================================================
// REVISIONS TAB — immutable version history with per-field semantic diff
// =============================================================================

type FieldChangeKind = 'text' | 'refs' | 'examples';

interface FieldChange {
  label: string;
  kind: FieldChangeKind;
  before: string | string[] | null;
  after: string | string[] | null;
}

// The seven editable spec slots that produce a new revision. Catalog /
// input-shape / agent metadata are immutable from the editor, so they're
// intentionally excluded from the diff surface.
const TEXT_FIELDS: Array<[keyof WorkflowSpec, string]> = [
  ['intent', 'Default prompt'],
  ['procedure', 'How it runs'],
  ['house_rules', 'House rules'],
  ['model_override', 'Model override'],
  ['output_template_id', 'Output template'],
];

function truncate(s: string, n = 280): string {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

/** Diff two specs into the per-field change list. `prev === null` means this
 *  is the initial revision, so every populated slot reads as a first-set. */
function computeSpecDiff(prev: WorkflowSpec | null, curr: WorkflowSpec): FieldChange[] {
  const changes: FieldChange[] = [];

  for (const [key, label] of TEXT_FIELDS) {
    const before = (prev ? (prev[key] as unknown) : null) as string | null;
    const after = (curr[key] as unknown) as string | null;
    if ((before ?? '') !== (after ?? '')) {
      changes.push({ label, kind: 'text', before: before ?? null, after: after ?? null });
    }
  }

  const prevRefs = prev?.reference_document_ids ?? [];
  const currRefs = curr.reference_document_ids ?? [];
  if (prevRefs.join(' ') !== currRefs.join(' ')) {
    changes.push({
      label: 'Reference documents',
      kind: 'refs',
      before: prevRefs,
      after: currRefs,
    });
  }

  const enc = (e: GoldenExample) => `${e.input} ${e.output}`;
  const prevEx = (prev?.golden_examples ?? []).map(enc);
  const currEx = (curr.golden_examples ?? []).map(enc);
  if (prevEx.join('') !== currEx.join('')) {
    changes.push({
      label: 'Golden examples',
      kind: 'examples',
      before: (prev?.golden_examples ?? []).map((e) => e.input),
      after: (curr.golden_examples ?? []).map((e) => e.input),
    });
  }

  return changes;
}

function TextDiff({
  before,
  after,
  hasPredecessor,
}: {
  before: string | null;
  after: string | null;
  hasPredecessor: boolean;
}) {
  const beforeText = (before ?? '').trim();
  const afterText = (after ?? '').trim();
  return (
    <div className="space-y-1.5">
      {hasPredecessor && beforeText && (
        <div className="flex gap-2.5">
          <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-red-500/70 flex-shrink-0 w-12 pt-0.5">
            Before
          </span>
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {truncate(beforeText)}
          </p>
        </div>
      )}
      {afterText ? (
        <div className="flex gap-2.5">
          <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-green-600/70 flex-shrink-0 w-12 pt-0.5">
            {hasPredecessor && beforeText ? 'After' : 'Set'}
          </span>
          <p className="text-xs font-normal tracking-[-0.07em] text-foreground whitespace-pre-wrap leading-relaxed">
            {truncate(afterText)}
          </p>
        </div>
      ) : (
        <div className="flex gap-2.5">
          <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground flex-shrink-0 w-12 pt-0.5">
            After
          </span>
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground italic">Cleared</p>
        </div>
      )}
    </div>
  );
}

function ListDiff({
  before,
  after,
  noun,
}: {
  before: string[];
  after: string[];
  noun: string;
}) {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  const added = after.filter((x) => !beforeSet.has(x));
  const removed = before.filter((x) => !afterSet.has(x));
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground">
        {before.length} → {after.length} {after.length === 1 ? noun : `${noun}s`}
      </p>
      {added.map((id) => (
        <div
          key={`a-${id}`}
          className="flex items-start gap-1.5 text-xs font-normal tracking-[-0.07em] text-green-600"
        >
          <Plus className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className="break-all">{id}</span>
        </div>
      ))}
      {removed.map((id) => (
        <div
          key={`r-${id}`}
          className="flex items-start gap-1.5 text-xs font-normal tracking-[-0.07em] text-red-500"
        >
          <X className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className="break-all line-through">{id}</span>
        </div>
      ))}
    </div>
  );
}

function ExamplesDiff({ before, after }: { before: string[]; after: string[] }) {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  const added = after.filter((x) => !beforeSet.has(x));
  const removed = before.filter((x) => !afterSet.has(x));
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground">
        {before.length} → {after.length} {after.length === 1 ? 'example' : 'examples'}
      </p>
      {added.map((inp, i) => (
        <div
          key={`a-${i}`}
          className="flex items-start gap-1.5 text-xs font-normal tracking-[-0.07em] text-green-600"
        >
          <Plus className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className="line-clamp-1">{inp || '(empty input)'}</span>
        </div>
      ))}
      {removed.map((inp, i) => (
        <div
          key={`r-${i}`}
          className="flex items-start gap-1.5 text-xs font-normal tracking-[-0.07em] text-red-500"
        >
          <X className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className="line-clamp-1">{inp || '(empty input)'}</span>
        </div>
      ))}
      {added.length === 0 && removed.length === 0 && (
        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground italic">
          Example content edited in place
        </p>
      )}
    </div>
  );
}

function FieldDiff({ change, hasPredecessor }: { change: FieldChange; hasPredecessor: boolean }) {
  return (
    <div>
      <p className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1.5">
        {change.label}
      </p>
      {change.kind === 'text' && (
        <TextDiff
          before={change.before as string | null}
          after={change.after as string | null}
          hasPredecessor={hasPredecessor}
        />
      )}
      {change.kind === 'refs' && (
        <ListDiff
          before={(change.before as string[]) ?? []}
          after={(change.after as string[]) ?? []}
          noun="document"
        />
      )}
      {change.kind === 'examples' && (
        <ExamplesDiff
          before={(change.before as string[]) ?? []}
          after={(change.after as string[]) ?? []}
        />
      )}
    </div>
  );
}

// Stable empty reference so the store selector doesn't churn between renders.
const EMPTY_REVISIONS: WorkflowRevisionListItem[] = [];

function RevisionsTab({ workflowId }: { workflowId: string }) {
  const revisions = useWorkflowsStore((s) => s.revisions.get(workflowId) ?? EMPTY_REVISIONS);
  const isLoadingRevisions = useWorkflowsStore((s) => s.isLoadingRevisions);
  const isRestoringRevision = useWorkflowsStore((s) => s.isRestoringRevision);
  const loadRevisions = useWorkflowsStore((s) => s.loadRevisions);
  const loadRevisionSpec = useWorkflowsStore((s) => s.loadRevisionSpec);
  const restoreRevision = useWorkflowsStore((s) => s.restoreRevision);

  const [expanded, setExpanded] = useState<number | null>(null);
  const [specs, setSpecs] = useState<Map<number, WorkflowSpec>>(new Map());
  const [fetching, setFetching] = useState<Set<number>>(new Set());
  const [confirmRestore, setConfirmRestore] = useState<number | null>(null);

  useEffect(() => {
    loadRevisions(workflowId);
  }, [workflowId, loadRevisions]);

  const ensureSpec = useCallback(
    async (revNumber: number) => {
      if (specs.has(revNumber) || fetching.has(revNumber)) return;
      setFetching((prev) => new Set(prev).add(revNumber));
      try {
        const detail = await loadRevisionSpec(workflowId, revNumber);
        setSpecs((prev) => new Map(prev).set(revNumber, detail.spec));
      } catch {
        /* store surfaces the error; leave uncached so a re-expand retries */
      } finally {
        setFetching((prev) => {
          const next = new Set(prev);
          next.delete(revNumber);
          return next;
        });
      }
    },
    [specs, fetching, loadRevisionSpec, workflowId],
  );

  const toggle = useCallback(
    (rev: WorkflowRevisionListItem, idx: number) => {
      const willExpand = expanded !== rev.revision_number;
      setConfirmRestore(null);
      setExpanded(willExpand ? rev.revision_number : null);
      if (willExpand) {
        ensureSpec(rev.revision_number);
        // Newest-first list — the predecessor is the next index down.
        const predecessor = revisions[idx + 1];
        if (predecessor) ensureSpec(predecessor.revision_number);
      }
    },
    [expanded, ensureSpec, revisions],
  );

  const handleRestore = useCallback(
    async (revNumber: number) => {
      try {
        await restoreRevision(workflowId, revNumber);
        setConfirmRestore(null);
        setExpanded(null);
        setSpecs(new Map());
        notify.success(`Restored revision ${revNumber} as a new revision`);
      } catch (err) {
        notify.error((err as Error).message || 'Failed to restore revision');
      }
    },
    [restoreRevision, workflowId],
  );

  if (isLoadingRevisions && revisions.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (revisions.length === 0) {
    return (
      <div className="text-center py-20 border bg-card border-border">
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
          <History className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">No revisions yet</h3>
        <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto text-muted-foreground">
          Editing a knowledge slot creates an immutable revision you can review and restore here.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-card">
      {revisions.map((rev, idx) => {
        const predecessor = revisions[idx + 1] ?? null;
        const isOpen = expanded === rev.revision_number;
        const currSpec = specs.get(rev.revision_number);
        const prevSpec = predecessor ? specs.get(predecessor.revision_number) : null;
        const specsReady = !!currSpec && (!predecessor || !!prevSpec);
        const diff = specsReady && currSpec ? computeSpecDiff(prevSpec ?? null, currSpec) : [];

        return (
          <div key={rev.id} className="border-b border-border last:border-b-0">
            <div className="flex items-center gap-3 px-4 py-3">
              <button
                onClick={() => toggle(rev, idx)}
                className="flex items-center gap-3 flex-1 min-w-0 text-left rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                aria-expanded={isOpen}
              >
                <ChevronRight
                  className={`w-3.5 h-3.5 flex-shrink-0 text-muted-foreground transition-transform ${
                    isOpen ? 'rotate-90' : ''
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-normal tracking-[-0.07em] text-foreground">
                      Revision {rev.revision_number}
                    </span>
                    {rev.is_current && (
                      <span className="text-[10px] font-normal tracking-[-0.07em] uppercase px-1.5 py-0.5 bg-foreground text-background">
                        Current
                      </span>
                    )}
                  </div>
                  {rev.change_note && (
                    <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate mt-0.5">
                      {rev.change_note}
                    </p>
                  )}
                </div>
                <div className="hidden sm:block text-right flex-shrink-0">
                  <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground truncate max-w-[180px]">
                    {rev.created_by_email || rev.created_by || 'Unknown'}
                  </p>
                  <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/70">
                    {formatRelativeTime(rev.created_at)}
                  </p>
                </div>
              </button>

              {!rev.is_current &&
                (confirmRestore === rev.revision_number ? (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => handleRestore(rev.revision_number)}
                      disabled={isRestoringRevision}
                      className="px-2 py-1 text-[11px] font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-colors"
                    >
                      {isRestoringRevision ? 'Restoring…' : 'Confirm'}
                    </button>
                    <button
                      onClick={() => setConfirmRestore(null)}
                      disabled={isRestoringRevision}
                      className="px-2 py-1 text-[11px] font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmRestore(rev.revision_number)}
                    className="flex items-center gap-1 flex-shrink-0 px-2 py-1 text-[11px] font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore
                  </button>
                ))}
            </div>

            {isOpen && (
              <div className="px-4 pb-4 border-t border-border bg-muted/20">
                {!specsReady ? (
                  <div className="flex items-center gap-2 py-3 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading changes…
                  </div>
                ) : diff.length === 0 ? (
                  <p className="py-3 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                    {predecessor
                      ? 'No tracked field changes in this revision.'
                      : 'Initial revision — the baseline for every later change.'}
                  </p>
                ) : (
                  <div className="pt-3 space-y-4">
                    {!predecessor && (
                      <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/70">
                        Initial revision — fields set at creation
                      </p>
                    )}
                    {diff.map((change) => (
                      <FieldDiff key={change.label} change={change} hasPredecessor={!!predecessor} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
