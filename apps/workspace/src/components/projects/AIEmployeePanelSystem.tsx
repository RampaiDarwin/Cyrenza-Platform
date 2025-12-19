import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GripVertical, 
  Plus, 
  MoreHorizontal, 
  Eye, 
  EyeOff,
  Bot,
  Activity,
  Zap,
  PlayCircle,
  Users,
  BarChart3,
  TrendingUp,
  FileText,
  Target,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/workspace';

// Status indicator colors for AI Employee activity
const AI_STATUS_COLORS = {
  idle: 'bg-gray-400',
  thinking: 'bg-yellow-400 animate-pulse',
  working: 'bg-blue-500 animate-pulse',
  completed: 'bg-green-500',
  error: 'bg-red-500 animate-pulse',
  paused: 'bg-orange-400'
} as const;

// Panel types that can be added to projects
export type PanelType = 
  | 'ai-overview'
  | 'workflow-stages'
  | 'project-analytics' 
  | 'team-activity'
  | 'real-time-data'
  | 'ai-suggestions'
  | 'document-insights'
  | 'task-execution'
  | 'risk-monitoring'
  | 'performance-metrics';

interface PanelConfig {
  id: string;
  type: PanelType;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
  category: 'ai' | 'analytics' | 'workflow' | 'data';
  defaultSize: 'small' | 'medium' | 'large';
  allowResize: boolean;
  aiStatus?: keyof typeof AI_STATUS_COLORS;
}

interface ProjectPanel extends PanelConfig {
  position: { x: number; y: number };
  size: { width: number; height: number };
  isVisible: boolean;
  isExpanded: boolean;
  data?: any;
}

interface AIEmployeePanelSystemProps {
  project: Project;
  panels: ProjectPanel[];
  onUpdatePanels: (panels: ProjectPanel[]) => void;
  className?: string;
}

// Available panel configurations
const PANEL_CONFIGS: PanelConfig[] = [
  {
    id: 'ai-overview',
    type: 'ai-overview',
    title: 'AI Employee Overview',
    icon: Bot,
    description: 'Monitor AI Employee activity and assignments',
    category: 'ai',
    defaultSize: 'medium',
    allowResize: true,
    aiStatus: 'working'
  },
  {
    id: 'workflow-stages',
    type: 'workflow-stages',
    title: 'Workflow Stages',
    icon: Target,
    description: 'Visual workflow management and stage tracking',
    category: 'workflow',
    defaultSize: 'large',
    allowResize: true
  },
  {
    id: 'project-analytics',
    type: 'project-analytics',
    title: 'Project Analytics',
    icon: BarChart3,
    description: 'Real-time project metrics and insights',
    category: 'analytics',
    defaultSize: 'medium',
    allowResize: true
  },
  {
    id: 'team-activity',
    type: 'team-activity',
    title: 'Team Activity',
    icon: Users,
    description: 'Live team member activity and collaboration',
    category: 'data',
    defaultSize: 'small',
    allowResize: false
  },
  {
    id: 'real-time-data',
    type: 'real-time-data',
    title: 'Live Data Feed',
    icon: Activity,
    description: 'Real-time data updates and field changes',
    category: 'data',
    defaultSize: 'medium',
    allowResize: true,
    aiStatus: 'thinking'
  },
  {
    id: 'ai-suggestions',
    type: 'ai-suggestions',
    title: 'AI Suggestions',
    icon: Zap,
    description: 'AI-powered recommendations and insights',
    category: 'ai',
    defaultSize: 'small',
    allowResize: false,
    aiStatus: 'completed'
  },
  {
    id: 'document-insights',
    type: 'document-insights',
    title: 'Document Insights',
    icon: FileText,
    description: 'AI analysis of project documents',
    category: 'ai',
    defaultSize: 'medium',
    allowResize: true,
    aiStatus: 'idle'
  },
  {
    id: 'task-execution',
    type: 'task-execution',
    title: 'Task Execution',
    icon: PlayCircle,
    description: 'Monitor and control task execution',
    category: 'workflow',
    defaultSize: 'large',
    allowResize: true,
    aiStatus: 'working'
  },
  {
    id: 'performance-metrics',
    type: 'performance-metrics',
    title: 'Performance Metrics',
    icon: TrendingUp,
    description: 'Track project performance indicators',
    category: 'analytics',
    defaultSize: 'medium',
    allowResize: true
  }
];

export const AIEmployeePanelSystem: React.FC<AIEmployeePanelSystemProps> = ({
  project,
  panels,
  onUpdatePanels,
  className
}) => {
  const [draggedPanel, setDraggedPanel] = useState<string | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle panel drag
  const handlePanelDrag = (panelId: string, newPosition: { x: number; y: number }) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, position: newPosition } : panel
    );
    onUpdatePanels(updatedPanels);
  };

  // Handle panel resize
  const handlePanelResize = (panelId: string, newSize: { width: number; height: number }) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, size: newSize } : panel
    );
    onUpdatePanels(updatedPanels);
  };

  // Add new panel
  const addPanel = (config: PanelConfig) => {
    const newPanel: ProjectPanel = {
      ...config,
      position: { x: 50 + (panels.length * 20), y: 50 + (panels.length * 20) },
      size: {
        width: config.defaultSize === 'small' ? 300 : config.defaultSize === 'medium' ? 400 : 600,
        height: config.defaultSize === 'small' ? 200 : config.defaultSize === 'medium' ? 300 : 400
      },
      isVisible: true,
      isExpanded: true,
      data: {}
    };
    onUpdatePanels([...panels, newPanel]);
    setShowAddPanel(false);
  };

  // Toggle panel visibility
  const togglePanelVisibility = (panelId: string) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isVisible: !panel.isVisible } : panel
    );
    onUpdatePanels(updatedPanels);
  };

  // Toggle panel expansion
  const togglePanelExpansion = (panelId: string) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isExpanded: !panel.isExpanded } : panel
    );
    onUpdatePanels(updatedPanels);
  };

  // Remove panel
  const removePanel = (panelId: string) => {
    const updatedPanels = panels.filter(panel => panel.id !== panelId);
    onUpdatePanels(updatedPanels);
  };

  // Filter available panels
  const availablePanels = PANEL_CONFIGS.filter(config => {
    const alreadyAdded = panels.some(panel => panel.type === config.type);
    const categoryMatch = selectedCategory === 'all' || config.category === selectedCategory;
    return !alreadyAdded && categoryMatch;
  });

  const categories = [
    { id: 'all', label: 'All Panels' },
    { id: 'ai', label: 'AI Employees' },
    { id: 'workflow', label: 'Workflow' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'data', label: 'Data' }
  ];

  return (
    <div className={cn("relative h-full overflow-hidden bg-white", className)} ref={containerRef}>
      {/* Panel Control Bar */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-normal tracking-tighter text-gray-900">AI Employee Workspace</h3>
            <div className="flex items-center gap-1">
              {panels.filter(p => p.isVisible).map(panel => (
                <button
                  key={panel.id}
                  onClick={() => togglePanelVisibility(panel.id)}
                  className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  title={`Toggle ${panel.title}`}
                >
                  {panel.aiStatus && (
                    <div className={cn("w-2 h-2 rounded-full", AI_STATUS_COLORS[panel.aiStatus])} />
                  )}
                  <span className="text-gray-700">{panel.title}</span>
                  {panel.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </button>
              ))}
            </div>
          </div>
          
          <Button
            onClick={() => setShowAddPanel(true)}
            size="sm"
            variant="outline"
            className="h-7 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Panel
          </Button>
        </div>
      </div>

      {/* Panels Container */}
      <div className="pt-16 h-full relative">
        <AnimatePresence>
          {panels
            .filter(panel => panel.isVisible)
            .map(panel => (
              <DraggablePanel
                key={panel.id}
                panel={panel}
                project={project}
                onDrag={handlePanelDrag}
                onResize={handlePanelResize}
                onToggleExpansion={togglePanelExpansion}
                onRemove={removePanel}
                isDragging={draggedPanel === panel.id}
                onDragStart={() => setDraggedPanel(panel.id)}
                onDragEnd={() => setDraggedPanel(null)}
              />
            ))}
        </AnimatePresence>
      </div>

      {/* Add Panel Modal */}
      <AnimatePresence>
        {showAddPanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm z-60"
              onClick={() => setShowAddPanel(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl border border-gray-200 p-6 min-w-96 max-w-2xl z-70"
            >
              <div className="mb-4">
                <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">Add Panel</h3>
                <p className="text-sm text-gray-600">Choose a panel to add to your AI Employee workspace</p>
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 mb-4">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "px-3 py-1 text-xs rounded-full transition-colors",
                      selectedCategory === category.id
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                  >
                    {category.label}
                  </button>
                ))}
              </div>

              {/* Available Panels */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {availablePanels.map(config => {
                  const IconComponent = config.icon;
                  return (
                    <button
                      key={config.id}
                      onClick={() => addPanel(config)}
                      className="w-full flex items-start gap-3 p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center group-hover:bg-gray-50">
                          <IconComponent className="w-4 h-4 text-gray-600" />
                        </div>
                        {config.aiStatus && (
                          <div className={cn("w-2 h-2 rounded-full", AI_STATUS_COLORS[config.aiStatus])} />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-normal tracking-tighter text-gray-900 mb-1">
                          {config.title}
                        </div>
                        <div className="text-xs text-gray-600">
                          {config.description}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {config.category} • {config.defaultSize}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {availablePanels.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Bot className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">All available panels have been added</p>
                </div>
              )}

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200">
                <Button
                  onClick={() => setShowAddPanel(false)}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// Individual draggable panel component
interface DraggablePanelProps {
  panel: ProjectPanel;
  project: Project;
  onDrag: (panelId: string, position: { x: number; y: number }) => void;
  onResize: (panelId: string, size: { width: number; height: number }) => void;
  onToggleExpansion: (panelId: string) => void;
  onRemove: (panelId: string) => void;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}

const DraggablePanel: React.FC<DraggablePanelProps> = ({
  panel,
  project,
  onDrag,
  onResize,
  onToggleExpansion,
  onRemove,
  isDragging,
  onDragStart,
  onDragEnd
}) => {

  const panelRef = useRef<HTMLDivElement>(null);
  const IconComponent = panel.icon;

  return (
    <motion.div
      ref={panelRef}
      drag
      dragMomentum={false}
      dragElastic={0}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDrag={(_, info) => {
        const newPosition = {
          x: Math.max(0, panel.position.x + info.delta.x),
          y: Math.max(0, panel.position.y + info.delta.y)
        };
        onDrag(panel.id, newPosition);
      }}
      initial={{ 
        x: panel.position.x, 
        y: panel.position.y,
        width: panel.size.width,
        height: panel.size.height
      }}
      animate={{ 
        x: panel.position.x, 
        y: panel.position.y,
        width: panel.size.width,
        height: panel.isExpanded ? panel.size.height : 40
      }}
      className={cn(
        "absolute bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden",
        "hover:shadow-md transition-shadow",
        isDragging && "shadow-lg z-50"
      )}
      style={{
        width: panel.size.width,
        height: panel.isExpanded ? panel.size.height : 40
      }}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200 cursor-move">
        <div className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-gray-400" />
          <div className="flex items-center gap-2">
            <IconComponent className="w-4 h-4 text-gray-600" />
            {panel.aiStatus && (
              <div 
                className={cn("w-2 h-2 rounded-full", AI_STATUS_COLORS[panel.aiStatus])}
                title={`AI Status: ${panel.aiStatus}`}
              />
            )}
            <span className="text-sm font-normal tracking-tighter text-gray-900">
              {panel.title}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            onClick={() => onToggleExpansion(panel.id)}
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700"
          >
            {panel.isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </Button>
          <Button
            onClick={() => onRemove(panel.id)}
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-gray-500 hover:text-red-600"
          >
            <MoreHorizontal className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Panel Content */}
      <AnimatePresence>
        {panel.isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex-1 overflow-hidden"
          >
            <PanelContent panel={panel} project={project} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resize Handle */}
      {panel.allowResize && panel.isExpanded && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
          onMouseDown={(e) => {
            e.preventDefault();
            
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = panel.size.width;
            const startHeight = panel.size.height;
            
            const handleMouseMove = (e: MouseEvent) => {
              const newWidth = Math.max(200, startWidth + (e.clientX - startX));
              const newHeight = Math.max(150, startHeight + (e.clientY - startY));
              onResize(panel.id, { width: newWidth, height: newHeight });
            };
            
            const handleMouseUp = () => {
              document.removeEventListener('mousemove', handleMouseMove);
              document.removeEventListener('mouseup', handleMouseUp);
            };
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
          }}
        >
          <div className="absolute bottom-1 right-1 w-2 h-2 bg-gray-300 rounded-tl transform rotate-45" />
        </div>
      )}
    </motion.div>
  );
};

// Panel content renderer
const PanelContent: React.FC<{ panel: ProjectPanel; project: Project }> = ({ panel, project }) => {
  switch (panel.type) {
    case 'ai-overview':
      return <AIOverviewContent project={project} />;
    case 'workflow-stages':
      return <WorkflowStagesContent project={project} />;
    case 'project-analytics':
      return <ProjectAnalyticsContent project={project} />;
    case 'team-activity':
      return <TeamActivityContent project={project} />;
    case 'real-time-data':
      return <RealTimeDataContent project={project} />;
    case 'ai-suggestions':
      return <AISuggestionsContent project={project} />;
    default:
      return (
        <div className="p-4 text-center text-gray-500">
          <Bot className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">Panel content coming soon</p>
        </div>
      );
  }
};

// Individual panel content components
const AIOverviewContent: React.FC<{ project: Project }> = () => (
  <div className="p-4 space-y-3">
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">Active AI Employees</span>
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-xs text-gray-500">3 working</span>
      </div>
    </div>
    
    <div className="space-y-2">
      {['Document Analyst', 'Task Coordinator', 'Quality Reviewer'].map((employee, index) => (
        <div key={employee} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
          <span className="text-xs font-normal tracking-tighter text-gray-900">{employee}</span>
          <div className={cn(
            "w-2 h-2 rounded-full",
            index === 0 ? 'bg-blue-500 animate-pulse' : 
            index === 1 ? 'bg-green-500' : 'bg-yellow-400 animate-pulse'
          )} />
        </div>
      ))}
    </div>
  </div>
);

const WorkflowStagesContent: React.FC<{ project: Project }> = () => (
  <div className="p-4">
    <div className="flex items-center gap-2 mb-3">
      {['Planning', 'Execution', 'Review', 'Complete'].map((stage, index) => (
        <div key={stage} className="flex items-center gap-1">
          <div className={cn(
            "w-3 h-3 rounded-full",
            index === 0 ? 'bg-green-500' :
            index === 1 ? 'bg-blue-500 animate-pulse' :
            'bg-gray-300'
          )} />
          <span className="text-xs text-gray-600">{stage}</span>
          {index < 3 && <div className="w-4 h-px bg-gray-300 mx-1" />}
        </div>
      ))}
    </div>
    <div className="text-xs text-gray-500">
      Current: Execution Phase (65% complete)
    </div>
  </div>
);

const ProjectAnalyticsContent: React.FC<{ project: Project }> = () => (
  <div className="p-4 space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div className="text-center">
        <div className="text-lg font-normal tracking-tighter text-gray-900">78%</div>
        <div className="text-xs text-gray-500">Progress</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-normal tracking-tighter text-gray-900">5.2d</div>
        <div className="text-xs text-gray-500">Remaining</div>
      </div>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '78%' }} />
    </div>
  </div>
);

const TeamActivityContent: React.FC<{ project: Project }> = () => (
  <div className="p-4 space-y-2">
    <div className="text-xs text-gray-600 mb-2">Recent Activity</div>
    {[
      { user: 'Alex', action: 'updated task', time: '2m ago' },
      { user: 'Sarah', action: 'added comment', time: '5m ago' },
      { user: 'AI Assistant', action: 'completed analysis', time: '10m ago' }
    ].map((activity, index) => (
      <div key={index} className="flex items-center justify-between text-xs">
        <span className="text-gray-900">{activity.user} {activity.action}</span>
        <span className="text-gray-500">{activity.time}</span>
      </div>
    ))}
  </div>
);

const RealTimeDataContent: React.FC<{ project: Project }> = () => (
  <div className="p-4 space-y-2">
    <div className="flex items-center gap-2 mb-2">
      <Activity className="w-3 h-3 text-blue-500" />
      <span className="text-xs text-gray-600">Live Updates</span>
    </div>
    
    {[
      { field: 'Budget', value: '$45,200', change: '+$1,200' },
      { field: 'Tasks', value: '24/30', change: '+2' },
      { field: 'Quality Score', value: '94%', change: '+3%' }
    ].map((item) => (
      <div key={item.field} className="flex items-center justify-between text-xs">
        <span className="text-gray-900">{item.field}</span>
        <div className="flex items-center gap-1">
          <span className="text-gray-700">{item.value}</span>
          <span className="text-green-600 text-xs">{item.change}</span>
        </div>
      </div>
    ))}
  </div>
);

const AISuggestionsContent: React.FC<{ project: Project }> = () => (
  <div className="p-4 space-y-2">
    <div className="flex items-center gap-2 mb-2">
      <Zap className="w-3 h-3 text-yellow-500" />
      <span className="text-xs text-gray-600">AI Recommendations</span>
    </div>
    
    {[
      'Optimize task dependencies',
      'Review budget allocation',
      'Schedule team check-in'
    ].map((suggestion, index) => (
      <div key={index} className="p-2 bg-yellow-50 rounded-md">
        <span className="text-xs text-gray-900">{suggestion}</span>
      </div>
    ))}
  </div>
);
