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
  Link2,
  Bot,
  Save,
  Send,
  ChevronDown,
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
  // CREATION WIZARD VIEW
  // =============================================================================
  if (isCreating) {
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-3xl mx-auto px-4 md:px-6 py-6">
          {/* Step Tabs - matching Records/Admin style */}
          <div className="mb-8">
            <div className="flex border-b border-border">
              {CREATION_STEPS.map((step, index) => {
                const isActive = step.id === creationStep;
                const isPast = index < currentStepIndex;
                const isClickable = isPast || (index === currentStepIndex + 1 && isStepValid);
                
                return (
                  <button
                    key={step.id}
                    onClick={() => (isClickable || isActive) && handleGoToStep(step.id)}
                    disabled={!isClickable && !isActive && !isPast}
                    className={cn(
                      "flex-1 px-2 py-2 text-sm font-normal tracking-tighter border-b-2 -mb-px transition-colors whitespace-nowrap",
                      isActive
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                      !step.required && "opacity-70"
                    )}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={creationStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="min-h-[400px]"
            >
              {/* STEP: Basics */}
              {creationStep === 'basics' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Basic Information
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Give your workflow a name and description.
                    </p>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-normal tracking-tighter text-foreground mb-2">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Contract Risk Review"
                      className="w-full px-3 py-2 text-sm font-normal tracking-tighter border-0 border-b focus:outline-none focus:ring-0 transition-colors bg-transparent border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                      maxLength={255}
                      autoFocus
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-normal tracking-tighter text-foreground mb-2">
                      Description
                    </label>
                    <textarea
                      value={formState.description}
                      onChange={(e) => {
                        setFormState(prev => ({ ...prev, description: e.target.value }));
                        // Auto-resize
                        e.target.style.height = 'auto';
                        e.target.style.height = e.target.scrollHeight + 'px';
                      }}
                      placeholder="Describe what this workflow does..."
                      rows={4}
                      className="w-full px-4 py-3 text-sm font-normal tracking-tighter border-0 focus:outline-none focus:ring-0 transition-colors resize-y min-h-[100px] bg-muted placeholder:text-muted-foreground text-foreground"
                    />
                  </div>


                </div>
              )}

              {/* STEP: Instructions */}
              {creationStep === 'instructions' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Instructions
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Describe what you want the AI to accomplish in natural language. This is the core of your workflow.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-normal tracking-tighter text-foreground mb-2">
                      What should the AI do? <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={formState.instructions}
                      onChange={(e) => {
                        setFormState(prev => ({ ...prev, instructions: e.target.value }));
                        // Auto-resize
                        e.target.style.height = 'auto';
                        e.target.style.height = Math.max(300, e.target.scrollHeight) + 'px';
                      }}
                      placeholder={`Describe the work step by step. For example:

"Analyze the provided contract for:
1. Identify key risk clauses
2. Compare against our standard playbook
3. Highlight unusual terms or obligations
4. Provide recommendations for negotiation
5. Generate a risk assessment report"`}
                      style={{ minHeight: '300px' }}
                      className="w-full px-4 py-4 text-sm font-normal tracking-tighter leading-relaxed border-0 focus:outline-none focus:ring-0 transition-colors resize-y bg-muted placeholder:text-muted-foreground text-foreground"
                      autoFocus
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
              )}

              {/* STEP: References */}
              {creationStep === 'references' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Reference Materials
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Attach documents, folders, or URLs that the AI should reference when executing this workflow.
                    </p>
                  </div>

                  <div className="p-8 border border-dashed border-border bg-muted/30 text-center">
                    <FolderOpen className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-2">
                      Vault integration coming soon
                    </p>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      You'll be able to select documents and folders from your Vault.
                    </p>
                  </div>

                  {formState.reference_materials.length > 0 && (
                    <div className="space-y-2">
                      {formState.reference_materials.map((ref, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-muted">
                          <span className="text-xs font-normal tracking-tighter text-foreground">{ref.name}</span>
                          <button 
                            onClick={() => setFormState(prev => ({
                              ...prev,
                              reference_materials: prev.reference_materials.filter((_, idx) => idx !== i)
                            }))}
                            className="p-1 hover:bg-accent rounded"
                          >
                            <X className="w-3 h-3 text-muted-foreground" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP: Data Sources */}
              {creationStep === 'datasources' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Data Sources
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Connect integrations or databases that the AI can query during execution.
                    </p>
                  </div>

                  <div className="p-8 border border-dashed border-border bg-muted/30 text-center">
                    <Database className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-2">
                      Integration connections coming soon
                    </p>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Connect to Salesforce, HubSpot, and other data sources.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP: Agents */}
              {creationStep === 'agents' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      AI Agents
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Select specialized AI agents to handle this workflow. If none selected, the general assistant will be used.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {AVAILABLE_AGENTS.map((agent) => {
                      const isSelected = formState.agents.includes(agent.id);
                      const agentIndustry = industryConfig[agent.industry as WorkflowIndustry];
                      
                      return (
                        <button
                          key={agent.id}
                          onClick={() => handleToggleAgent(agent.id)}
                          className={cn(
                            "flex items-center gap-3 p-3 text-left border transition-all",
                            isSelected
                              ? "bg-foreground text-background border-foreground"
                              : "bg-card border-border hover:border-foreground/50"
                          )}
                        >
                          <Bot className={cn("w-5 h-5", isSelected ? "text-background" : "text-muted-foreground")} />
                          <div className="flex-1 min-w-0">
                            <p className={cn(
                              "text-xs font-normal tracking-tighter truncate",
                              isSelected ? "text-background" : "text-foreground"
                            )}>
                              {agent.name}
                            </p>
                            <p className={cn(
                              "text-[10px] font-normal tracking-tighter",
                              isSelected ? "text-background/70" : "text-muted-foreground"
                            )}>
                              {agentIndustry?.icon} {agentIndustry?.label}
                            </p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-background" />}
                        </button>
                      );
                    })}
                  </div>

                  {formState.agents.length > 0 && (
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      {formState.agents.length} agent{formState.agents.length > 1 ? 's' : ''} selected
                    </p>
                  )}
                </div>
              )}

              {/* STEP: Outputs */}
              {creationStep === 'outputs' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Expected Outputs
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Define what artifacts the AI should produce when this workflow completes.
                    </p>
                  </div>

                  {/* Add Output Form */}
                  <div className="p-4 border border-border bg-muted/30">
                    <div className="flex items-end gap-3">
                      <div className="flex-1">
                        <label className="block text-xs font-normal tracking-tighter text-muted-foreground mb-1">
                          Output Name
                        </label>
                        <input
                          type="text"
                          value={newOutputName}
                          onChange={(e) => setNewOutputName(e.target.value)}
                          placeholder="e.g., Risk Assessment Report"
                          className="w-full px-2 py-1.5 text-sm font-normal tracking-tighter border focus:outline-none focus:ring-0 transition-colors bg-background border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                        />
                      </div>
                      <div className="w-32">
                        <label className="block text-xs font-normal tracking-tighter text-muted-foreground mb-1">
                          Type
                        </label>
                        <select
                          value={newOutputType}
                          onChange={(e) => setNewOutputType(e.target.value as ArtifactType)}
                          className="w-full px-2 py-1.5 text-sm font-normal tracking-tighter border focus:outline-none focus:ring-0 transition-colors bg-background border-border focus:border-foreground text-foreground"
                        >
                          {ARTIFACT_TYPES.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                          ))}
                        </select>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newOutputRequired}
                          onChange={(e) => setNewOutputRequired(e.target.checked)}
                          className="w-3.5 h-3.5"
                        />
                        <span className="text-xs font-normal tracking-tighter text-muted-foreground">Required</span>
                      </label>
                      <button
                        onClick={handleAddOutput}
                        disabled={!newOutputName.trim()}
                        className="px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Output List */}
                  {formState.expected_outputs.length > 0 ? (
                    <div className="space-y-2">
                      {formState.expected_outputs.map((output, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted">
                          <div>
                            <p className="text-sm font-normal tracking-tighter text-foreground">
                              {output.name}
                            </p>
                            <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                              {output.artifact_type} {output.required && '• required'}
                            </p>
                          </div>
                          <button
                            onClick={() => handleRemoveOutput(index)}
                            className="p-1.5 hover:bg-accent rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground text-center py-4">
                      No outputs defined yet. The AI will determine outputs based on instructions.
                    </p>
                  )}
                </div>
              )}

              {/* STEP: Review */}
              {creationStep === 'review' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-sm font-normal tracking-tighter text-foreground mb-1">
                      Review & Save
                    </h2>
                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                      Review your workflow configuration before saving.
                    </p>
                  </div>

                  {/* Summary Card */}
                  <div className="p-4 border border-border bg-card space-y-4">
                    <div>
                      <h3 className="text-sm font-normal tracking-tighter text-foreground">
                        {formState.name || 'Untitled Workflow'}
                      </h3>
                    </div>

                    {formState.description && (
                      <div>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground mb-1">Description</p>
                        <p className="text-sm font-normal tracking-tighter text-foreground">
                          {formState.description}
                        </p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-normal tracking-tighter text-muted-foreground mb-1">Instructions</p>
                      <p className="text-sm font-normal tracking-tighter text-foreground whitespace-pre-wrap line-clamp-4">
                        {formState.instructions || 'No instructions provided'}
                      </p>
                    </div>

                    {formState.agents.length > 0 && (
                      <div>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground mb-1">Agents</p>
                        <div className="flex flex-wrap gap-1">
                          {formState.agents.map(agentId => {
                            const agent = AVAILABLE_AGENTS.find(a => a.id === agentId);
                            return agent ? (
                              <span key={agentId} className="px-2 py-0.5 text-xs font-normal tracking-tighter bg-muted text-foreground">
                                {agent.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    )}

                    {formState.expected_outputs.length > 0 && (
                      <div>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground mb-1">Expected Outputs</p>
                        <div className="flex flex-wrap gap-1">
                          {formState.expected_outputs.map((output, i) => (
                            <span key={i} className="px-2 py-0.5 text-xs font-normal tracking-tighter bg-muted text-foreground">
                              {output.name} ({output.artifact_type})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Validation Messages */}
                  {!canPublish && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                      <p className="text-xs font-normal tracking-tighter text-red-600 dark:text-red-400">
                        Please complete all required fields:
                        {!formState.name.trim() && ' Name'}
                        {!formState.instructions.trim() && ' Instructions'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Footer */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <button
              onClick={currentStepIndex === 0 ? handleCancelCreate : handlePrevStep}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {currentStepIndex === 0 ? 'Cancel' : 'Back'}
            </button>

            <div className="flex items-center gap-2">
              {creationStep === 'review' ? (
                <>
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
                    {isSaving ? 'Saving...' : 'Save as Draft'}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNextStep}
                  disabled={!isStepValid}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
                >
                  Next
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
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
                  onChange={(e) => setEditedInstructions(e.target.value)}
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
                onChange={(e) => setSearchQuery(e.target.value)}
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
                            onClick={(e) => handleMenuClick(e, template.template_id)}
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
                                onClick={(e) => handleStartRename(e, template)}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                              >
                                <Pencil className="w-3 h-3" />
                                Rename
                              </button>
                              <button
                                onClick={(e) => handleDelete(e, template.template_id)}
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
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => handleRenameKeyDown(e, template.template_id)}
                            onBlur={() => handleRename(template.template_id)}
                            onClick={(e) => e.stopPropagation()}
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
