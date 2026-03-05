import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useUIStore, useWorkflowsStore } from '@/stores';
import type { WorkflowTemplate, WorkflowIndustry, ReferenceMaterial, DataSource, ExpectedOutput, ArtifactType } from '@/stores/workflows/types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Workflow,
  MoreHorizontal, 
  Trash2, 
  Pencil,
  Plus,
  ArrowLeft,
  ArrowRight,
  Play,
  Check,
  X,
  Loader2,
  Users,
  FolderOpen,
  FileText,
  Database,
  Bot,
  Save,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES & CONFIG
// =============================================================================

// Creation wizard step
type CreationStep = 'basics' | 'instructions' | 'references' | 'datasources' | 'agents' | 'outputs' | 'review';

const CREATION_STEPS: { id: CreationStep; label: string; required: boolean }[] = [
  { id: 'basics', label: 'Basic Info', required: true },
  { id: 'instructions', label: 'Instructions', required: true },
  { id: 'references', label: 'References', required: false },
  { id: 'datasources', label: 'Data Sources', required: false },
  { id: 'agents', label: 'Agents', required: false },
  { id: 'outputs', label: 'Outputs', required: false },
  { id: 'review', label: 'Review', required: true },
];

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

// Available agents (simplified for now)
const AVAILABLE_AGENTS = [
  { id: 'cy_general', name: 'Cy General Assistant', industry: 'business' },
  { id: 'cy_contract_review', name: 'Cy Contract Review', industry: 'legal' },
  { id: 'cy_legal_docs', name: 'Cy Legal Docs', industry: 'legal' },
  { id: 'cy_deal_diligence', name: 'Cy Deal Diligence', industry: 'finance' },
  { id: 'cy_financial_reporting', name: 'Cy Financial Reporting', industry: 'finance' },
  { id: 'cy_market_research', name: 'Cy Market Research', industry: 'marketing' },
  { id: 'cy_content_strategy', name: 'Cy Content Strategy', industry: 'marketing' },
  { id: 'cy_risk_assessment', name: 'Cy Risk Assessment', industry: 'insurance' },
  { id: 'cy_property_analysis', name: 'Cy Property Analysis', industry: 'residential_re' },
  { id: 'cy_commercial_valuation', name: 'Cy Commercial Valuation', industry: 'commercial_re' },
];

// Artifact types for outputs
const ARTIFACT_TYPES: { value: ArtifactType; label: string }[] = [
  { value: 'document', label: 'Document' },
  { value: 'spreadsheet', label: 'Spreadsheet' },
  { value: 'presentation', label: 'Presentation' },
  { value: 'report', label: 'Report' },
  { value: 'analysis', label: 'Analysis' },
  { value: 'code', label: 'Code' },
];

// Form state for new template
interface TemplateFormState {
  name: string;
  description: string;
  industry: WorkflowIndustry;
  instructions: string;
  reference_materials: ReferenceMaterial[];
  data_sources: DataSource[];
  agents: string[];
  expected_outputs: ExpectedOutput[];
  is_public: boolean;
}

const initialFormState: TemplateFormState = {
  name: '',
  description: '',
  industry: 'business',
  instructions: '',
  reference_materials: [],
  data_sources: [],
  agents: [],
  expected_outputs: [],
  is_public: false,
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
  
  // Workflows Store - using new template-based API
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

  // Local UI State
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [templateMenuId, setTemplateMenuId] = useState<string | null>(null);
  const [renamingTemplateId, setRenamingTemplateId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedInstructions, setEditedInstructions] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  // Creation Wizard State
  const [isCreating, setIsCreating] = useState(false);
  const [creationStep, setCreationStep] = useState<CreationStep>('basics');
  const [formState, setFormState] = useState<TemplateFormState>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [newOutputName, setNewOutputName] = useState('');
  const [newOutputType, setNewOutputType] = useState<ArtifactType>('document');
  const [newOutputRequired, setNewOutputRequired] = useState(false);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return (templates || []).filter(template => 
      searchQuery === '' || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [templates, searchQuery]);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setTemplateMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch templates on mount
  useEffect(() => {
    fetchTemplates().catch(console.error);
  }, [fetchTemplates]);

  // Clear breadcrumbs on unmount
  useEffect(() => {
    return () => {
      clearBreadcrumbTrail();
      selectTemplate(null);
    };
  }, [clearBreadcrumbTrail, selectTemplate]);

  // Listen for breadcrumb reset from header navigation
  // This is a ref to track the previous trigger value so we only respond to changes
  const prevResetTrigger = useRef(breadcrumbResetTrigger);
  useEffect(() => {
    // Only reset when trigger actually changes (not on initial mount)
    if (breadcrumbResetTrigger > prevResetTrigger.current) {
      setSelectedTemplate(null);
      selectTemplate(null);
      setIsEditing(false);
      setIsCreating(false);
      setFormState(initialFormState);
      setCreationStep('basics');
    }
    prevResetTrigger.current = breadcrumbResetTrigger;
  }, [breadcrumbResetTrigger, selectTemplate]);

  // Sync selected template from store (only for existing templates, not optimistic ones)
  useEffect(() => {
    if (currentTemplateId && !currentTemplateId.startsWith('temp_')) {
      const template = templates.find(t => t.template_id === currentTemplateId);
      if (template) {
        setSelectedTemplate(template);
        setEditedInstructions(template.instructions);
      }
    }
  }, [currentTemplateId, templates]);

  const handleMenuClick = (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    setTemplateMenuId(templateMenuId === templateId ? null : templateId);
  };

  // Handle template selection with breadcrumb update
  const handleSelectTemplate = (template: WorkflowTemplate) => {
    selectTemplate(template.template_id);
    setSelectedTemplate(template);
    setEditedInstructions(template.instructions);
    setBreadcrumbTrail([{ label: template.name }]);
  };

  // Handle going back to templates list
  const handleBackToTemplates = () => {
    setSelectedTemplate(null);
    selectTemplate(null);
    setIsEditing(false);
    clearBreadcrumbTrail();
  };

  // Handle opening the creation wizard
  const handleCreateTemplate = () => {
    setFormState(initialFormState);
    setCreationStep('basics');
    setIsCreating(true);
    setBreadcrumbTrail([{ label: 'Create Workflow' }]);
  };

  // Handle closing the creation wizard
  const handleCancelCreate = () => {
    setIsCreating(false);
    setFormState(initialFormState);
    setCreationStep('basics');
    clearBreadcrumbTrail();
  };

  // Navigate wizard steps
  const currentStepIndex = CREATION_STEPS.findIndex(s => s.id === creationStep);
  
  const handleNextStep = () => {
    if (currentStepIndex < CREATION_STEPS.length - 1) {
      setCreationStep(CREATION_STEPS[currentStepIndex + 1].id);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCreationStep(CREATION_STEPS[currentStepIndex - 1].id);
    }
  };

  // Skip to specific step
  const handleGoToStep = (step: CreationStep) => {
    setCreationStep(step);
  };

  // Validation for current step
  const isStepValid = useMemo(() => {
    switch (creationStep) {
      case 'basics':
        return formState.name.trim().length > 0;
      case 'instructions':
        return formState.instructions.trim().length >= 10;
      case 'review':
        return formState.name.trim().length > 0 && formState.instructions.trim().length >= 10;
      default:
        return true; // Optional steps are always valid
    }
  }, [creationStep, formState]);

  // Check if required steps are complete
  const canPublish = useMemo(() => {
    return formState.name.trim().length > 0 && formState.instructions.trim().length >= 10;
  }, [formState]);

  // Handle saving as draft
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
        agents: formState.agents.length > 0 ? formState.agents : undefined,
        expected_outputs: formState.expected_outputs.length > 0 ? formState.expected_outputs : undefined,
        is_public: formState.is_public,
      });
      
      // Close wizard and show the new template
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

  // Handle adding expected output
  const handleAddOutput = () => {
    if (!newOutputName.trim()) return;
    
    setFormState(prev => ({
      ...prev,
      expected_outputs: [
        ...prev.expected_outputs,
        {
          name: newOutputName.trim(),
          artifact_type: newOutputType,
          required: newOutputRequired,
        }
      ]
    }));
    setNewOutputName('');
    setNewOutputType('document');
    setNewOutputRequired(false);
  };

  // Handle removing expected output
  const handleRemoveOutput = (index: number) => {
    setFormState(prev => ({
      ...prev,
      expected_outputs: prev.expected_outputs.filter((_, i) => i !== index)
    }));
  };

  // Handle toggling agent selection
  const handleToggleAgent = (agentId: string) => {
    setFormState(prev => ({
      ...prev,
      agents: prev.agents.includes(agentId)
        ? prev.agents.filter(a => a !== agentId)
        : [...prev.agents, agentId]
    }));
  };

  const handleStartRename = (e: React.MouseEvent, template: WorkflowTemplate) => {
    e.stopPropagation();
    setRenamingTemplateId(template.template_id);
    setRenameValue(template.name);
    setTemplateMenuId(null);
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
    setTemplateMenuId(null);
  };

  // Handle starting a workflow run - navigates to Session
  const handleStartWorkflow = async () => {
    if (!selectedTemplate) return;
    try {
      await startWorkflowAndNavigate(selectedTemplate.template_id, selectedTemplate.name);
    } catch (err) {
      console.error('Failed to start workflow:', err);
    }
  };

  // Handle saving instructions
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
  // CREATION VIEW — Simple 2-field form
  // =============================================================================
  if (isCreating) {
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-3xl mx-auto px-4 md:px-6 py-6">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
              Create Workflow
            </h2>
            <p className="text-xs font-normal tracking-tighter text-muted-foreground">
              Give it a name and describe the work in natural language.
            </p>
          </div>

          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-normal tracking-tighter text-foreground mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formState.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                placeholder="What to call this work session"
                className="w-full px-3 py-2 text-sm font-normal tracking-tighter border-0 border-b focus:outline-none focus:ring-0 transition-colors bg-transparent border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                maxLength={255}
                autoFocus
              />
            </div>

            {/* Instructions */}
            <div>
              <label className="block text-sm font-normal tracking-tighter text-foreground mb-2">
                Instructions <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formState.instructions}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setFormState(prev => ({ ...prev, instructions: e.target.value }));
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.max(300, e.target.scrollHeight) + 'px';
                }}
                placeholder={`Describe the work in natural language. For example:

"Analyze the provided contract for:
1. Identify key risk clauses
2. Compare against our standard playbook
3. Highlight unusual terms or obligations
4. Provide recommendations for negotiation
5. Generate a risk assessment report"`}
                style={{ minHeight: '300px' }}
                className="w-full px-4 py-4 text-sm font-normal tracking-tighter leading-relaxed border-0 focus:outline-none focus:ring-0 transition-colors resize-y bg-muted placeholder:text-muted-foreground text-foreground"
              />
              <div className="flex justify-end mt-2">
                <span className={cn(
                  "text-xs font-normal tracking-tighter",
                  formState.instructions.length < 10 ? "text-red-500" : "text-muted-foreground"
                )}>
                  {formState.instructions.length} characters (min 10)
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <button
              onClick={handleCancelCreate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Cancel
            </button>

            <button
              onClick={handleSaveDraft}
              disabled={!canPublish || isSaving}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {isSaving ? 'Saving...' : 'Create Workflow'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =============================================================================
  // TEMPLATE DETAIL VIEW
  // =============================================================================
  // Template Detail View - Natural language instructions
  if (selectedTemplate) {
    const industry = industryConfig[selectedTemplate.industry];
    
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-3xl mx-auto px-4 md:px-6 py-6">
          {/* Back Button */}
          <button
            onClick={handleBackToTemplates}
            className="flex items-center gap-1.5 text-sm font-normal tracking-tighter mb-6 transition-colors text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Workflows
          </button>

          {/* Template Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{industry.icon}</span>
                <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                  {industry.label}
                </span>
                <span className={cn(
                  "px-1.5 py-0.5 text-[10px] font-normal tracking-tighter",
                  selectedTemplate.status === 'active' 
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : selectedTemplate.status === 'draft'
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                )}>
                  {selectedTemplate.status}
                </span>
              </div>
              <h1 className="text-xl font-normal tracking-tighter text-foreground mb-1">
                {selectedTemplate.name}
              </h1>
              <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                {selectedTemplate.description || 'No description'}
              </p>
            </div>
            <button 
              onClick={handleStartWorkflow}
              disabled={isRunning || selectedTemplate.status === 'archived'}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90 disabled:opacity-50"
            >
              {isRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              {isRunning ? 'Starting...' : 'Start Workflow'}
            </button>
          </div>

          {/* Instructions Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-normal tracking-tighter text-foreground">
                Instructions
              </h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1 text-xs font-normal tracking-tighter text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveInstructions}
                    className="flex items-center gap-1 text-xs font-normal tracking-tighter text-foreground hover:opacity-80 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedInstructions(selectedTemplate.instructions);
                    }}
                    className="flex items-center gap-1 text-xs font-normal tracking-tighter text-muted-foreground hover:text-foreground transition-colors"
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
                  className="w-full min-h-[200px] text-sm font-normal tracking-tighter leading-relaxed bg-transparent border-none outline-none resize-none text-foreground placeholder-muted-foreground"
                  autoFocus
                />
              ) : (
                <p className="text-sm font-normal tracking-tighter leading-relaxed text-foreground whitespace-pre-wrap">
                  {selectedTemplate.instructions || 'No instructions defined yet.'}
                </p>
              )}
            </div>
          </div>

          {/* Reference Materials */}
          {selectedTemplate.reference_materials && selectedTemplate.reference_materials.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-normal tracking-tighter text-foreground mb-3 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-muted-foreground" />
                Reference Materials
              </h2>
              <div className="flex flex-wrap gap-2">
                {selectedTemplate.reference_materials.map((material, i) => (
                  <span 
                    key={i}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-normal tracking-tighter bg-muted text-muted-foreground"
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
              <h2 className="text-sm font-normal tracking-tighter text-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                AI Agents
              </h2>
              <div className="flex flex-wrap gap-2">
                {selectedTemplate.agents.map((agent) => (
                  <span 
                    key={agent}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-normal tracking-tighter bg-muted text-muted-foreground"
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
              <h2 className="text-sm font-normal tracking-tighter text-foreground mb-3 flex items-center gap-2">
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
                      <span className="text-xs font-normal tracking-tighter text-foreground">
                        {output.name}
                      </span>
                      {output.description && (
                        <p className="text-[10px] font-normal tracking-tighter text-muted-foreground mt-0.5">
                          {output.description}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-normal tracking-tighter text-muted-foreground">
                      {output.artifact_type}
                      {output.required && ' • required'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="pt-6 border-t border-border">
            <div className="flex items-center justify-between text-xs font-normal tracking-tighter text-muted-foreground">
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

  // Workflow List View
  return (
    <div className="h-full overflow-y-auto overscroll-none transition-all duration-300 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter mb-6 text-muted-foreground">
          Conversational AI workflows with human-in-the-loop checkpoints
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Search Bar and Create Button */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative w-full md:w-[calc(33.333%-2px)]">
              <input
                type="text"
                placeholder="Find workflow..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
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
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90"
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
                    <motion.div
                      key={template.template_id}
                      onClick={() => renamingTemplateId !== template.template_id && handleSelectTemplate(template)}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className="relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group bg-card border-border hover:border-border/80"
                    >
                      {/* Top row - industry, status, and menu */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{industry.icon}</span>
                          <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                            {industry.label}
                          </span>
                          <span className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            template.status === 'active' ? 'bg-green-500' : 
                            template.status === 'draft' ? 'bg-yellow-500' : 'bg-gray-400'
                          )}/>
                        </div>
                        {/* Menu */}
                        <div className="relative" ref={templateMenuId === template.template_id ? menuRef : null}>
                          <button
                            onClick={(e: React.MouseEvent) => handleMenuClick(e, template.template_id)}
                            className={cn(
                              "p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent",
                              templateMenuId === template.template_id && 'opacity-100'
                            )}
                          >
                            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                          </button>
                          {/* Dropdown Menu */}
                          {templateMenuId === template.template_id && (
                            <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-card border-border">
                              <button
                                onClick={(e: React.MouseEvent) => handleStartRename(e, template)}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                              >
                                <Pencil className="w-3 h-3" />
                                Rename
                              </button>
                              <button
                                onClick={(e: React.MouseEvent) => handleDelete(e, template.template_id)}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Description / Instructions preview */}
                      <div className="flex-1 px-1">
                        <p className="text-xs font-normal tracking-tighter line-clamp-3 mb-2 text-muted-foreground">
                          {template.description || template.instructions?.slice(0, 150) || 'No description'}
                        </p>
                        
                        {/* Quick info badges */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.agents && template.agents.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-tighter bg-muted/50 text-muted-foreground">
                              <Users className="w-2.5 h-2.5" />
                              {template.agents.length} agent{template.agents.length > 1 ? 's' : ''}
                            </span>
                          )}
                          {template.reference_materials && template.reference_materials.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-tighter bg-muted/50 text-muted-foreground">
                              <FolderOpen className="w-2.5 h-2.5" />
                              {template.reference_materials.length}
                            </span>
                          )}
                          {template.expected_outputs && template.expected_outputs.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-tighter bg-muted/50 text-muted-foreground">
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
                            className="text-sm font-normal tracking-tighter mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 bg-muted text-foreground focus:ring-border"
                          />
                        ) : (
                          <h3 className="text-sm font-normal tracking-tighter mb-1 text-left truncate text-foreground">
                            {template.name}
                          </h3>
                        )}
                      </div>

                      <div className="mt-auto pt-3 border-t border-border">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                            {new Date(template.created_at).toLocaleDateString()}
                          </p>
                          {template.run_count !== undefined && template.run_count > 0 && (
                            <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                              {template.run_count} runs
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : !isLoading ? (
              <div className="text-center py-20 border bg-card border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <Workflow className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-normal tracking-tighter mb-2 text-foreground">
                  No Workflows Yet
                </h3>
                <p className="text-sm font-normal tracking-tighter max-w-md mx-auto mb-6 text-muted-foreground">
                  Create AI-powered workflows with natural language instructions.
                </p>
                <button
                  onClick={handleCreateTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90"
                >
                  <Plus className="w-3 h-3" />
                  Create Workflow
                </button>
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
