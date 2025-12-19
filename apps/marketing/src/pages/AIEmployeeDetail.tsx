import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  MoreHorizontal,
  Clock, 
  Play, 
  Archive, 
  Copy, 
  MessageCircle,
  CheckCircle,
  XCircle,
  PauseCircle,
  GripVertical,
  FileText,
  Clipboard,
  Video,
  Image,
  Code2,
  Link,
  Mail,
  File,
  Trash2,
  List,
  Grid3X3,
  Table,
  Upload,
  Download,
  TrendingUp,
  Bell,
  GitBranch,
  User,
  ListTodo
} from 'lucide-react';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/button';

// Types
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  assignedAI: string;
  outputFormat: string;
  toolsUsed: string[];
  createdAt: string;
  lastUpdated: string;
  conversationCount: number;
  archived?: boolean;
}

// Sample tasks for AI employees
const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Market Research Analysis',
    description: 'Comprehensive analysis of competitor landscape and market opportunities in the AI automation space',
    status: 'in-progress',
    priority: 'high',
    assignedAI: 'Cy Strategic Analyst',
    outputFormat: 'pdf',
    toolsUsed: ['notion', 'google-drive', 'openai'],
    createdAt: '2025-08-05',
    lastUpdated: '2025-08-09T10:30:00Z',
    conversationCount: 12
  },
  {
    id: 'task-2',
    title: 'Social Media Campaign Strategy',
    description: 'Develop comprehensive social media strategy for Q4 product launch',
    status: 'completed',
    priority: 'medium',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'presentation',
    toolsUsed: ['figma', 'slack', 'trello'],
    createdAt: '2025-08-03',
    lastUpdated: '2025-08-08T15:45:00Z',
    conversationCount: 8
  },
  {
    id: 'task-3',
    title: 'Data Pipeline Optimization',
    description: 'Analyze and optimize data processing pipeline for better performance',
    status: 'not-started',
    priority: 'low',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'code',
    toolsUsed: ['python', 'github'],
    createdAt: '2025-08-07',
    lastUpdated: '2025-08-07T09:00:00Z',
    conversationCount: 3
  }
];

// Status configuration
const statusConfig = {
  'not-started': { 
    label: 'To-Do', 
    color: 'bg-gray-100 text-gray-600', 
    icon: Clock,
    borderColor: 'border-gray-200'
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'bg-purple-100 text-purple-600', 
    icon: Play,
    borderColor: 'border-purple-200'
  },
  'completed': { 
    label: 'Completed', 
    color: 'bg-green-100 text-green-600', 
    icon: CheckCircle,
    borderColor: 'border-green-200'
  },
  'failed': { 
    label: 'Failed', 
    color: 'bg-red-100 text-red-600', 
    icon: XCircle,
    borderColor: 'border-red-200'
  },
  'paused': { 
    label: 'Paused', 
    color: 'bg-yellow-100 text-yellow-600', 
    icon: PauseCircle,
    borderColor: 'border-yellow-200'
  }
};

// Priority configuration
const priorityConfig = {
  'low': { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-600' },
  'high': { label: 'High', color: 'bg-red-100 text-red-600' }
};

// Status columns for Kanban board
const statusColumns = [
  { id: 'not-started', label: 'To-Do', color: 'bg-gray-50' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-purple-50' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50' }
];

// Output formats
const outputFormats = [
  { value: 'text', label: 'Text (.txt)', icon: FileText },
  { value: 'pdf', label: 'PDF', icon: FileText },
  { value: 'docx', label: 'Word Document (.docx)', icon: FileText },
  { value: 'presentation', label: 'Presentation', icon: FileText },
  { value: 'report', label: 'Report', icon: Clipboard },
  { value: 'video', label: 'Video (.mp4)', icon: Video },
  { value: 'image', label: 'Image (.png/.jpg)', icon: Image },
  { value: 'code', label: 'Source Code', icon: Code2 },
  { value: 'api-response', label: 'API Response', icon: Link },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'document', label: 'Document', icon: File }
];

// AI Employee data
const aiEmployeeData = {
  'strategic-analyst': {
    name: 'Cy Strategic Analyst',
    role: 'Strategic Analyst',
    description: 'Specialized in market research, competitive analysis, and strategic planning',
    status: 'Available'
  },
  'marketing-specialist': {
    name: 'Cy Marketing Specialist',
    role: 'Marketing Specialist',
    description: 'Expert in digital marketing, content creation, and campaign management',
    status: 'Available'
  },
  'data-analyst': {
    name: 'Cy Data Analyst',
    role: 'Data Analyst',
    description: 'Focused on data processing, analytics, and insights generation',
    status: 'Available'
  },
  'operations-manager': {
    name: 'Cy Operations',
    role: 'Operations Manager',
    description: 'Handles process optimization and operational efficiency',
    status: 'Available'
  },
  'innovation-specialist': {
    name: 'Cy Innovations',
    role: 'Innovation Specialist',
    description: 'Drives innovation and explores emerging technologies',
    status: 'Available'
  }
};

export const AIEmployeeDetail: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  
  // State for TaskViewPanel
  const [isTaskViewOpen, setIsTaskViewOpen] = useState(false);

  const employee = employeeId ? aiEmployeeData[employeeId as keyof typeof aiEmployeeData] : null;

  if (!employee) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Employee Not Found</h2>
          <p className="text-gray-600">The requested AI employee could not be found.</p>
        </div>
      </div>
    );
  }

  // Filter tasks by current employee
  const employeeTasks = tasks.filter(task => 
    task.assignedAI === employee.name &&
    (searchTerm === '' || 
     task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
     task.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get filtered tasks by status for Kanban
  const getFilteredTasks = (status: Task['status']) => {
    return employeeTasks.filter(task => task.status === status && !task.archived);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTask(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, newStatus: Task['status']) => {
    e.preventDefault();
    if (draggedTask) {
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === draggedTask
            ? { ...task, status: newStatus, lastUpdated: new Date().toISOString() }
            : task
        )
      );
      setDraggedTask(null);
    }
  };

  // Task actions
  const cloneTask = (task: Task) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      title: `${task.title} (Clone)`,
      status: 'not-started',
      createdAt: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString(),
      conversationCount: 0
    };
    setTasks(prev => [...prev, newTask]);
  };

  const archiveTask = (taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId ? { ...task, archived: true } : task
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Options menu component
  const OptionsMenu = () => (
    <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg border border-gray-200 p-2 w-56 z-10">
      <div className="space-y-1">
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search actions/tasks..."
            className="w-full pl-7 pr-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
        </div>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <Upload className="w-3 h-3" />
          Import
        </button>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <Download className="w-3 h-3" />
          Export
        </button>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <TrendingUp className="w-3 h-3" />
          Updates & analytics
        </button>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <GitBranch className="w-3 h-3" />
          Version history
        </button>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <Bell className="w-3 h-3" />
          Notify me
        </button>
        <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-100 rounded flex items-center gap-2">
          <Link className="w-3 h-3" />
          Connections
        </button>
        <div className="border-t border-gray-200 mt-2 pt-2">
          <div className="px-2 py-1 text-xs text-gray-500 flex items-center gap-1">
            <User className="w-3 h-3" />
            Last edited by Tumelo Rampai
          </div>
          <div className="px-2 text-xs text-gray-500">Jul 1, 2025, 8:44</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-white overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 space-y-4">
        {/* Employee Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={CyrenzaLogo} alt={employee.name} className="w-8 h-8" />
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{employee.name}</h1>
              <p className="text-sm text-gray-600">{employee.description}</p>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 rounded-md p-0.5">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-1.5 rounded ${viewMode === 'kanban' ? 'bg-white shadow-sm' : ''}`}
                title="Kanban View"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded ${viewMode === 'table' ? 'bg-white shadow-sm' : ''}`}
                title="Table View"
              >
                <Table className="w-4 h-4" />
              </button>
            </div>

            {/* Task View Panel Button */}
            <Button
              onClick={() => setIsTaskViewOpen(true)}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ListTodo className="h-4 w-4" />
              Task View
            </Button>

            {/* Options Menu */}
            <div className="relative">
              <button
                onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                title="More Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {showOptionsMenu && <OptionsMenu />}
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm">
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-4">
        {viewMode === 'kanban' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
            {statusColumns.map((column) => {
              const columnTasks = getFilteredTasks(column.id as Task['status']);
              
              return (
                <div 
                  key={column.id} 
                  className={`${column.color} rounded-lg p-3 min-h-0 flex flex-col`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, column.id as Task['status'])}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-900">{column.label}</h3>
                    <span className="bg-white text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                      {columnTasks.length}
                    </span>
                  </div>

                  {/* Task Cards */}
                  <div className="space-y-2 overflow-y-auto flex-1">
                    {columnTasks.map((task) => {
                      const StatusIcon = statusConfig[task.status].icon;
                      const outputFormat = outputFormats.find(f => f.value === task.outputFormat);
                      
                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          className={`bg-white rounded-md border ${statusConfig[task.status].borderColor} p-3 hover:shadow-md transition-all duration-200 relative cursor-move ${
                            draggedTask === task.id ? 'opacity-50' : ''
                          }`}
                        >
                          {/* Drag Handle */}
                          <div className="absolute top-2 left-2">
                            <GripVertical className="h-3 w-3 text-gray-400" />
                          </div>

                          {/* Priority Badge */}
                          <div className="absolute top-2 right-2">
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityConfig[task.priority].color}`}>
                              {priorityConfig[task.priority].label}
                            </span>
                          </div>

                          {/* Task Content */}
                          <div className="ml-5 mr-12">
                            <div className="flex items-center gap-1.5 mb-2">
                              <StatusIcon size={12} className={statusConfig[task.status].color.split(' ')[1]} />
                              <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${statusConfig[task.status].color}`}>
                                {statusConfig[task.status].label}
                              </span>
                            </div>
                            
                            <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
                              {task.title}
                            </h3>
                            <p className="text-xs text-gray-600 mb-2 leading-tight line-clamp-2">
                              {task.description}
                            </p>

                            {/* Task Details */}
                            <div className="space-y-1 text-xs text-gray-600 mb-2">
                              <div className="flex items-center gap-1.5">
                                {outputFormat?.icon && <outputFormat.icon className="h-3 w-3 text-gray-400" />}
                                <span className="font-medium">Output:</span>
                                <span>{outputFormat?.label}</span>
                              </div>
                              
                              <div className="flex items-center gap-1.5">
                                <Clock className="h-3 w-3 text-gray-400" />
                                <span className="font-medium">Updated:</span>
                                <span>{formatRelativeTime(task.lastUpdated)}</span>
                              </div>
                            </div>

                            {/* Task Actions */}
                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                              <div className="flex gap-1">
                                <button
                                  onClick={() => cloneTask(task)}
                                  className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                                  title="Clone task"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => archiveTask(task.id)}
                                  className="p-1 text-gray-400 hover:text-orange-600 rounded transition-colors"
                                  title="Archive task"
                                >
                                  <Archive className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                                  title="Delete task"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                              <button
                                className="p-1 text-gray-400 hover:text-purple-600 rounded transition-colors flex items-center gap-1"
                                title={`View conversation (${task.conversationCount} messages)`}
                              >
                                <MessageCircle className="h-3 w-3" />
                                <span className="text-xs">{task.conversationCount}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'list' && (
          <div className="space-y-2">
            {employeeTasks.map((task) => {
              const StatusIcon = statusConfig[task.status].icon;
              const outputFormat = outputFormats.find(f => f.value === task.outputFormat);
              
              return (
                <div key={task.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusIcon size={14} className={statusConfig[task.status].color.split(' ')[1]} />
                        <h3 className="text-sm font-medium text-gray-900">{task.title}</h3>
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityConfig[task.priority].color}`}>
                          {priorityConfig[task.priority].label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">{task.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{outputFormat?.label}</span>
                        <span>{formatRelativeTime(task.lastUpdated)}</span>
                        <span>{task.conversationCount} messages</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => cloneTask(task)} className="p-1 text-gray-400 hover:text-gray-600"><Copy className="h-3 w-3" /></button>
                      <button onClick={() => archiveTask(task.id)} className="p-1 text-gray-400 hover:text-orange-600"><Archive className="h-3 w-3" /></button>
                      <button onClick={() => deleteTask(task.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'table' && (
          <div className="bg-gray-50 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Task</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Status</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Priority</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Output</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Updated</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Messages</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {employeeTasks.map((task) => {
                  const outputFormat = outputFormats.find(f => f.value === task.outputFormat);
                  return (
                    <tr key={task.id} className="border-t border-gray-200">
                      <td className="px-3 py-2">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{task.title}</div>
                          <div className="text-xs text-gray-600">{task.description}</div>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusConfig[task.status].color}`}>
                          {statusConfig[task.status].label}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityConfig[task.priority].color}`}>
                          {priorityConfig[task.priority].label}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600">{outputFormat?.label}</td>
                      <td className="px-3 py-2 text-xs text-gray-600">{formatRelativeTime(task.lastUpdated)}</td>
                      <td className="px-3 py-2 text-xs text-gray-600">{task.conversationCount}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <button onClick={() => cloneTask(task)} className="p-1 text-gray-400 hover:text-gray-600"><Copy className="h-3 w-3" /></button>
                          <button onClick={() => archiveTask(task.id)} className="p-1 text-gray-400 hover:text-orange-600"><Archive className="h-3 w-3" /></button>
                          <button onClick={() => deleteTask(task.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="h-3 w-3" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Click outside to close options menu */}
      {showOptionsMenu && (
        <div 
          className="fixed inset-0 z-5" 
          onClick={() => setShowOptionsMenu(false)}
        />
      )}

      {/* TaskViewPanel Dialog */}
      <Dialog open={isTaskViewOpen} onOpenChange={setIsTaskViewOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Task Management</DialogTitle>
          </DialogHeader>
          <TaskViewPanel />
        </DialogContent>
      </Dialog>
    </div>
  );
};
