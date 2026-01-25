import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useUIStore, useWorkflowsStore } from '@/stores';
import type { Workflow, WorkflowStep } from '@/stores/workflows/types';
import { motion } from 'framer-motion';
import { 
  Waypoints,
  MoreHorizontal, 
  Trash2, 
  Pencil,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AIChatSidePeek } from './AIChatSidePeek';

// Extended step interface for UI display (adds UI-specific fields)
interface WorkflowStepUI extends WorkflowStep {
  title?: string;
  description?: string;
  status?: 'pending' | 'running' | 'completed';
  agent?: string;
  integration?: string;
  integrationLogo?: string;
  execution?: {
    duration: string;
    startedAt?: string;
    completedAt?: string;
  };
}

// Extended workflow interface for UI display
interface WorkflowUI extends Omit<Workflow, 'steps'> {
  steps: WorkflowStepUI[];
  stepCount?: number;
}

/**
 * Workflows Component
 * 
 * A page for managing and executing automated workflows.
 * Follows the same pattern as Vault with card grid and detail view.
 */
export function Workflows() {
  // UI Store
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const triggerBreadcrumbReset = useUIStore((state) => state.triggerBreadcrumbReset);
  const breadcrumbResetTrigger = useUIStore((state) => state.navigation.breadcrumbResetTrigger);
  const clearBreadcrumbTrail = useCallback(() => triggerBreadcrumbReset(), [triggerBreadcrumbReset]);
  
  // Workflows Store
  const workflowsMap = useWorkflowsStore((state) => state.workflows);
  const workflows = useMemo(() => Array.from(workflowsMap.values()), [workflowsMap]);
  const currentWorkflowId = useWorkflowsStore((state) => state.currentWorkflowId);
  const isRunning = useWorkflowsStore((state) => state.isRunning);
  const fetchWorkflows = useWorkflowsStore((state) => state.fetchWorkflows);
  const createWorkflow = useWorkflowsStore((state) => state.createWorkflow);
  const updateWorkflow = useWorkflowsStore((state) => state.updateWorkflow);
  const deleteWorkflow = useWorkflowsStore((state) => state.deleteWorkflow);
  const runWorkflow = useWorkflowsStore((state) => state.runWorkflow);
  const selectWorkflow = useWorkflowsStore((state) => state.selectWorkflow);

  // Local UI State
  const [selectedWorkflowUI, setSelectedWorkflowUI] = useState<WorkflowUI | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [workflowMenuId, setWorkflowMenuId] = useState<string | null>(null);
  const [renamingWorkflowId, setRenamingWorkflowId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [sidePeekWidth, setSidePeekWidth] = useState(400);
  const menuRef = useRef<HTMLDivElement>(null);
  
  // Pan and zoom state for workflow canvas
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Reset pan/zoom when workflow changes
  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, [selectedWorkflowUI?.workflow_id]);

  // Handle mouse down for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left click
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  // Handle mouse move for panning
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y
    });
  };

  // Handle mouse up to stop panning
  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Handle wheel for zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.min(Math.max(0.5, prev + delta), 1.5));
  };

  // Filter workflows (with defensive check for undefined)
  const filteredWorkflows = (workflows || []).filter(workflow => 
    searchQuery === '' || workflow.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setWorkflowMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch workflows on mount
  useEffect(() => {
    fetchWorkflows().catch(console.error);
  }, [fetchWorkflows]);

  // Clear breadcrumbs on unmount
  useEffect(() => {
    return () => {
      clearBreadcrumbTrail();
      selectWorkflow(null);
    };
  }, [clearBreadcrumbTrail, selectWorkflow]);

  // Listen for breadcrumb reset from header navigation
  useEffect(() => {
    if (breadcrumbResetTrigger > 0) {
      setSelectedWorkflowUI(null);
      selectWorkflow(null);
    }
  }, [breadcrumbResetTrigger, selectWorkflow]);

  // Sync selected workflow from store
  useEffect(() => {
    if (currentWorkflowId) {
      const workflow = workflows.find(w => w.workflow_id === currentWorkflowId);
      if (workflow) {
        setSelectedWorkflowUI(workflow as WorkflowUI);
      }
    }
  }, [currentWorkflowId, workflows]);

  const handleMenuClick = (e: React.MouseEvent, workflowId: string) => {
    e.stopPropagation();
    setWorkflowMenuId(workflowMenuId === workflowId ? null : workflowId);
  };

  // Handle workflow selection with breadcrumb update
  const handleSelectWorkflow = (workflow: Workflow) => {
    selectWorkflow(workflow.workflow_id);
    setSelectedWorkflowUI(workflow as WorkflowUI);
    setBreadcrumbTrail([{ label: workflow.name }]);
  };

  // Handle going back to workflows list
  const handleBackToWorkflows = () => {
    setSelectedWorkflowUI(null);
    selectWorkflow(null);
    setShowAIChatSidePeek(false);
    clearBreadcrumbTrail();
  };

  // Handle creating a new workflow
  const handleCreateWorkflow = async () => {
    try {
      const newWorkflow = await createWorkflow({
        name: 'Untitled Workflow',
        description: 'Describe what this workflow does...',
        steps: []
      });
      setSelectedWorkflowUI(newWorkflow as WorkflowUI);
      setBreadcrumbTrail([{ label: newWorkflow.name }]);
      setShowAIChatSidePeek(true);
    } catch (err) {
      console.error('Failed to create workflow:', err);
    }
  };

  const handleStartRename = (e: React.MouseEvent, workflow: Workflow) => {
    e.stopPropagation();
    setRenamingWorkflowId(workflow.workflow_id);
    setRenameValue(workflow.name);
    setWorkflowMenuId(null);
  };

  const handleRename = async (workflowId: string) => {
    if (renameValue.trim()) {
      try {
        await updateWorkflow(workflowId, { name: renameValue.trim() });
      } catch (err) {
        console.error('Failed to rename workflow:', err);
      }
    }
    setRenamingWorkflowId(null);
    setRenameValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, workflowId: string) => {
    if (e.key === 'Enter') {
      handleRename(workflowId);
    } else if (e.key === 'Escape') {
      setRenamingWorkflowId(null);
      setRenameValue('');
    }
  };

  const handleDelete = async (e: React.MouseEvent, workflowId: string) => {
    e.stopPropagation();
    try {
      await deleteWorkflow(workflowId);
    } catch (err) {
      console.error('Failed to delete workflow:', err);
    }
    setWorkflowMenuId(null);
  };

  // Handle running a workflow
  const handleRunWorkflow = async () => {
    if (!selectedWorkflowUI) return;
    try {
      await runWorkflow(selectedWorkflowUI.workflow_id);
    } catch (err) {
      console.error('Failed to run workflow:', err);
    }
  };

  const getStatusIcon = (status: WorkflowStepUI['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'running':
        return <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  // Workflow Detail View
  if (selectedWorkflowUI) {
    return (
      <div className="h-full overflow-hidden flex bg-background">
        {/* Main content area - shrinks when side peek is open */}
        <div 
          className={cn(
            "h-full overflow-hidden flex flex-col transition-all duration-300 ease-out",
            showAIChatSidePeek ? "flex-1" : "w-full"
          )}
          style={{ marginRight: showAIChatSidePeek ? `${sidePeekWidth}px` : '0' }}
        >
          <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6 flex-shrink-0">
            {/* Back Button */}
            <button
              onClick={handleBackToWorkflows}
              className="flex items-center gap-1.5 text-sm font-normal tracking-tighter mb-6 transition-colors text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Workflows
            </button>

            {/* Workflow Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                  {selectedWorkflowUI.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowAIChatSidePeek(!showAIChatSidePeek)}
                  className="flex items-center px-3 py-2 text-xs font-normal tracking-tighter transition-colors border border-border bg-card text-foreground hover:bg-accent"
                >
                  Ask Cy
                </button>
                <button 
                  onClick={handleRunWorkflow}
                  disabled={isRunning}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90 disabled:opacity-50"
                >
                  {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                  {isRunning ? 'Running...' : 'Run Workflow'}
                </button>
              </div>
            </div>
          </div>

        {/* Workflow Steps - Pannable and Zoomable Canvas */}
        <div 
          ref={canvasRef}
          className="flex-1 overflow-hidden w-full relative cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          {/* Zoom controls - minimal */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4">
            <button 
              onClick={() => setZoom(prev => Math.max(0.5, prev - 0.1))}
              className="w-7 h-7 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-lg"
            >
              −
            </button>
            <span className="text-[11px] font-normal tracking-tighter text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <button 
              onClick={() => setZoom(prev => Math.min(1.5, prev + 0.1))}
              className="w-7 h-7 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-lg"
            >
              +
            </button>
          </div>

          {/* Transformable content */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isPanning ? 'none' : 'transform 0.1s ease-out'
            }}
          >
            <div className="flex items-center justify-center px-6 min-w-min">
              {selectedWorkflowUI.steps.map((step, index) => (
                <div key={step.step_id} className="flex items-center">
                  {/* Step Card - Square */}
                  <div className={cn(
                    "w-[304px] h-[304px] p-6 border transition-all flex flex-col flex-shrink-0 relative bg-card",
                  step.status === 'running' ? 'border-border' : 'border-border/50'
                )}>
                  {/* Step Label Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] uppercase font-normal tracking-tighter text-muted-foreground">
                      {index === 0 ? 'Input' : index === selectedWorkflowUI.steps.length - 1 ? 'Output' : 'Process'}
                    </span>
                    {getStatusIcon(step.status)}
                  </div>
                  
                  {/* Title */}
                  <span className={cn(
                    "text-sm font-normal tracking-tighter mb-2",
                    step.status === 'pending' ? 'text-muted-foreground' : 'text-foreground'
                  )}>
                    {step.title || step.name}
                  </span>
                  
                  {/* Description */}
                  <p className="text-xs font-normal tracking-tighter line-clamp-4 flex-1 text-muted-foreground">
                    {step.description || 'No description'}
                  </p>
                  
                  {/* Integration/Agent badge & Execution Stats */}
                  <div className="mt-auto pt-4 border-t border-dashed border-border space-y-2">
                    {/* Execution Stats (if available) */}
                    {step.execution && (
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-normal tracking-tighter text-muted-foreground">
                          {step.execution.duration}
                        </span>
                        <span className="text-[10px] font-normal tracking-tighter text-muted-foreground/70">
                          {step.execution.completedAt || step.execution.startedAt}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center">
                      {step.integration ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tighter text-muted-foreground">
                          {step.integrationLogo && (
                            <img src={step.integrationLogo} alt={step.integration} className="w-3.5 h-3.5" />
                          )}
                          {step.integration}
                        </span>
                      ) : step.agent && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tighter text-muted-foreground">
                          {step.agent}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Horizontal Arrow Connector */}
                {index < selectedWorkflowUI.steps.length - 1 && (
                  <div className="flex items-center justify-center flex-shrink-0 mx-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted border border-neutral-200 dark:border-neutral-700 shadow-sm">
                      <svg 
                        width="8" 
                        height="8" 
                        viewBox="0 0 6 10" 
                        fill="none" 
                        className="text-neutral-500 dark:text-neutral-400 ml-0.5"
                      >
                        <path 
                          d="M1 1L5 5L1 9" 
                          stroke="currentColor" 
                          strokeWidth="1.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            ))}
            </div>
          </div>
        </div>
        </div>

        {/* AI Chat Side Peek */}
        <AIChatSidePeek 
          isOpen={showAIChatSidePeek} 
          onClose={() => setShowAIChatSidePeek(false)}
          onWidthChange={setSidePeekWidth}
        />
      </div>
    );
  }

  // Workflow List View
  return (
    <div className="h-full overflow-y-auto overscroll-none transition-all duration-300 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter mb-6 text-muted-foreground">
          Automated pipelines for orchestrating AI agents across multi-step business processes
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
              onClick={handleCreateWorkflow}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Workflow
            </button>
          </div>

          {/* Workflows Grid */}
          <div className="max-w-7xl">
            {filteredWorkflows.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-1">
                {filteredWorkflows.map((workflow) => {
                  // Derive metadata for comprehensive view - cast steps as UI extension
                  const stepsUI = workflow.steps as WorkflowStepUI[];
                  const uniqueIntegrations = Array.from(new Set(
                    stepsUI
                      .filter(s => s.integration && s.integrationLogo)
                      .map(s => JSON.stringify({ name: s.integration, logo: s.integrationLogo }))
                  )).map(s => JSON.parse(s));

                  return (
                    <motion.div
                      key={workflow.workflow_id}
                      onClick={() => renamingWorkflowId !== workflow.workflow_id && handleSelectWorkflow(workflow)}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className="relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group bg-card border-border hover:border-border/80"
                    >
                      {/* Top row - step count, status, and menu */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                            {workflow.steps?.length || 0} steps
                          </span>
                          <span className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            workflow.status === 'active' ? 'bg-green-500' : 
                            workflow.status === 'published' ? 'bg-teal-500' : 
                            workflow.status === 'paused' ? 'bg-gray-400' : 'bg-yellow-500'
                          )}/>
                        </div>
                        {/* Menu */}
                        <div className="relative" ref={workflowMenuId === workflow.workflow_id ? menuRef : null}>
                          <button
                            onClick={(e) => handleMenuClick(e, workflow.workflow_id)}
                            className={cn(
                              "p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent",
                              workflowMenuId === workflow.workflow_id && 'opacity-100'
                            )}
                          >
                            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                          </button>
                          {/* Dropdown Menu */}
                          {workflowMenuId === workflow.workflow_id && (
                            <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-card border-border">
                              <button
                                onClick={(e) => handleStartRename(e, workflow)}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                              >
                                <Pencil className="w-3 h-3" />
                                Rename
                              </button>
                              <button
                                onClick={(e) => handleDelete(e, workflow.workflow_id)}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-tighter flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <div className="flex-1 px-1">
                        <p className="text-xs font-normal tracking-tighter line-clamp-3 mb-3 text-muted-foreground">
                          {workflow.description}
                        </p>
                        
                        {/* Comprehensive Integrations View */}
                        {uniqueIntegrations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {uniqueIntegrations.map((integration: any, i) => (
                              <div 
                                key={i}
                                className="flex items-center justify-center w-6 h-6 rounded-md bg-muted border border-border"
                                title={integration.name}
                              >
                                <img src={integration.logo} alt={integration.name} className="w-3.5 h-3.5" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Workflow name */}
                      <div className="mt-2">
                        {renamingWorkflowId === workflow.workflow_id ? (
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => handleRenameKeyDown(e, workflow.workflow_id)}
                            onBlur={() => handleRename(workflow.workflow_id)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            className="text-sm font-normal tracking-tighter mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 bg-muted text-foreground focus:ring-border"
                          />
                        ) : (
                          <h3 className="text-sm font-normal tracking-tighter mb-1 text-left truncate text-foreground">
                            {workflow.name}
                          </h3>
                        )}
                      </div>

                      <div className="mt-auto pt-3 border-t border-border">
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                          Created {new Date(workflow.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 border bg-card border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <Waypoints className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-normal tracking-tighter mb-2 text-foreground">
                  No Workflows Yet
                </h3>
                <p className="text-sm font-normal tracking-tighter max-w-md mx-auto mb-6 text-muted-foreground">
                  Create automated workflows to streamline your processes.
                </p>
                <button
                  onClick={handleCreateWorkflow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:opacity-90"
                >
                  <Plus className="w-3 h-3" />
                  Create Workflow
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
