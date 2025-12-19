import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Settings, 
  Bot,
  Users,
  FileText,
  Target,
  BarChart3,
  Zap,
  CircleDot,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Workflow stage status
export type StageStatus = 'not-started' | 'in-progress' | 'blocked' | 'completed' | 'review' | 'skipped';

// AI Employee assignment
export interface AIEmployeeAssignment {
  id: string;
  name: string;
  status: 'idle' | 'working' | 'completed' | 'error';
  progress: number;
  currentTask?: string;
}

// Workflow stage definition
export interface WorkflowStage {
  id: string;
  name: string;
  description: string;
  status: StageStatus;
  progress: number; // 0-100
  estimatedDuration: number; // in hours
  actualDuration?: number;
  aiEmployees: AIEmployeeAssignment[];
  dependencies: string[]; // IDs of stages that must complete first
  deliverables: string[];
  automationLevel: 'manual' | 'semi-auto' | 'fully-auto';
  category: 'planning' | 'execution' | 'review' | 'analysis' | 'communication';
  startDate?: Date;
  endDate?: Date;
  dueDate?: Date;
  notes?: string;
}

// Workflow configuration
export interface WorkflowConfig {
  id: string;
  name: string;
  description: string;
  stages: WorkflowStage[];
  isActive: boolean;
  currentStageId?: string;
  overallProgress: number;
}

interface WorkflowVisualizationProps {
  workflow: WorkflowConfig;
  onStageUpdate: (stageId: string, updates: Partial<WorkflowStage>) => void;
  onWorkflowUpdate: (updates: Partial<WorkflowConfig>) => void;
  className?: string;
}

const STATUS_COLORS = {
  'not-started': 'bg-gray-300',
  'in-progress': 'bg-blue-500 animate-pulse',
  'blocked': 'bg-red-500',
  'completed': 'bg-green-500',
  'review': 'bg-yellow-500',
  'skipped': 'bg-gray-400'
};

const STATUS_ICONS = {
  'not-started': CircleDot,
  'in-progress': Play,
  'blocked': AlertCircle,
  'completed': CheckCircle,
  'review': Clock,
  'skipped': MoreHorizontal
};

const AUTOMATION_ICONS = {
  'manual': Users,
  'semi-auto': Bot,
  'fully-auto': Zap
};

export const WorkflowVisualization: React.FC<WorkflowVisualizationProps> = ({
  workflow,
  onStageUpdate,
  onWorkflowUpdate,
  className
}) => {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'kanban' | 'compact'>('timeline');

  // Auto-advance workflow logic
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate AI Employee progress updates
      workflow.stages.forEach(stage => {
        if (stage.status === 'in-progress') {
          stage.aiEmployees.forEach(employee => {
            if (employee.status === 'working' && employee.progress < 100) {
              const newProgress = Math.min(100, employee.progress + Math.random() * 5);
              if (newProgress >= 100) {
                // Employee completed their task
                onStageUpdate(stage.id, {
                  ...stage,
                  aiEmployees: stage.aiEmployees.map(emp =>
                    emp.id === employee.id 
                      ? { ...emp, status: 'completed', progress: 100 }
                      : emp
                  )
                });
              } else {
                onStageUpdate(stage.id, {
                  ...stage,
                  aiEmployees: stage.aiEmployees.map(emp =>
                    emp.id === employee.id 
                      ? { ...emp, progress: newProgress }
                      : emp
                  )
                });
              }
            }
          });
          
          // Update stage progress based on AI Employee progress
          const avgProgress = stage.aiEmployees.reduce((sum, emp) => sum + emp.progress, 0) / stage.aiEmployees.length;
          if (avgProgress !== stage.progress) {
            onStageUpdate(stage.id, { ...stage, progress: avgProgress });
          }
          
          // Auto-complete stage when all employees are done
          if (stage.aiEmployees.every(emp => emp.status === 'completed') && stage.status === 'in-progress') {
            onStageUpdate(stage.id, { ...stage, status: 'completed', progress: 100 });
          }
        }
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [workflow.stages, onStageUpdate]);

  // Calculate overall workflow progress
  const overallProgress = workflow.stages.reduce((sum, stage) => sum + stage.progress, 0) / workflow.stages.length;

  const startStage = (stageId: string) => {
    const stage = workflow.stages.find(s => s.id === stageId);
    if (!stage) return;

    onStageUpdate(stageId, {
      ...stage,
      status: 'in-progress',
      startDate: new Date(),
      aiEmployees: stage.aiEmployees.map(emp => ({ ...emp, status: 'working' }))
    });

    onWorkflowUpdate({ currentStageId: stageId });
  };

  const pauseStage = (stageId: string) => {
    const stage = workflow.stages.find(s => s.id === stageId);
    if (!stage) return;

    onStageUpdate(stageId, {
      ...stage,
      aiEmployees: stage.aiEmployees.map(emp => ({ ...emp, status: 'idle' }))
    });
  };

  const renderTimelineView = () => (
    <div className="space-y-4">
      {workflow.stages.map((stage, index) => {
        const StatusIcon = STATUS_ICONS[stage.status];
        const AutomationIcon = AUTOMATION_ICONS[stage.automationLevel];
        const isSelected = selectedStage === stage.id;
        const canStart = stage.status === 'not-started' && 
                        stage.dependencies.every(depId => 
                          workflow.stages.find(s => s.id === depId)?.status === 'completed'
                        );

        return (
          <motion.div
            key={stage.id}
            layout
            className={cn(
              "relative border rounded-lg p-4 transition-all cursor-pointer",
              isSelected ? "border-blue-300 bg-blue-50 shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"
            )}
            onClick={() => setSelectedStage(isSelected ? null : stage.id)}
          >
            {/* Stage Connection Line */}
            {index < workflow.stages.length - 1 && (
              <div className="absolute left-6 -bottom-4 w-0.5 h-8 bg-gray-300" />
            )}

            <div className="flex items-start gap-4">
              {/* Status Indicator */}
              <div className="flex flex-col items-center gap-2">
                <div className={cn("w-3 h-3 rounded-full", STATUS_COLORS[stage.status])} />
                <StatusIcon className="w-4 h-4 text-gray-600" />
              </div>

              {/* Stage Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-normal tracking-tighter text-gray-900">
                      {stage.name}
                    </h4>
                    <AutomationIcon className="w-4 h-4 text-gray-500" />
                    {stage.status === 'in-progress' && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                        <span className="text-xs text-blue-600">Active</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {/* AI Employees */}
                    {stage.aiEmployees.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Bot className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-600">{stage.aiEmployees.length}</span>
                      </div>
                    )}
                    
                    {/* Progress */}
                    <div className="text-xs text-gray-600">
                      {Math.round(stage.progress)}%
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {canStart && (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            startStage(stage.id);
                          }}
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-xs"
                        >
                          <Play className="w-3 h-3 mr-1" />
                          Start
                        </Button>
                      )}
                      
                      {stage.status === 'in-progress' && (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            pauseStage(stage.id);
                          }}
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-xs"
                        >
                          <Pause className="w-3 h-3 mr-1" />
                          Pause
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-gray-600 mb-3">{stage.description}</p>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
                  <motion.div
                    className="bg-blue-500 h-1.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${stage.progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                {/* AI Employees Detail */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-gray-200 pt-3 mt-3">
                        <h5 className="text-xs font-medium text-gray-900 mb-2">AI Employees</h5>
                        <div className="space-y-2">
                          {stage.aiEmployees.map(employee => (
                            <div key={employee.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                              <div className="flex items-center gap-2">
                                <div className={cn(
                                  "w-2 h-2 rounded-full",
                                  employee.status === 'working' ? 'bg-blue-500 animate-pulse' :
                                  employee.status === 'completed' ? 'bg-green-500' :
                                  employee.status === 'error' ? 'bg-red-500' : 'bg-gray-400'
                                )} />
                                <span className="text-xs text-gray-900">{employee.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-1">
                                  <div 
                                    className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                                    style={{ width: `${employee.progress}%` }}
                                  />
                                </div>
                                <span className="text-xs text-gray-600 w-8 text-right">
                                  {Math.round(employee.progress)}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {stage.deliverables.length > 0 && (
                          <div className="mt-3">
                            <h5 className="text-xs font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="space-y-1">
                              {stage.deliverables.map(deliverable => (
                                <div key={deliverable} className="flex items-center gap-2 text-xs text-gray-600">
                                  <FileText className="w-3 h-3" />
                                  {deliverable}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  const renderKanbanView = () => {
    const columns = [
      { status: 'not-started', title: 'To Do', color: 'bg-gray-100' },
      { status: 'in-progress', title: 'In Progress', color: 'bg-blue-100' },
      { status: 'review', title: 'Review', color: 'bg-yellow-100' },
      { status: 'completed', title: 'Completed', color: 'bg-green-100' }
    ] as const;

    return (
      <div className="grid grid-cols-4 gap-4">
        {columns.map(column => (
          <div key={column.status} className={cn("rounded-lg p-3", column.color)}>
            <h4 className="text-sm font-medium text-gray-900 mb-3">{column.title}</h4>
            <div className="space-y-2">
              {workflow.stages
                .filter(stage => stage.status === column.status)
                .map(stage => (
                  <div key={stage.id} className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-sm font-normal tracking-tighter text-gray-900 mb-1">
                      {stage.name}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Bot className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-600">{stage.aiEmployees.length}</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        {Math.round(stage.progress)}%
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={cn("bg-white border border-gray-200 rounded-lg", className)}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-1">
              {workflow.name}
            </h3>
            <p className="text-sm text-gray-600">{workflow.description}</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 rounded-md p-1">
              {[
                { mode: 'timeline', icon: BarChart3, label: 'Timeline' },
                { mode: 'kanban', icon: Target, label: 'Kanban' }
              ].map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode as any)}
                  className={cn(
                    "px-2 py-1 text-xs rounded transition-colors",
                    viewMode === mode ? "bg-white shadow-sm text-gray-900" : "text-gray-600 hover:text-gray-900"
                  )}
                  title={label}
                >
                  <Icon className="w-3 h-3" />
                </button>
              ))}
            </div>
            
            <Button variant="outline" size="sm">
              <Settings className="w-3 h-3 mr-1" />
              Configure
            </Button>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-green-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="text-sm text-gray-600 min-w-12">
            {Math.round(overallProgress)}%
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {viewMode === 'timeline' && renderTimelineView()}
        {viewMode === 'kanban' && renderKanbanView()}
      </div>
    </div>
  );
};
