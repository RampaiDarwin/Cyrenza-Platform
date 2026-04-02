import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useUIStore, useWorkflowsStore, useWorkspacesStore } from '@/stores';
import type { WorkflowTemplate, WorkflowIndustry, ReferenceMaterial, DataSource, ExpectedOutput, MarketplaceListing, ExecutionMode, TemplateVersion, CompletionAction, Task, CreationMethod } from '@/stores/workflows/types';
import { VaultPickerModal } from '@/components/workspace/VaultPickerModal';
import { PendingCheckpointsDashboard } from '@/components/workspace/PendingCheckpointsDashboard';
import { WorkflowRunHistory } from '@/components/workspace/WorkflowRunHistory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';

import {
  Workflow,
  MoreHorizontal,
  Trash2,
  Pencil,
  Plus,
  ArrowLeft,
  Play,
  Check,
  X,
  Loader2,
  Users,
  FolderOpen,
  FileText,
  Star,
  Download,
  ChevronDown,
  Clock,
  History,
  RotateCcw,
  Monitor,
  Cog,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES & CONFIG
// =============================================================================

type WorkflowsTab = 'my-workflows' | 'history' | 'marketplace';

// Industry display config
const industryConfig: Record<WorkflowIndustry, { label: string; icon: string }> = {
  business: { label: 'Business', icon: '💼' },
  consulting: { label: 'Consulting', icon: '📊' },
  finance: { label: 'Finance', icon: '💰' },
  insurance: { label: 'Insurance', icon: '🛡️' },
  residential_re: { label: 'Residential RE', icon: '🏠' },
  commercial_re: { label: 'Commercial RE', icon: '🏢' },
  legal: { label: 'Legal', icon: '⚖️' },
  marketing: { label: 'Marketing', icon: '📣' },
};

// Form state for new template
interface TemplateFormState {
  name: string;
  description: string;
  industry: WorkflowIndustry;
  instructions: string;
  reference_materials: ReferenceMaterial[];
  data_sources: DataSource[];
  expected_outputs: ExpectedOutput[];
  is_public: boolean;
  execution_mode: ExecutionMode;
  task?: Task;
  completion_actions: CompletionAction[];
}

const initialFormState: TemplateFormState = {
  name: '',
  description: '',
  industry: 'business',
  instructions: '',
  reference_materials: [],
  data_sources: [],
  expected_outputs: [],
  is_public: false,
  execution_mode: 'interactive',
  completion_actions: [],
};

/**
 * Workflows Component
 *
 * Displays workflow templates as cards. Click to view/edit natural language
 * instructions and configuration. Starting a workflow navigates to Session.
 */
export function Workflows() {
  // UI Store
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const triggerBreadcrumbReset = useUIStore((state) => state.triggerBreadcrumbReset);
  const breadcrumbResetTrigger = useUIStore((state) => state.navigation.breadcrumbResetTrigger);
  const clearBreadcrumbTrail = useCallback(() => triggerBreadcrumbReset(), [triggerBreadcrumbReset]);

  // Workflows Store
  const templatesMap = useWorkflowsStore((state) => state.templates);
  const templates = useMemo(() => Array.from(templatesMap.values()), [templatesMap]);
  const currentTemplateId = useWorkflowsStore((state) => state.currentTemplateId);
  const isRunning = useWorkflowsStore((state) => state.isRunning);
  const isLoading = useWorkflowsStore((state) => state.isLoading);
  const fetchTemplates = useWorkflowsStore((state) => state.fetchTemplates);
  const createTemplate = useWorkflowsStore((state) => state.createTemplate);
  const updateTemplate = useWorkflowsStore((state) => state.updateTemplate);
  const deleteTemplate = useWorkflowsStore((state) => state.deleteTemplate);
  const selectTemplate = useWorkflowsStore((state) => state.selectTemplate);
  const startWorkflowAndNavigate = useWorkflowsStore((state) => state.startWorkflowAndNavigate);

  const runsMap = useWorkflowsStore((state) => state.runs);
  const runs = useMemo(() => Array.from(runsMap.values()), [runsMap]);
  const runTitlesMap = useMemo(() => {
    const map = new Map<string, string>();
    runs.forEach((r) => map.set(r.run_id, r.title));
    return map;
  }, [runs]);
  const fetchRuns = useWorkflowsStore((state) => state.fetchRuns);
  const pendingCheckpointsMap = useWorkflowsStore((state) => state.pendingCheckpoints);
  const pendingCheckpoints = useMemo(() => Array.from(pendingCheckpointsMap.values()), [pendingCheckpointsMap]);
  const fetchPendingCheckpoints = useWorkflowsStore((state) => state.fetchPendingCheckpoints);
  const respondToCheckpoint = useWorkflowsStore((state) => state.respondToCheckpoint);
  const selectRun = useWorkflowsStore((state) => state.selectRun);

  // Marketplace Store
  const marketplaceListings = useWorkflowsStore((state) => state.marketplaceListings) ?? [];
  const featuredListings = useWorkflowsStore((state) => state.featuredListings) ?? [];
  const marketplaceLoading = useWorkflowsStore((state) => state.marketplaceLoading) ?? false;
  const fetchMarketplaceListings = useWorkflowsStore((state) => state.fetchMarketplaceListings);
  const fetchFeaturedListings = useWorkflowsStore((state) => state.fetchFeaturedListings);
  const installListing = useWorkflowsStore((state) => state.installListing);
  const rateListing = useWorkflowsStore((state) => state.rateListing);

  // Workspace for install
  const currentWorkspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);

  // Local UI State
  const [activeTab, setActiveTab] = useState<WorkflowsTab>('my-workflows');
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingTemplateId, setRenamingTemplateId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedInstructions, setEditedInstructions] = useState('');

  // Creation State
  const [isCreating, setIsCreating] = useState(false);
  const [formState, setFormState] = useState<TemplateFormState>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [showVaultPicker, setShowVaultPicker] = useState<'file' | 'folder' | null>(null);
  const [completionActions, setCompletionActions] = useState<CompletionAction[]>([]);
  const [automationCron, setAutomationCron] = useState('');

  // Detail view state
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('interactive');
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [versions, setVersions] = useState<TemplateVersion[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [showScheduleEditor, setShowScheduleEditor] = useState(false);
  const [scheduleExpression, setScheduleExpression] = useState('');
  const [scheduleTimezone, setScheduleTimezone] = useState('America/New_York');
  const fetchTemplateVersions = useWorkflowsStore((state) => state.fetchTemplateVersions);
  const rollbackTemplate = useWorkflowsStore((state) => state.rollbackTemplate);

  // Marketplace UI State
  const [marketplaceSearch, setMarketplaceSearch] = useState('');
  const [marketplaceIndustry, setMarketplaceIndustry] = useState<WorkflowIndustry | ''>('');
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [ratingListingId, setRatingListingId] = useState<string | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingReview, setRatingReview] = useState('');

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return (templates || []).filter(template =>
      searchQuery === '' ||
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [templates, searchQuery]);

  // Fetch templates and pending checkpoints on mount
  useEffect(() => {
    fetchTemplates().catch(console.error);
    fetchPendingCheckpoints().catch(console.error);
  }, [fetchTemplates, fetchPendingCheckpoints]);

  // Clear breadcrumbs on unmount
  useEffect(() => {
    return () => {
      clearBreadcrumbTrail();
      selectTemplate(null);
    };
  }, [clearBreadcrumbTrail, selectTemplate]);

  // Listen for breadcrumb reset from header navigation
  const prevResetTrigger = useRef(breadcrumbResetTrigger);
  useEffect(() => {
    if (breadcrumbResetTrigger > prevResetTrigger.current) {
      setSelectedTemplate(null);
      selectTemplate(null);
      setIsEditing(false);
      setIsCreating(false);
      setFormState(initialFormState);
    }
    prevResetTrigger.current = breadcrumbResetTrigger;
  }, [breadcrumbResetTrigger, selectTemplate]);

  // Sync selected template from store
  useEffect(() => {
    if (currentTemplateId && !currentTemplateId.startsWith('temp_')) {
      const template = templates.find(t => t.template_id === currentTemplateId);
      if (template) {
        setSelectedTemplate(template);
        setEditedInstructions(template.instructions);
      }
    }
  }, [currentTemplateId, templates]);

  // =============================================================================
  // HANDLERS
  // =============================================================================

  const handleSelectTemplate = (template: WorkflowTemplate) => {
    selectTemplate(template.template_id);
    setSelectedTemplate(template);
    setEditedInstructions(template.instructions);
    setBreadcrumbTrail([{ label: template.name }]);
  };

  const handleBackToTemplates = () => {
    setSelectedTemplate(null);
    selectTemplate(null);
    setIsEditing(false);
    clearBreadcrumbTrail();
  };

  const handleCreateTemplate = () => {
    setFormState(initialFormState);
    setIsCreating(true);
    setBreadcrumbTrail([{ label: 'Create Workflow' }]);
  };

  const handleCancelCreate = () => {
    setIsCreating(false);
    setFormState(initialFormState);
    setCompletionActions([]);
    setAutomationCron('');
    clearBreadcrumbTrail();
  };

  // Validation
  const canPublish = useMemo(() => {
    return formState.name.trim().length > 0 && formState.instructions.trim().length >= 10;
  }, [formState]);

  const handleSaveDraft = async () => {
    if (!formState.name.trim() || !formState.instructions.trim()) return;

    setIsSaving(true);
    try {
      const newTemplate = await createTemplate({
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        industry: formState.industry,
        instructions: formState.instructions.trim(),
        reference_materials: formState.reference_materials.length > 0 ? formState.reference_materials : undefined,
        data_sources: formState.data_sources.length > 0 ? formState.data_sources : undefined,
        expected_outputs: formState.expected_outputs.length > 0 ? formState.expected_outputs : undefined,
        is_public: formState.is_public,
        execution_mode: formState.execution_mode,
        creation_method: 'manual' as CreationMethod,
        completion_actions: formState.completion_actions.length > 0 ? formState.completion_actions : undefined,
      });

      setIsCreating(false);
      setFormState(initialFormState);
      setSelectedTemplate(newTemplate);
      setBreadcrumbTrail([{ label: newTemplate.name }]);
    } catch (err) {
      console.error('Failed to create template:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartRename = (e: React.MouseEvent, template: WorkflowTemplate) => {
    e.stopPropagation();
    setRenamingTemplateId(template.template_id);
    setRenameValue(template.name);
  };

  const handleRename = async (templateId: string) => {
    if (renameValue.trim()) {
      try {
        await updateTemplate(templateId, { name: renameValue.trim() });
      } catch (err) {
        console.error('Failed to rename template:', err);
      }
    }
    setRenamingTemplateId(null);
    setRenameValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, templateId: string) => {
    if (e.key === 'Enter') {
      handleRename(templateId);
    } else if (e.key === 'Escape') {
      setRenamingTemplateId(null);
      setRenameValue('');
    }
  };

  const handleDelete = async (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    try {
      await deleteTemplate(templateId);
      if (selectedTemplate?.template_id === templateId) {
        handleBackToTemplates();
      }
    } catch (err) {
      console.error('Failed to delete template:', err);
    }
  };

  const handleStartWorkflow = async () => {
    if (!selectedTemplate) return;
    try {
      await startWorkflowAndNavigate(selectedTemplate.template_id, selectedTemplate.name, executionMode);
    } catch (err) {
      console.error('Failed to start workflow:', err);
    }
  };

  const handleShowVersionHistory = async () => {
    if (!selectedTemplate) return;
    setShowVersionHistory(true);
    setVersionsLoading(true);
    try {
      const v = await fetchTemplateVersions(selectedTemplate.template_id);
      setVersions(v);
    } catch {
      // handled by store
    } finally {
      setVersionsLoading(false);
    }
  };

  const handleRollback = async (version: number) => {
    if (!selectedTemplate) return;
    await rollbackTemplate(selectedTemplate.template_id, version);
    setShowVersionHistory(false);
    await fetchTemplates();
  };

  const handleSaveSchedule = async () => {
    if (!selectedTemplate) return;
    await updateTemplate(selectedTemplate.template_id, {
      schedule: scheduleExpression.trim() || null,
      schedule_config: scheduleExpression.trim()
        ? { timezone: scheduleTimezone }
        : null,
    });
    setShowScheduleEditor(false);
  };

  // Sync schedule state when selecting a template
  useEffect(() => {
    if (selectedTemplate) {
      setScheduleExpression(selectedTemplate.schedule || '');
      setScheduleTimezone(selectedTemplate.schedule_config?.timezone || 'America/New_York');
    }
  }, [selectedTemplate]);

  // Fetch runs when switching to history tab
  useEffect(() => {
    if (activeTab === 'history') {
      fetchRuns().catch(console.error);
    }
  }, [activeTab, fetchRuns]);

  // Fetch marketplace data when switching to templates tab
  useEffect(() => {
    if (activeTab === 'marketplace') {
      fetchMarketplaceListings({
        industry: marketplaceIndustry || undefined,
        q: marketplaceSearch || undefined,
      }).catch(console.error);
      fetchFeaturedListings().catch(console.error);
    }
  }, [activeTab, fetchMarketplaceListings, fetchFeaturedListings]);

  // Debounced marketplace search
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handleMarketplaceSearch = useCallback((value: string) => {
    setMarketplaceSearch(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      fetchMarketplaceListings({
        industry: marketplaceIndustry || undefined,
        q: value || undefined,
      }).catch(console.error);
    }, 300);
  }, [fetchMarketplaceListings, marketplaceIndustry]);

  const handleSetIndustry = useCallback((industry: WorkflowIndustry | '') => {
    setMarketplaceIndustry(industry);
    fetchMarketplaceListings({
      industry: industry || undefined,
      q: marketplaceSearch || undefined,
    }).catch(console.error);
  }, [fetchMarketplaceListings, marketplaceSearch]);

  const handleInstall = async (listingId: string) => {
    if (!currentWorkspaceId) return;
    setInstallingId(listingId);
    try {
      await installListing(listingId, currentWorkspaceId);
      setInstallingId(null);
    } catch (err) {
      console.error('Failed to install listing:', err);
      setInstallingId(null);
    }
  };

  const handleSubmitRating = async () => {
    if (!ratingListingId) return;
    try {
      await rateListing(ratingListingId, {
        rating: ratingValue,
        review: ratingReview.trim() || undefined,
      });
      setRatingListingId(null);
      setRatingValue(5);
      setRatingReview('');
      fetchMarketplaceListings({
        industry: marketplaceIndustry || undefined,
        q: marketplaceSearch || undefined,
      }).catch(console.error);
    } catch (err) {
      console.error('Failed to rate listing:', err);
    }
  };

  const handleSaveInstructions = async () => {
    if (!selectedTemplate) return;
    try {
      await updateTemplate(selectedTemplate.template_id, {
        instructions: editedInstructions
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save instructions:', err);
    }
  };

  // =============================================================================
  // TEMPLATE DETAIL VIEW
  // =============================================================================

  if (selectedTemplate) {
    const industry = industryConfig[selectedTemplate.industry];

    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-3xl mx-auto px-4 md:px-6 py-12 pb-6">
          {/* Back Button */}
          <button
            onClick={handleBackToTemplates}
            className="flex items-center gap-1.5 text-sm font-normal tracking-[-0.07em] mb-6 transition-colors text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Workflows
          </button>

          {/* Template Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{industry.icon}</span>
                <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  {industry.label}
                </span>
                <span className={cn(
                  "px-1.5 py-0.5 text-xs font-normal tracking-[-0.07em]",
                  selectedTemplate.status === 'active'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : selectedTemplate.status === 'draft'
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                )}>
                  {selectedTemplate.status}
                </span>
              </div>
              <h1 className="text-xl font-normal tracking-[-0.07em] text-foreground mb-1">
                {selectedTemplate.name}
              </h1>
              <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                {selectedTemplate.description || 'No description'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {/* Execution mode dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center gap-1 px-2 py-2 text-xs font-normal tracking-[-0.07em] border border-border border-r-0 hover:bg-accent transition-colors text-muted-foreground"
                    title="Execution mode"
                  >
                    {executionMode === 'interactive' ? <Monitor className="w-3 h-3" /> :
                     executionMode === 'autonomous' ? <Cog className="w-3 h-3" /> :
                     <Calendar className="w-3 h-3" />}
                    <ChevronDown className="w-2.5 h-2.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {([
                    { mode: 'interactive' as ExecutionMode, label: 'Interactive', desc: 'Chat with streaming', icon: Monitor },
                    { mode: 'autonomous' as ExecutionMode, label: 'Autonomous', desc: 'Runs autonomously', icon: Cog },
                  ]).map(({ mode, label, desc, icon: Icon }) => (
                    <DropdownMenuItem
                      key={mode}
                      onClick={() => setExecutionMode(mode)}
                      className={cn(
                        "flex items-start gap-2",
                        executionMode === mode && 'bg-accent'
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <div>
                        <div className="font-normal tracking-[-0.07em] text-foreground">{label}</div>
                        <div className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">{desc}</div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              {/* Start button */}
              <button
                onClick={handleStartWorkflow}
                disabled={isRunning || selectedTemplate.status === 'archived'}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                {isRunning ? 'Starting...' : 'Start'}
              </button>
            </div>
          </div>

          {/* Instructions Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground">
                Instructions
              </h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveInstructions}
                    className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-foreground hover:opacity-80 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedInstructions(selectedTemplate.instructions);
                    }}
                    className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-3 h-3" />
                    Cancel
                  </button>
                </div>
              )}
            </div>
            <div className="bg-muted/30 p-4">
              {isEditing ? (
                <textarea
                  value={editedInstructions}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditedInstructions(e.target.value)}
                  placeholder="Describe the work you want to accomplish in natural language..."
                  className="w-full min-h-[200px] text-sm font-normal tracking-[-0.07em] leading-relaxed bg-transparent border-none outline-none resize-none text-foreground placeholder-muted-foreground"
                  autoFocus
                />
              ) : (
                <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-foreground whitespace-pre-wrap">
                  {selectedTemplate.instructions || 'No instructions defined yet.'}
                </p>
              )}
            </div>
          </div>

          {/* Reference Materials */}
          {selectedTemplate.reference_materials && selectedTemplate.reference_materials.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-3 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-muted-foreground" />
                Reference Materials
              </h2>
              <div className="flex flex-wrap gap-2">
                {selectedTemplate.reference_materials.map((material, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground"
                  >
                    <FileText className="w-3 h-3" />
                    {material.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Agents */}
          {selectedTemplate.agents && selectedTemplate.agents.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                AI Agents
              </h2>
              <div className="flex flex-wrap gap-2">
                {selectedTemplate.agents.map((agent) => (
                  <span
                    key={agent}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground"
                  >
                    {agent}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Expected Outputs */}
          {selectedTemplate.expected_outputs && selectedTemplate.expected_outputs.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                Expected Outputs
              </h2>
              <div className="space-y-2">
                {selectedTemplate.expected_outputs.map((output, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 bg-muted/30"
                  >
                    <div>
                      <span className="text-xs font-normal tracking-[-0.07em] text-foreground">
                        {output.name}
                      </span>
                      {output.description && (
                        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mt-0.5">
                          {output.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                      {output.artifact_type}
                      {output.required && ' • required'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                Schedule
              </h2>
              <button
                onClick={() => setShowScheduleEditor(!showScheduleEditor)}
                className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
              >
                {showScheduleEditor ? 'Close' : selectedTemplate.schedule ? 'Edit' : 'Add Schedule'}
              </button>
            </div>
            {!showScheduleEditor && selectedTemplate.schedule ? (
              <div className="flex items-center gap-3 p-3 bg-muted/30">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs font-mono font-normal text-foreground">{selectedTemplate.schedule}</p>
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mt-0.5">
                    {selectedTemplate.schedule_config?.timezone || 'UTC'}
                  </p>
                </div>
              </div>
            ) : !showScheduleEditor ? (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">No schedule configured</p>
            ) : null}
            {showScheduleEditor && (
              <div className="space-y-4 p-3 bg-muted/30">
                <div>
                  <input
                    type="text"
                    value={scheduleExpression}
                    onChange={(e) => setScheduleExpression(e.target.value)}
                    placeholder="Cron expression (e.g. 0 9 * * 1)"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-2">Timezone</p>
                  <div className="flex gap-2 flex-wrap">
                    {['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'UTC'].map((tz) => (
                      <button
                        key={tz}
                        onClick={() => setScheduleTimezone(tz)}
                        className={cn(
                          "px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] border transition-colors",
                          scheduleTimezone === tz
                            ? "border-foreground text-foreground bg-accent"
                            : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                      >
                        {tz.split('/').pop()?.replace(/_/g, ' ') || tz}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleSaveSchedule}
                    className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-colors"
                  >
                    Save
                  </button>
                  {selectedTemplate.schedule && (
                    <button
                      onClick={async () => {
                        await updateTemplate(selectedTemplate.template_id, {
                          schedule: null,
                          schedule_config: null,
                        });
                        setScheduleExpression('');
                        setShowScheduleEditor(false);
                      }}
                      className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                    >
                      Remove Schedule
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Version History Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-normal tracking-[-0.07em] text-foreground flex items-center gap-2">
                <History className="w-4 h-4 text-muted-foreground" />
                Version History
              </h2>
              <button
                onClick={showVersionHistory ? () => setShowVersionHistory(false) : handleShowVersionHistory}
                className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
              >
                {showVersionHistory ? 'Close' : 'View'}
              </button>
            </div>
            {selectedTemplate.version && !showVersionHistory && (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">Current version: {selectedTemplate.version}</p>
            )}
            {showVersionHistory && (
              <div className="space-y-1 p-3 bg-muted/30">
                {versionsLoading ? (
                  <div className="flex items-center gap-2 py-2">
                    <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                    <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">Loading versions...</span>
                  </div>
                ) : versions.length === 0 ? (
                  <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground py-2">No version history available</p>
                ) : (
                  versions.map((v) => (
                    <div key={v.version} className="flex items-start justify-between py-2 border-b border-border/50 last:border-b-0">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-normal tracking-[-0.07em] text-foreground">v{v.version}</span>
                          {v.version === selectedTemplate.version && (
                            <span className="text-xs font-normal tracking-[-0.07em] text-green-500 uppercase">Current</span>
                          )}
                        </div>
                        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mt-0.5 truncate">
                          {v.instructions_preview}
                        </p>
                        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 mt-0.5">
                          {new Date(v.created_at).toLocaleString()}
                        </p>
                      </div>
                      {v.version !== selectedTemplate.version && (
                        <button
                          onClick={() => handleRollback(v.version)}
                          className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors flex-shrink-0 ml-2"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="pt-6 border-t border-border">
            <div className="flex items-center justify-between text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              <span>
                Created {new Date(selectedTemplate.created_at).toLocaleDateString()}
              </span>
              {selectedTemplate.run_count !== undefined && (
                <span>{selectedTemplate.run_count} runs</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =============================================================================
  // LIST VIEW
  // =============================================================================

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-[-0.07em] mb-6 text-muted-foreground">
          Conversational AI workflows with human-in-the-loop checkpoints
        </p>

        {/* Tabs */}
        <div className="mb-4">
          <div className="flex border-b gap-2 border-border">
            {[
              { key: 'my-workflows' as WorkflowsTab, label: 'My Workflows' },
              { key: 'history' as WorkflowsTab, label: 'History' },
              { key: 'marketplace' as WorkflowsTab, label: 'Templates' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 transition-colors",
                  activeTab === tab.key
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Templates (Marketplace) Tab */}
        {activeTab === 'marketplace' && (
          <div className="mt-6">
            {/* Search and Filters */}
            <div className="flex items-center justify-between mb-6">
              <div className="relative w-full md:w-[calc(33.333%-2px)]">
                <input
                  type="text"
                  placeholder="Find template..."
                  value={marketplaceSearch}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleMarketplaceSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="M21 21l-4.35-4.35"/>
                  </svg>
                </div>
              </div>
              {/* Industry Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-muted text-muted-foreground hover:bg-accent">
                    {marketplaceIndustry ? industryConfig[marketplaceIndustry].label : 'Industry'}
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleSetIndustry('')}>
                    <span className="flex-1">All Industries</span>
                    {!marketplaceIndustry && <Check className="w-3 h-3 ml-2" />}
                  </DropdownMenuItem>
                  {Object.entries(industryConfig).map(([key, { label }]) => (
                    <DropdownMenuItem key={key} onClick={() => handleSetIndustry(key as WorkflowIndustry)}>
                      <span className="flex-1">{label}</span>
                      {marketplaceIndustry === key && <Check className="w-3 h-3 ml-2" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Featured Section */}
            {featuredListings.length > 0 && !marketplaceSearch && !marketplaceIndustry && (
              <div className="mb-8">
                <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-3 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-yellow-500" />
                  Featured
                </h3>
                <div className="grid md:grid-cols-3 gap-1">
                  {featuredListings.slice(0, 3).map((listing) => (
                    <MarketplaceCard
                      key={listing.listing_id}
                      listing={listing}
                      installing={installingId === listing.listing_id}
                      onInstall={() => handleInstall(listing.listing_id)}
                      onRate={() => { setRatingListingId(listing.listing_id); setRatingValue(5); setRatingReview(''); }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Loading */}
            {marketplaceLoading && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
              </div>
            )}

            {/* Listings Grid */}
            {!marketplaceLoading && marketplaceListings.length > 0 && (
              <div className="grid md:grid-cols-3 gap-1">
                {marketplaceListings.map((listing) => (
                  <MarketplaceCard
                    key={listing.listing_id}
                    listing={listing}
                    installing={installingId === listing.listing_id}
                    onInstall={() => handleInstall(listing.listing_id)}
                    onRate={() => { setRatingListingId(listing.listing_id); setRatingValue(5); setRatingReview(''); }}
                  />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!marketplaceLoading && marketplaceListings.length === 0 && (
              <div className="text-center py-20 border bg-card border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <FileText className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-normal tracking-[-0.07em] mb-2 text-foreground">
                  No Templates Found
                </h3>
                <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                  {marketplaceSearch || marketplaceIndustry
                    ? 'Try adjusting your search or filters.'
                    : 'No templates available right now.'}
                </p>
              </div>
            )}

            {/* Rating Dialog — using Dialog component */}
            <Dialog open={!!ratingListingId} onOpenChange={(open) => { if (!open) setRatingListingId(null); }}>
              <DialogContent className="sm:max-w-sm bg-popover border-border">
                <DialogHeader>
                  <DialogTitle className="text-sm font-normal tracking-[-0.07em] text-foreground">
                    Rate this workflow
                  </DialogTitle>
                  <DialogDescription className="sr-only">Submit a rating and optional review</DialogDescription>
                </DialogHeader>
                <div className="py-2">
                  {/* Star Rating */}
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRatingValue(star)}
                        className="p-0.5"
                      >
                        <Star className={cn(
                          "w-5 h-5 transition-colors",
                          star <= ratingValue
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-muted-foreground'
                        )} />
                      </button>
                    ))}
                  </div>
                  {/* Review Text */}
                  <textarea
                    value={ratingReview}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRatingReview(e.target.value)}
                    placeholder="Write a review (optional)"
                    className="w-full px-0 py-2 text-sm font-normal tracking-[-0.07em] bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none h-20"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setRatingListingId(null)}
                    className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitRating}
                    className="px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-colors"
                  >
                    Submit
                  </button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="mt-6">
            <WorkflowRunHistory
              runs={runs}
              templates={templatesMap}
              isLoading={isLoading}
              onSelectRun={(runId) => {
                selectRun(runId);
                useUIStore.getState().setCurrentRoute('session');
              }}
            />
          </div>
        )}

        {/* My Workflows Tab */}
        {activeTab === 'my-workflows' && (
          <div className="mt-6">
            {/* Pending Checkpoints */}
            <PendingCheckpointsDashboard
              checkpoints={pendingCheckpoints}
              runTitles={runTitlesMap}
              onNavigateToRun={(runId) => {
                selectRun(runId);
                useUIStore.getState().setCurrentRoute('session');
              }}
              onRespond={async (runId, checkpointId, request) => {
                await respondToCheckpoint(runId, checkpointId, request);
                fetchPendingCheckpoints().catch(console.error);
              }}
            />

            {/* Search Bar and Create Button */}
            <div className="flex items-center justify-between mb-6">
              <div className="relative w-full md:w-[calc(33.333%-2px)]">
                <input
                  type="text"
                  placeholder="Find workflow..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="M21 21l-4.35-4.35"/>
                  </svg>
                </div>
              </div>
              <button
                onClick={handleCreateTemplate}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Workflow
              </button>
            </div>

            {/* Loading State */}
            {isLoading && templates.length === 0 && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
              </div>
            )}

            {/* Workflows Grid */}
            <div className="max-w-7xl">
              {filteredTemplates.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-1">
                  {filteredTemplates.map((template) => {
                    const industry = industryConfig[template.industry];

                    return (
                      <div
                        key={template.template_id}
                        onClick={() => renamingTemplateId !== template.template_id && handleSelectTemplate(template)}
                        className="relative p-4 border h-48 flex flex-col transition-all hover:shadow-lg cursor-pointer group bg-card border-border hover:border-foreground/20"
                      >
                        {/* Top row - industry, status, and menu */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{industry.icon}</span>
                            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                              {industry.label}
                            </span>
                            <span className={cn(
                              "w-1.5 h-1.5 rounded-full",
                              template.status === 'active' ? 'bg-green-500' :
                              template.status === 'draft' ? 'bg-yellow-500' : 'bg-gray-400'
                            )}/>
                          </div>
                          {/* Menu */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent"
                              >
                                <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => handleStartRename(e as unknown as React.MouseEvent, template)}>
                                <Pencil className="w-3 h-3 mr-2" />
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => handleDelete(e as unknown as React.MouseEvent, template.template_id)}
                                className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                              >
                                <Trash2 className="w-3 h-3 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        {/* Description / Instructions preview */}
                        <div className="flex-1 px-1">
                          <p className="text-xs font-normal tracking-[-0.07em] line-clamp-3 mb-2 text-muted-foreground">
                            {template.description || template.instructions?.slice(0, 150) || 'No description'}
                          </p>

                          {/* Quick info badges */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {template.agents && template.agents.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted/50 text-muted-foreground">
                                <Users className="w-2.5 h-2.5" />
                                {template.agents.length} agent{template.agents.length > 1 ? 's' : ''}
                              </span>
                            )}
                            {template.reference_materials && template.reference_materials.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted/50 text-muted-foreground">
                                <FolderOpen className="w-2.5 h-2.5" />
                                {template.reference_materials.length}
                              </span>
                            )}
                            {template.expected_outputs && template.expected_outputs.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted/50 text-muted-foreground">
                                <FileText className="w-2.5 h-2.5" />
                                {template.expected_outputs.length} output{template.expected_outputs.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Template name */}
                        <div className="mt-2">
                          {renamingTemplateId === template.template_id ? (
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRenameValue(e.target.value)}
                              onKeyDown={(e: React.KeyboardEvent) => handleRenameKeyDown(e, template.template_id)}
                              onBlur={() => handleRename(template.template_id)}
                              onClick={(e: React.MouseEvent) => e.stopPropagation()}
                              autoFocus
                              className="text-sm font-normal tracking-[-0.07em] mb-1 text-left w-full px-1 py-0.5 border-0 focus:outline-none focus:ring-1 bg-muted text-foreground focus:ring-ring"
                            />
                          ) : (
                            <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-left truncate text-foreground">
                              {template.name}
                            </h3>
                          )}
                        </div>

                        <div className="mt-auto pt-3 border-t border-border">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                              {new Date(template.created_at).toLocaleDateString()}
                            </p>
                            {template.run_count !== undefined && template.run_count > 0 && (
                              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                                {template.run_count} runs
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : !isLoading ? (
                <div className="text-center py-20 border bg-card border-border">
                  <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                    <Workflow className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-normal tracking-[-0.07em] mb-2 text-foreground">
                    No Workflows Yet
                  </h3>
                  <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                    Create AI-powered workflows with natural language instructions.
                  </p>
                  <button
                    onClick={handleCreateTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
                  >
                    <Plus className="w-3 h-3" />
                    Create Workflow
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}
        {/* Create Workflow Modal */}
        <Dialog open={isCreating} onOpenChange={(open) => { if (!open) handleCancelCreate(); }}>
          <DialogContent className="sm:max-w-[480px] bg-popover border-border">
            <DialogHeader>
              <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">
                Create Workflow
              </DialogTitle>
              <DialogDescription className="sr-only">Set up a new workflow template</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              {/* Workflow name */}
              <div>
                <input
                  type="text"
                  placeholder="Workflow name"
                  value={formState.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
                  maxLength={255}
                  autoFocus
                  disabled={isSaving}
                />
              </div>

              {/* Mode pills */}
              <div>
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-2">
                  Mode
                </p>
                <div className="flex gap-2 flex-wrap">
                  {([
                    { mode: 'interactive' as ExecutionMode, label: 'Work Session' },
                    { mode: 'autonomous' as ExecutionMode, label: 'One-time' },
                    { mode: 'scheduled' as ExecutionMode, label: 'Scheduled' },
                  ]).map(({ mode, label }) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFormState(prev => ({ ...prev, execution_mode: mode }))}
                      disabled={isSaving}
                      className={cn(
                        "px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] border transition-colors disabled:opacity-50",
                        formState.execution_mode === mode
                          ? "border-foreground text-foreground bg-accent"
                          : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <textarea
                  placeholder="Describe the work in natural language"
                  value={formState.instructions}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormState(prev => ({ ...prev, instructions: e.target.value }))}
                  rows={3}
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
                  disabled={isSaving}
                />
              </div>

              {/* Schedule (only for scheduled) */}
              {formState.execution_mode === 'scheduled' && (
                <div>
                  <input
                    type="text"
                    placeholder="Schedule (e.g. 0 9 * * 1 for every Monday at 9am)"
                    value={automationCron}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAutomationCron(e.target.value)}
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
                    disabled={isSaving}
                  />
                </div>
              )}

              {/* Attachments */}
              {formState.reference_materials.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {formState.reference_materials.map((ref, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] bg-muted/30 text-muted-foreground">
                      {ref.type === 'vault_folder' ? <FolderOpen className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                      {ref.name}
                      <button
                        onClick={() => setFormState(prev => ({
                          ...prev,
                          reference_materials: prev.reference_materials.filter((_, i) => i !== idx)
                        }))}
                        className="ml-0.5 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Completion actions */}
              {completionActions.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {completionActions.map((action, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] bg-muted/30 text-muted-foreground capitalize">
                      {action.action_type}
                      <button
                        onClick={() => setCompletionActions(prev => prev.filter((_, i) => i !== idx))}
                        className="ml-0.5 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Optional actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowVaultPicker('file')}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  <FolderOpen className="w-3 h-3" />
                  Attach
                </button>
                {formState.execution_mode !== 'interactive' && (
                  <button
                    type="button"
                    onClick={() => setCompletionActions(prev => [...prev, { action_type: 'email' }])}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-3 h-3" />
                    Notify
                  </button>
                )}
              </div>

              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                {formState.execution_mode === 'interactive' ? 'Starts a collaborative session with AI' : formState.execution_mode === 'scheduled' ? 'Runs automatically on the schedule' : 'Runs once autonomously'}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={handleCancelCreate}
                disabled={isSaving}
                className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={!canPublish || isSaving}
                className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Creating...' : 'Create'}
              </button>
            </div>
          </DialogContent>
        </Dialog>

        <VaultPickerModal
          isOpen={showVaultPicker !== null}
          onClose={() => setShowVaultPicker(null)}
          onSelect={(item) => {
            setFormState(prev => ({
              ...prev,
              reference_materials: [...prev.reference_materials, {
                type: item.type,
                name: item.name,
                ...(item.type === 'vault_document' ? { vault_document_id: item.id } : { vault_folder_id: item.id }),
              }]
            }));
          }}
          mode={showVaultPicker === 'folder' ? 'folder' : showVaultPicker === 'file' ? 'file' : 'both'}
        />
      </div>
    </div>
  );
}

// =============================================================================
// MARKETPLACE CARD COMPONENT
// =============================================================================

function MarketplaceCard({ listing, installing, onInstall, onRate }: {
  listing: MarketplaceListing;
  installing: boolean;
  onInstall: () => void;
  onRate: () => void;
}) {
  const industry = industryConfig[listing.industry];

  return (
    <div
      className="relative p-4 border h-48 flex flex-col transition-all hover:shadow-lg bg-card border-border hover:border-foreground/20"
    >
      {/* Top row */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">{industry?.icon || '📋'}</span>
        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
          {industry?.label || listing.industry}
        </span>
      </div>

      {/* Title & Description */}
      <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-1 truncate">
        {listing.title}
      </h3>
      <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground line-clamp-2 flex-1">
        {listing.description}
      </p>

      {/* Stats & Install */}
      <div className="mt-auto pt-3 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); onRate(); }}
              className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-yellow-500 transition-colors"
            >
              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              {listing.rating.toFixed(1)}
            </button>
            <span className="flex items-center gap-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              <Download className="w-3 h-3" />
              {listing.installation_count}
            </span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onInstall(); }}
            disabled={installing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {installing ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Plus className="w-3 h-3" />
            )}
            {installing ? 'Installing...' : 'Install'}
          </button>
        </div>
      </div>
    </div>
  );
}
