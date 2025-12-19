import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  Clock,
  Settings,
  Plus,
  Activity,
  Zap,
  ArrowRight,
  MoreVertical,
  Copy,
  ShoppingCart,
  FileText,
  Target,
  Database
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTaskManagement } from '@/store/taskManagement';

export function WorkflowsModule() {
  const { tasks } = useTaskManagement();
  
  const workflows = [
    {
      id: 'wf-1',
      name: 'Content Creation Pipeline',
      description: 'Automated content creation from research to publication',
      status: 'active',
      lastRun: '2024-01-15T10:30:00Z',
      nextRun: '2024-01-16T09:00:00Z',
      tasksLinked: tasks.filter((t: any) => t.tags?.includes('content')).length,
      steps: [
        { name: 'Research', status: 'completed', aiEmployee: 'Research Bot' },
        { name: 'Content Draft', status: 'in-progress', aiEmployee: 'Writer AI' },
        { name: 'Review', status: 'pending', aiEmployee: 'Editor AI' },
        { name: 'Publish', status: 'pending', aiEmployee: 'Publisher AI' }
      ]
    },
    {
      id: 'wf-2',
      name: 'Customer Support Automation',
      description: 'Automated customer inquiry handling and escalation',
      status: 'active',
      lastRun: '2024-01-15T14:15:00Z',
      nextRun: '2024-01-15T16:00:00Z',
      tasksLinked: tasks.filter((t: any) => t.tags?.includes('support')).length,
      steps: [
        { name: 'Ticket Analysis', status: 'completed', aiEmployee: 'Support AI' },
        { name: 'Response Generation', status: 'completed', aiEmployee: 'Response AI' },
        { name: 'Quality Check', status: 'in-progress', aiEmployee: 'QA AI' },
        { name: 'Send Response', status: 'pending', aiEmployee: 'Comm AI' }
      ]
    },
    {
      id: 'wf-3',
      name: 'Data Analysis Pipeline',
      description: 'Automated data processing and insight generation',
      status: 'paused',
      lastRun: '2024-01-14T08:00:00Z',
      nextRun: null,
      tasksLinked: tasks.filter((t: any) => t.tags?.includes('analytics')).length,
      steps: [
        { name: 'Data Collection', status: 'completed', aiEmployee: 'Data Collector' },
        { name: 'Processing', status: 'paused', aiEmployee: 'Analytics AI' },
        { name: 'Visualization', status: 'pending', aiEmployee: 'Viz AI' },
        { name: 'Report', status: 'pending', aiEmployee: 'Report AI' }
      ]
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Play className="h-3 w-3 text-green-500" />;
      case 'paused': return <Pause className="h-3 w-3 text-yellow-500" />;
      case 'completed': return <CheckCircle className="h-3 w-3 text-blue-500" />;
      case 'failed': return <AlertCircle className="h-3 w-3 text-red-500" />;
      default: return <Clock className="h-3 w-3 text-gray-500" />;
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in-progress': return 'bg-blue-500';
      case 'pending': return 'bg-gray-300';
      case 'paused': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Workflows</h2>
          <p className="text-sm text-muted-foreground">Automated task pipelines and AI employee orchestration</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline">
            <Settings className="h-3 w-3 mr-1" />
            Configure
          </Button>
          <Button size="sm">
            <Plus className="h-3 w-3 mr-1" />
            New Workflow
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
              <Activity className="h-3 w-3 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active</p>
              <p className="text-sm font-semibold">{workflows.filter(w => w.status === 'active').length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
              <Zap className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-sm font-semibold">{workflows.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">
              <ArrowRight className="h-3 w-3 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tasks</p>
              <p className="text-sm font-semibold">{workflows.reduce((sum, w) => sum + w.tasksLinked, 0)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Workflows Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="p-4">
            <CardHeader className="p-0 pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-2">
                  {getStatusIcon(workflow.status)}
                  <div>
                    <CardTitle className="text-sm font-medium">{workflow.name}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2">{workflow.description}</CardDescription>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreVertical className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Play className="h-3 w-3 mr-2" />
                      Run Now
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Settings className="h-3 w-3 mr-2" />
                      Configure
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="h-3 w-3 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 space-y-3">
              {/* Workflow Steps */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">Pipeline Steps</div>
                <div className="space-y-1">
                  {workflow.steps.map((step, index) => (
                    <div key={index} className="flex items-center space-x-2 text-xs">
                      <div className={`w-2 h-2 rounded-full ${getStepStatusColor(step.status)}`} />
                      <span className="flex-1 truncate">{step.name}</span>
                      <span className="text-muted-foreground">{step.aiEmployee}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workflow Stats */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                <div>
                  <div className="text-xs text-muted-foreground">Tasks Linked</div>
                  <div className="text-sm font-medium">{workflow.tasksLinked}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Next Run</div>
                  <div className="text-xs font-medium">
                    {workflow.nextRun 
                      ? new Date(workflow.nextRun).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Paused'
                    }
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">
                    {Math.round((workflow.steps.filter(s => s.status === 'completed').length / workflow.steps.length) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1">
                  <div 
                    className="bg-primary h-1 rounded-full transition-all duration-300" 
                    style={{ 
                      width: `${(workflow.steps.filter(s => s.status === 'completed').length / workflow.steps.length) * 100}%` 
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Workflow Templates */}
      <Card className="p-4">
        <CardHeader className="p-0 pb-3">
          <CardTitle className="text-sm">Workflow Templates</CardTitle>
          <CardDescription className="text-xs">Quick-start templates for common automation patterns</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { name: 'E-commerce Order', icon: ShoppingCart, tasks: 4 },
              { name: 'Content Marketing', icon: FileText, tasks: 6 },
              { name: 'Lead Generation', icon: Target, tasks: 5 },
              { name: 'Data Processing', icon: Database, tasks: 3 }
            ].map((template, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto p-3 flex flex-col items-center space-y-1"
              >
                <template.icon className="h-4 w-4" />
                <span className="text-xs font-medium">{template.name}</span>
                <span className="text-xs text-muted-foreground">{template.tasks} steps</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default WorkflowsModule;
