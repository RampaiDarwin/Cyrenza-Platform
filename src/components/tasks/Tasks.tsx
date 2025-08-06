import { useState } from 'react';
import { Search, Plus, Filter, Clock, CheckCircle, XCircle, PlayCircle, PauseCircle, Calendar, Play, X } from 'lucide-react';
import { InlineDropdown } from '../ui/InlineDropdown';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation' | 'marketing' | 'research' | 'financial';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
  assignedEmployeeId?: string;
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
  'python': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'google-analytics': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'hubspot': 'https://www.hubspot.com/hubfs/HubSpot_Logos/HubSpot-Inversed-Favicon.png',
  'tableau': 'https://cdn.worldvectorlogo.com/logos/tableau-software.svg',
  'web-scraping': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'academic-databases': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'ai-analysis': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'excel': 'https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg',
  'quickbooks': 'https://plugin.intuitcdn.net/designsystem/assets/2023/03/30134136/qbo-logo.svg',
  'canva': 'https://static.canva.com/web/images/12487a1e0770d29351bd4ce4f87ec8fe.svg',
  'hootsuite': 'https://seeklogo.com/images/H/hootsuite-logo-87BA734BBB-seeklogo.com.png',
  'chatgpt': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/openai/openai-original.svg',
  'instagram-api': 'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg',
  'salesforce': 'https://cdn.worldvectorlogo.com/logos/salesforce-2.svg',
  'mysql': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',
  'data-validation': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'power-bi': 'https://upload.wikimedia.org/wikipedia/commons/c/cf/New_Power_BI_Logo.svg',
  'google-workspace': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'zapier': 'https://cdn.worldvectorlogo.com/logos/zapier.svg',
  'swagger': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swagger/swagger-original.svg',
  'postman': 'https://www.vectorlogo.zone/logos/getpostman/getpostman-icon.svg',
  'markdown': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/markdown/markdown-original.svg',
  'warehouse-api': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original.svg',
  'machine-learning': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'natural-language-processing': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'survey-data': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'sentiment-analysis': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'financial-data': 'https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg',
  'linkedin-api': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg',
  'email-automation': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'crm': 'https://cdn.worldvectorlogo.com/logos/salesforce-2.svg',
  'personalization': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'postgresql': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
  'query-optimization': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
  'monitoring': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original.svg',
  'indexing': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
  'survey-tools': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'data-analysis': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'market-research': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'reporting': 'https://cdn.worldvectorlogo.com/logos/tableau-software.svg',
  'user-analytics': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'content-api': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',
  'ocr': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
  'workflow-automation': 'https://cdn.worldvectorlogo.com/logos/zapier.svg',
  'expense-software': 'https://plugin.intuitcdn.net/designsystem/assets/2023/03/30134136/qbo-logo.svg',
  'approval-system': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
  'seo-tools': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'keyword-research': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'site-audit': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg'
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
    color: 'bg-purple-100 text-purple-600', 
    icon: PlayCircle,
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

const priorityConfig = {
  'low': { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  'medium': { label: 'Medium', color: 'bg-purple-100 text-purple-600' },
  'high': { label: 'High', color: 'bg-red-100 text-red-600' }
};

export default function Tasks({ 
  onRerunTask, 
  tasks: propTasks 
}: { 
  onRerunTask?: (taskId: string, taskTitle: string) => void;
  tasks?: Task[];
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Use passed tasks or fall back to hardcoded tasks
  const tasksToUse = propTasks || tasks;

  // Calculate categories dynamically based on current tasks
  const categories = [
    { id: 'all', name: 'All', count: tasksToUse.length },
    { id: 'data-processing', name: 'Data Processing', count: tasksToUse.filter(t => t.category === 'data-processing').length },
    { id: 'content-creation', name: 'Content Creation', count: tasksToUse.filter(t => t.category === 'content-creation').length },
    { id: 'integration', name: 'Integration', count: tasksToUse.filter(t => t.category === 'integration').length },
    { id: 'analysis', name: 'Analysis', count: tasksToUse.filter(t => t.category === 'analysis').length },
    { id: 'automation', name: 'Automation', count: tasksToUse.filter(t => t.category === 'automation').length },
    { id: 'marketing', name: 'Marketing', count: tasksToUse.filter(t => t.category === 'marketing').length },
    { id: 'research', name: 'Research', count: tasksToUse.filter(t => t.category === 'research').length },
    { id: 'financial', name: 'Financial', count: tasksToUse.filter(t => t.category === 'financial').length }
  ];

  const filteredTasks = tasksToUse.filter(task => {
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
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
            <p className="text-gray-600">
              Manage AI employee tasks and workflows ({statusCounts.completed} completed, {statusCounts['in-progress']} in progress)
            </p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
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

      {/* Tasks Cards Grid - Scrollable */}
      <div className="max-h-[600px] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
          {filteredTasks.map((task) => {
          const StatusIcon = statusConfig[task.status].icon;
          return (
            <div
              key={task.id}
              className={`bg-white rounded-lg border ${statusConfig[task.status].borderColor} p-2.5 hover:shadow-lg transition-all duration-200 relative`}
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
                    <div className="flex items-center gap-1">
                      <Calendar size={8} />
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Task Actions */}
              <div className="flex items-center justify-center gap-1 mb-2 pt-1.5 border-t border-gray-100">
                <button
                  onClick={() => onRerunTask ? onRerunTask(task.id, task.title) : console.log(`Re-run task: ${task.id}`)}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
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
      
      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal 
          onClose={() => setShowCreateModal(false)}
          onCreateTask={(taskData) => {
            console.log('Creating task:', taskData);
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

// Create Task Modal Component
interface CreateTaskModalProps {
  onClose: () => void;
  onCreateTask: (taskData: any) => void;
}

const CreateTaskModal = ({ onClose, onCreateTask }: CreateTaskModalProps) => {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('data-processing');
  const [estimatedTime, setEstimatedTime] = useState('2 hours');
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    
    onCreateTask({
      title: taskTitle,
      description: taskDescription,
      priority,
      category,
      estimatedTime,
      toolsUsed: selectedTools,
      status: 'not-started',
      createdAt: new Date().toISOString().split('T')[0],
      id: `task-${Date.now()}`
    });
  };

  const availableTools = [
    { value: 'slack', label: 'Slack', logo: taskToolLogos.slack },
    { value: 'notion', label: 'Notion', logo: taskToolLogos.notion },
    { value: 'github', label: 'GitHub', logo: taskToolLogos.github },
    { value: 'figma', label: 'Figma', logo: taskToolLogos.figma },
    { value: 'trello', label: 'Trello', logo: taskToolLogos.trello },
    { value: 'google-drive', label: 'Google Drive', logo: taskToolLogos['google-drive'] },
    { value: 'zapier', label: 'Zapier', logo: taskToolLogos.zapier },
    { value: 'hubspot', label: 'HubSpot', logo: taskToolLogos.hubspot },
    { value: 'salesforce', label: 'Salesforce', logo: taskToolLogos.salesforce },
    { value: 'mailchimp', label: 'MailChimp', logo: taskToolLogos['email-automation'] },
    { value: 'airtable', label: 'Airtable', logo: taskToolLogos.airtable },
    { value: 'python', label: 'Python', logo: taskToolLogos.python },
    { value: 'openai', label: 'OpenAI', logo: taskToolLogos.openai },
    { value: 'microsoft', label: 'Microsoft', logo: taskToolLogos.excel }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' }
  ];

  const categoryOptions = [
    { value: 'data-processing', label: 'Data Processing' },
    { value: 'content-creation', label: 'Content Creation' },
    { value: 'integration', label: 'Integration' },
    { value: 'analysis', label: 'Analysis' },
    { value: 'automation', label: 'Automation' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'research', label: 'Research' },
    { value: 'financial', label: 'Financial' }
  ];

  const timeOptions = [
    { value: '30 minutes', label: '30 minutes' },
    { value: '1 hour', label: '1 hour' },
    { value: '2 hours', label: '2 hours' },
    { value: '3 hours', label: '3 hours' },
    { value: '4 hours', label: '4 hours' },
    { value: '6 hours', label: '6 hours' },
    { value: '1 day', label: '1 day' }
  ];

  const toggleTool = (toolValue: string) => {
    setSelectedTools(prev => 
      prev.includes(toolValue)
        ? prev.filter(t => t !== toolValue)
        : [...prev, toolValue]
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Create New Task</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Task Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              placeholder="Enter task title..."
              required
            />
          </div>

          {/* Task Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              placeholder="Describe what this task should accomplish..."
            />
          </div>

          {/* Priority - Using InlineDropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <InlineDropdown
              options={priorityOptions}
              value={priority}
              onChange={setPriority}
              placeholder="Select priority"
            />
          </div>

          {/* Category - Using InlineDropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <InlineDropdown
              options={categoryOptions}
              value={category}
              onChange={setCategory}
              placeholder="Select category"
            />
          </div>

          {/* Estimated Time - Using InlineDropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Time
            </label>
            <InlineDropdown
              options={timeOptions}
              value={estimatedTime}
              onChange={setEstimatedTime}
              placeholder="Select time estimate"
            />
          </div>

          {/* Tools Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Tools ({selectedTools.length} selected)
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
              {availableTools.map((tool) => (
                <div
                  key={tool.value}
                  onClick={() => toggleTool(tool.value)}
                  className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border transition-all ${
                    selectedTools.includes(tool.value)
                      ? 'border-purple-300 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="w-5 h-5 rounded border border-gray-200 flex items-center justify-center bg-white">
                    <img 
                      src={tool.logo} 
                      alt={tool.label}
                      className="w-3 h-3 object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium">{tool.label}</span>
                  {selectedTools.includes(tool.value) && (
                    <CheckCircle size={14} className="ml-auto text-purple-600" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
