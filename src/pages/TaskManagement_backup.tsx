import { useState } from 'react';
import { Search, Plus, Filter, Clock, CheckCircle, XCircle, PlayCircle, PauseCircle, Calendar, Play, Edit2, Copy, Archive, MoreHorizontal, User, FileText, Flag } from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

interface Task {
  id: string;
  title: string;
  assignedAI: string;
  outputFormat: 'text' | 'pdf' | 'slides' | 'code' | 'document' | 'image';
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'complete';
  lastUpdated: string;
  userNotes: string;
  description?: string;
  dueDate?: string;
  conversationId?: string;
}

const aiEmployees = [
  'Content Writer AI',
  'Data Analyst AI', 
  'Research Assistant AI',
  'Code Reviewer AI',
  'Design Assistant AI',
  'Marketing AI',
  'QA Specialist AI'
];

const outputFormats = [
  { value: 'text', label: 'Text', icon: '📝' },
  { value: 'pdf', label: 'PDF', icon: '📄' },
  { value: 'slides', label: 'Slides', icon: '📊' },
  { value: 'code', label: 'Code', icon: '💻' },
  { value: 'document', label: 'Document', icon: '📋' },
  { value: 'image', label: 'Image', icon: '🖼️' }
];

const tasks: Task[] = [
  {
    id: 'task-1',
    title: 'Create Product Landing Page Copy',
    assignedAI: 'Content Writer AI',
    outputFormat: 'text',
    priority: 'high',
    status: 'complete',
    lastUpdated: '2025-07-28T10:30:00Z',
    userNotes: 'Focus on conversion-driven headlines',
    description: 'Write compelling copy for the new product landing page',
    dueDate: '2025-07-30',
    conversationId: 'conv-001'
  },
  {
    id: 'task-2',
    title: 'Analyze User Engagement Data',
    assignedAI: 'Data Analyst AI',
    outputFormat: 'pdf',
    priority: 'medium',
    status: 'in-progress',
    lastUpdated: '2025-07-28T14:15:00Z',
    userNotes: 'Include charts and recommendations',
    dueDate: '2025-07-29',
    conversationId: 'conv-002'
  },
  {
    id: 'task-3',
    title: 'Research Competitor Pricing',
    assignedAI: 'Research Assistant AI',
    outputFormat: 'document',
    priority: 'medium',
    status: 'todo',
    lastUpdated: '2025-07-28T09:00:00Z',
    userNotes: 'Include top 5 competitors',
    dueDate: '2025-08-01'
  },
  {
    id: 'task-4',
    title: 'Code Review for API Changes',
    assignedAI: 'Code Reviewer AI',
    outputFormat: 'code',
    priority: 'high',
    status: 'in-progress',
    lastUpdated: '2025-07-28T16:45:00Z',
    userNotes: 'Focus on security vulnerabilities',
    conversationId: 'conv-003'
  },
  {
    id: 'task-5',
    title: 'Design Social Media Graphics',
    assignedAI: 'Design Assistant AI',
    outputFormat: 'image',
    priority: 'low',
    status: 'todo',
    lastUpdated: '2025-07-28T08:20:00Z',
    userNotes: 'Brand colors: #3B82F6, #1F2937',
    dueDate: '2025-08-05'
  },
  {
    id: 'task-6',
    title: 'Prepare Quarterly Presentation',
    assignedAI: 'Marketing AI',
    outputFormat: 'slides',
    priority: 'high',
    status: 'todo',
    lastUpdated: '2025-07-28T11:10:00Z',
    userNotes: 'Include Q3 metrics and Q4 goals'
  }
];
    const priorityConfig = {
  'low': { label: 'Low', color: 'bg-gray-100 text-gray-600', icon: '🔵' },
  'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-600', icon: '🟡' },
  'high': { label: 'High', color: 'bg-red-100 text-red-600', icon: '🔴' }
};

const statusColumns = [
  { id: 'todo', label: 'To-Do', color: 'bg-gray-50' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-blue-50' },
  { id: 'complete', label: 'Complete', color: 'bg-green-50' }
];

export const TaskManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAI, setSelectedAI] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const getFilteredTasks = (status: Task['status']) => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.assignedAI.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAI = selectedAI === 'all' || task.assignedAI === selectedAI;
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      const matchesStatus = task.status === status;
      
      return matchesSearch && matchesAI && matchesPriority && matchesStatus;
    });
  };

  const handleTaskAction = (action: string, taskId: string) => {
    console.log(`${action} task:`, taskId);
    // TODO: Implement task actions (duplicate, archive, etc.)
  };

  const handleTitleEdit = (taskId: string, newTitle: string) => {
    console.log(`Update task ${taskId} title:`, newTitle);
    setEditingTask(null);
    // TODO: Implement title update
  };

  const aiOptions = [
    { value: 'all', label: 'All AI Employees' },
    ...aiEmployees.map(ai => ({ value: ai, label: ai }))
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'high', label: 'High Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'low', label: 'Low Priority' }
  ];
  {
    id: 'task-3',
    title: 'Design System Documentation Update',
    description: 'Extract design tokens and components from Figma files and automatically update the design system documentation in Notion with latest specifications and usage guidelines.',
    status: 'not-started',
    priority: 'low',
    category: 'content-creation',
    toolsUsed: ['figma', 'notion', 'openai'],
    estimatedTime: '4 hours',
    createdAt: '2025-07-28',
    dueDate: '2025-08-02'
  },
  {
    id: 'task-4',
    title: 'Customer Support Ticket Analysis',
    description: 'Analyze support tickets from Discord and categorize them by type, urgency, and resolution status. Generate insights and recommendations for improving customer experience.',
    status: 'failed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['discord', 'airtable', 'python'],
    estimatedTime: '2.5 hours',
    createdAt: '2025-07-25',
    dueDate: '2025-07-27'
  },
  {
    id: 'task-5',
    title: 'Automated Social Media Content',
    description: 'Create and schedule social media content based on recent project updates and milestones. Generate engaging posts with appropriate hashtags and mentions.',
    status: 'paused',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['notion', 'openai', 'slack'],
    estimatedTime: '1.5 hours',
    createdAt: '2025-07-26'
  },
  {
    id: 'task-6',
    title: 'Code Review Automation',
    description: 'Automatically review GitHub pull requests for code quality, security vulnerabilities, and adherence to coding standards. Provide detailed feedback and suggestions.',
    status: 'in-progress',
    priority: 'high',
    category: 'automation',
    toolsUsed: ['github', 'python', 'slack'],
    estimatedTime: '5 hours',
    createdAt: '2025-07-27',
    dueDate: '2025-07-30'
  }
];

const statusConfig = {
  'not-started': { 
    label: 'Not Started', 
    color: 'bg-gray-100 text-gray-600', 
    icon: Clock,
    borderColor: 'border-gray-200'
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'bg-blue-100 text-blue-600', 
    icon: PlayCircle,
    borderColor: 'border-blue-200'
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

const priorityConfig = {
  'low': { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  'medium': { label: 'Medium', color: 'bg-blue-100 text-blue-600' },
  'high': { label: 'High', color: 'bg-red-100 text-red-600' }
};

const categories = [
  { id: 'all', name: 'All', count: tasks.length },
  { id: 'data-processing', name: 'Data Processing', count: tasks.filter(t => t.category === 'data-processing').length },
  { id: 'content-creation', name: 'Content Creation', count: tasks.filter(t => t.category === 'content-creation').length },
  { id: 'integration', name: 'Integration', count: tasks.filter(t => t.category === 'integration').length },
  { id: 'analysis', name: 'Analysis', count: tasks.filter(t => t.category === 'analysis').length },
  { id: 'automation', name: 'Automation', count: tasks.filter(t => t.category === 'automation').length }
];

export const TaskManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || task.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const statusCounts = {
    all: tasks.length,
    'not-started': tasks.filter(t => t.status === 'not-started').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    'completed': tasks.filter(t => t.status === 'completed').length,
    'failed': tasks.filter(t => t.status === 'failed').length,
    'paused': tasks.filter(t => t.status === 'paused').length
  };

  // Dropdown options
  const statusOptions = [
    { value: 'all', label: `All Status (${statusCounts.all})` },
    { value: 'not-started', label: `Not Started (${statusCounts['not-started']})` },
    { value: 'in-progress', label: `In Progress (${statusCounts['in-progress']})` },
    { value: 'completed', label: `Completed (${statusCounts.completed})` },
    { value: 'paused', label: `Paused (${statusCounts.paused})` },
    { value: 'failed', label: `Failed (${statusCounts.failed})` }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleRerunTask = (taskId: string, taskTitle: string) => {
    console.log(`Re-run task: ${taskId} - ${taskTitle}`);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Task Management</h1>
            <p className="text-sm text-gray-600">
              Manage AI employee tasks and workflows ({statusCounts.completed} completed, {statusCounts['in-progress']} in progress)
            </p>
          </div>
          <button className="btn-primary flex items-center gap-2 text-sm px-3 py-1.5">
            <Plus size={14} />
            Create Task
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <InlineDropdown
            options={statusOptions}
            value={selectedStatus}
            onChange={setSelectedStatus}
            className="text-sm"
          />
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors text-sm">
            <Filter size={14} />
            Filter
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {category.name}
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${
                  selectedCategory === category.id
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {category.count}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tasks Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {filteredTasks.map((task) => {
          const StatusIcon = statusConfig[task.status].icon;
          return (
            <div
              key={task.id}
              className={`bg-white rounded-lg border ${statusConfig[task.status].borderColor} p-3 hover:shadow-lg transition-all duration-200 relative`}
            >
              {/* Priority Badge */}
              <div className="absolute top-2 right-2">
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${priorityConfig[task.priority].color}`}>
                  {priorityConfig[task.priority].label}
                </span>
              </div>

              {/* Status and Title */}
              <div className="mb-2">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <StatusIcon size={12} className={statusConfig[task.status].color.split(' ')[1]} />
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${statusConfig[task.status].color}`}>
                    {statusConfig[task.status].label}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">{task.title}</h3>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-xs mb-2 leading-relaxed line-clamp-2">
                {task.description}
              </p>

              {/* Tools Used */}
              <div className="mb-2">
                <h4 className="text-xs font-medium text-gray-500 mb-1">Tools:</h4>
                <div className="flex items-center gap-1 flex-wrap">
                  {task.toolsUsed.map((tool) => (
                    <div key={tool} className="w-4 h-4 rounded border border-gray-200 flex items-center justify-center bg-white">
                      <img 
                        src={taskToolLogos[tool]} 
                        alt={tool}
                        className="w-2.5 h-2.5 object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Task Details */}
              <div className="space-y-0.5 text-xs text-gray-500 mb-2">
                <div className="flex items-center justify-between">
                  <span>Est: {task.estimatedTime}</span>
                  {task.completedTime && (
                    <span className="text-green-600">Done: {task.completedTime}</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span>{formatDate(task.createdAt)}</span>
                  {task.dueDate && (
                    <div className="flex items-center gap-0.5">
                      <Calendar size={8} />
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Task Actions */}
              <div className="flex items-center justify-center gap-1.5 mb-2 pt-1.5 border-t border-gray-100">
                <button
                  onClick={() => handleRerunTask(task.id, task.title)}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                  title="Re-run Task"
                >
                  <Play size={10} />
                  Re-run
                </button>
              </div>

              {/* Category Badge */}
              <div className="absolute bottom-2 left-2">
                <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                  {task.category.replace('-', ' ')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-3">
            <Search size={32} className="mx-auto" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">No tasks found</h3>
          <p className="text-sm text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};
