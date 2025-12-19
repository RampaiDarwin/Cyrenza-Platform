import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { WorkWithButton } from './WorkWithButton';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';
import { UploadContextModal } from './UploadContextModal';
import { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Kanban,
  Table,
  BarChart3,
  Settings,
  Eye,
  TrendingUp,
  FileText,
  List,
  Calendar,
  GitBranch,
  Monitor,
  Link,
  Activity,
  Upload,
  RefreshCw,
  CheckSquare
} from 'lucide-react';
import { useWorkspaceStore } from '@/stores/workspaceStore';

interface WorkspaceTopbarProps {
  currentModule?: string;
  currentView?: string;
}

// Icon mapping for view icons
const viewIconMap = {
  Kanban,
  Table,
  BarChart3,
  Settings,
  Eye,
  TrendingUp,
  FileText,
  List,
  Calendar,
  GitBranch,
  Monitor,
  Link,
  Activity,
  CheckSquare
};

export function WorkspaceTopbar({ currentModule, currentView }: WorkspaceTopbarProps) {
  const { modules, setCurrentView } = useWorkspaceStore();
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showUploadContextModal, setShowUploadContextModal] = useState(false);
  
  const module = modules.find(m => m.id === currentModule);
  const views = module?.views || [];

  const handleCreateTask = (taskData: any) => {
    console.log('Creating task:', taskData);
    // Task creation logic will be implemented here
    setShowCreateTaskModal(false);
  };

  const handleUploadContext = (files: File[], contextType: string, description: string) => {
    console.log('Uploading context:', { files, contextType, description });
    // TODO: Implement context upload logic
    setShowUploadContextModal(false);
    return Promise.resolve();
  };

  // Get context-specific quick actions based on current module
  const getQuickActions = () => {
    switch (currentModule) {
      case 'ai-employees':
        return [
          { icon: Plus, action: () => setShowCreateTaskModal(true) },
          { icon: Upload, action: () => setShowUploadContextModal(true) }
        ];
      case 'tasks':
        return [
          { icon: Plus, action: () => setShowCreateTaskModal(true) },
          { icon: RefreshCw, action: () => {} }
        ];
      case 'clients':
        return [
          { icon: Plus, action: () => {} },
          { icon: Upload, action: () => {} }
        ];
      default:
        return [
          { icon: Plus, action: () => {} }
        ];
    }
  };

  const quickActions = getQuickActions();

  return (
    <div className="bg-background border-b border-border h-14 flex items-center justify-between px-6">
      {/* Left: Module title and view switcher */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <h1 className="text-lg font-semibold">{module?.name}</h1>
          <Badge variant="secondary" className="text-xs">
            {views.find(v => v.id === currentView)?.name || 'Overview'}
          </Badge>
        </div>

        {/* View Switcher */}
        {views.length > 1 && (
          <div className="flex items-center space-x-1 bg-muted rounded-lg p-1">
            {views.map((view) => {
              const IconComponent = viewIconMap[view.icon as keyof typeof viewIconMap];
              const isActive = view.id === currentView;
              
              return (
                <Button
                  key={view.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-7 px-3 text-xs",
                    isActive && "bg-background shadow-sm"
                  )}
                  onClick={() => setCurrentView(view.id)}
                >
                  {IconComponent && <IconComponent className="h-3 w-3 mr-1" />}
                  {view.name}
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center: Search and filters */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${module?.name.toLowerCase() || 'items'}...`}
            className="pl-10 pr-4 h-9 bg-muted/50 border-0 focus:bg-background"
          />
        </div>
      </div>

      {/* Right: Quick actions and controls */}
      <div className="flex items-center space-x-2">
        {/* Quick Actions */}
        <div className="flex items-center space-x-1">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={action.action}
            >
              <action.icon className="h-3 w-3" />
            </Button>
          ))}
          
          {/* Work With Button for AI Employees */}
          {currentModule === 'ai-employees' && (
            <WorkWithButton />
          )}
        </div>

        {/* Filters */}
        <Button variant="outline" size="sm" className="h-7 w-7 p-0">
          <Filter className="h-3 w-3" />
        </Button>

        {/* More options */}
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal 
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onCreateTask={handleCreateTask}
      />

      {/* Upload Context Modal */}
      <UploadContextModal
        isOpen={showUploadContextModal}
        onClose={() => setShowUploadContextModal(false)}
        onUpload={handleUploadContext}
      />
    </div>
  );
}
