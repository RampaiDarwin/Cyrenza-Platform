import { useState } from 'react';
import { Search, Plus, Filter, Clock, CheckCircle, XCircle, PlayCircle, PauseCircle, Calendar, Play } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
}

const taskToolLogos: Record<string, string> = {
  'notion': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg',
  'slack': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
  'github': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
  'google-drive': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'airtable': 'https://seeklogo.com/images/A/airtable-logo-216B9AF035-seeklogo.com.png',
  'figma': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
  'discord': 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6a49cf127bf92de1e2_icon_clyde_blurple_RGB.png',
  'trello': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/trello/trello-plain.svg',
  'openai': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/openai/openai-original.svg',
  'python': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg'
};

const tasks: Task[] = [
  {
    id: 'task-1',
    title: 'Sync Notion Database with Airtable',
    description: 'Automatically synchronize project data between Notion workspace and Airtable base, ensuring all task statuses and team assignments are up-to-date across both platforms.',
    status: 'completed',
    priority: 'high',
    category: 'integration',
    toolsUsed: ['notion', 'airtable', 'python'],
    estimatedTime: '2 hours',
    completedTime: '1.5 hours',
    createdAt: '2025-07-26',
    dueDate: '2025-07-28'
  },
  {
    id: 'task-2',
    title: 'Generate Weekly Team Report',
    description: 'Compile and analyze team productivity metrics from multiple sources including GitHub commits, Slack activity, and project completion rates to create comprehensive weekly report.',
    status: 'in-progress',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['github', 'slack', 'notion', 'python'],
    estimatedTime: '3 hours',
    createdAt: '2025-07-27',
    dueDate: '2025-07-29'
  },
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

export default function Tasks({ onRerunTask }: { onRerunTask?: (taskId: string, taskTitle: string) => void }) {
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
            <p className="text-gray-600">
              Manage AI employee tasks and workflows ({statusCounts.completed} completed, {statusCounts['in-progress']} in progress)
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
            <Plus size={16} />
            Create Task
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>
          
          {/* Status Filter - Inline Dropdown Style */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedStatus === 'all'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All ({statusCounts.all})
            </button>
            <button
              onClick={() => setSelectedStatus('in-progress')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedStatus === 'in-progress'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              In Progress ({statusCounts['in-progress']})
            </button>
            <button
              onClick={() => setSelectedStatus('completed')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedStatus === 'completed'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Completed ({statusCounts.completed})
            </button>
            <button
              onClick={() => setSelectedStatus('not-started')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedStatus === 'not-started'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Not Started ({statusCounts['not-started']})
            </button>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter size={16} />
            Filter
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-3 mb-6 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shadow-sm ${
                selectedCategory === category.id
                  ? 'bg-gray-900 text-white shadow-lg transform scale-[1.02]'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <span className="flex items-center gap-2">
                {category.name}
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredTasks.map((task) => {
          const StatusIcon = statusConfig[task.status].icon;
          return (
            <div
              key={task.id}
              className={`bg-white rounded-lg border ${statusConfig[task.status].borderColor} p-3 hover:shadow-lg transition-all duration-200 relative`}
            >
              {/* Priority Badge */}
              <div className="absolute top-3 right-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityConfig[task.priority].color}`}>
                  {priorityConfig[task.priority].label}
                </span>
              </div>

              {/* Status and Title */}
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <StatusIcon size={14} className={statusConfig[task.status].color.split(' ')[1]} />
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusConfig[task.status].color}`}>
                    {statusConfig[task.status].label}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">{task.title}</h3>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-xs mb-3 leading-relaxed line-clamp-2">
                {task.description}
              </p>

              {/* Tools Used */}
              <div className="mb-3">
                <h4 className="text-xs font-medium text-gray-500 mb-1">Tools:</h4>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {task.toolsUsed.map((tool) => (
                    <div key={tool} className="w-5 h-5 rounded border border-gray-200 flex items-center justify-center bg-white">
                      <img 
                        src={taskToolLogos[tool]} 
                        alt={tool}
                        className="w-3 h-3 object-contain"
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
              <div className="space-y-1 text-xs text-gray-500 mb-3">
                <div className="flex items-center justify-between">
                  <span>Est: {task.estimatedTime}</span>
                  {task.completedTime && (
                    <span className="text-green-600">Done: {task.completedTime}</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span>{formatDate(task.createdAt)}</span>
                  {task.dueDate && (
                    <div className="flex items-center gap-1">
                      <Calendar size={10} />
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Task Actions */}
              <div className="flex items-center justify-center gap-2 mb-3 pt-2 border-t border-gray-100">
                <button
                  onClick={() => onRerunTask ? onRerunTask(task.id, task.title) : console.log(`Re-run task: ${task.id}`)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                  title="Re-run Task"
                >
                  <Play size={12} />
                  Re-run
                </button>
              </div>

              {/* Category Badge */}
              <div className="absolute bottom-3 left-3">
                <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                  {task.category.replace('-', ' ')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
}
