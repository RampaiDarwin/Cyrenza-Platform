import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  User, 
  FileText, 
  Calendar, 
  Plus, 
  X, 
  ChevronDown,
  XCircle,
  Pause
} from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

// Tool logos mapping
const toolLogos: Record<string, string> = {
  'slack': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
  'notion': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg',
  'github': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
  'figma': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
  'trello': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/trello/trello-plain.svg',
  'google-drive': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
  'zapier': 'https://assets.zapier.com/images/favicon.ico',
  'hubspot': 'https://www.hubspot.com/hubfs/HubSpot_Logos/HubSpot-Inversed-Favicon.png',
  'salesforce': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/salesforce/salesforce-original.svg',
  'mailchimp': 'https://mailchimp.com/release/plums/cxp/images/apple-touch-icon-192.7fa3e9b2.png',
  'airtable': 'https://static.airtable.com/images/favicon/favicon-32x32.png',
  'python': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'openai': 'https://openai.com/favicon.ico',
  'microsoft': 'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE1Mu3b?ver=5c31'
};

interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignedAI: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  estimatedTime: string;
  progress?: number;
  createdAt: string;
  completedAt?: string;
  outputFormat: string;
  tags: string[];
  completedTime?: string;
  attempts?: number;
  dueDate?: string;
  lastActivity?: string;
  userNotes?: string;
  toolsUsed: string[];
  outputSize?: string;
  accuracy?: number;
  lastConversationAt?: string;
  aiResponseTime?: string;
}

const mockTasks: TaskItem[] = [
  {
    id: '1',
    title: 'Market Analysis Report',
    description: 'Analyze current market trends for Q4 2024 and provide comprehensive insights',
    assignedAI: 'Marketing Analyst AI',
    status: 'in-progress',
    priority: 'high',
    estimatedTime: '3 hours',
    progress: 65,
    createdAt: '2024-01-15',
    outputFormat: 'PDF Report',
    tags: ['Marketing', 'Analysis', 'Q4'],
    attempts: 1,
    dueDate: '2024-01-20',
    lastActivity: '2 hours ago',
    toolsUsed: ['Data Analytics', 'Market Research'],
    accuracy: 92
  },
  {
    id: '2',
    title: 'Server Performance Optimization',
    description: 'Review and optimize server configurations for better performance',
    assignedAI: 'DevOps Assistant',
    status: 'completed',
    priority: 'high',
    estimatedTime: '4 hours',
    progress: 100,
    createdAt: '2024-01-14',
    completedAt: '2024-01-15',
    outputFormat: 'Code',
    tags: ['DevOps', 'Performance', 'Server'],
    completedTime: '3.5 hours',
    attempts: 1,
    toolsUsed: ['Server Monitoring', 'Code Analysis'],
    outputSize: '2.3 MB',
    accuracy: 96
  },
  {
    id: '3',
    title: 'Customer Support Ticket Analysis',
    description: 'Categorize and analyze recent customer support tickets for patterns',
    assignedAI: 'Support Analyst AI',
    status: 'not-started',
    priority: 'medium',
    estimatedTime: '2 hours',
    createdAt: '2024-01-15',
    outputFormat: 'Spreadsheet',
    tags: ['Support', 'Analysis', 'Customer'],
    dueDate: '2024-01-18',
    toolsUsed: ['Text Analysis', 'Data Processing']
  },
  {
    id: '4',
    title: 'Blog Content Creation',
    description: 'Create engaging blog posts about AI trends and best practices',
    assignedAI: 'Content Creator AI',
    status: 'in-progress',
    priority: 'medium',
    estimatedTime: '2 hours',
    progress: 40,
    createdAt: '2024-01-14',
    outputFormat: 'Markdown',
    tags: ['Content', 'Blog', 'AI'],
    attempts: 1,
    lastActivity: '1 hour ago',
    toolsUsed: ['Content Generation', 'SEO Analysis'],
    accuracy: 88
  },
  {
    id: '5',
    title: 'Database Migration Script',
    description: 'Generate migration scripts for database schema updates',
    assignedAI: 'Database Expert AI',
    status: 'failed',
    priority: 'high',
    estimatedTime: '1 hour',
    createdAt: '2024-01-13',
    outputFormat: 'SQL Script',
    tags: ['Database', 'Migration', 'SQL'],
    attempts: 3,
    lastActivity: '1 day ago',
    userNotes: 'Failed due to schema conflicts, needs manual review',
    toolsUsed: ['Database Analysis', 'SQL Generation']
  },
  {
    id: '6',
    title: 'API Documentation Update',
    description: 'Update and improve existing API documentation with examples',
    assignedAI: 'Technical Writer AI',
    status: 'paused',
    priority: 'low',
    estimatedTime: '1.5 hours',
    progress: 25,
    createdAt: '2024-01-12',
    outputFormat: 'Markdown',
    tags: ['Documentation', 'API', 'Technical'],
    attempts: 1,
    lastActivity: '2 days ago',
    toolsUsed: ['Documentation Tools', 'API Analysis']
  },
  {
    id: '7',
    title: 'Financial Report Generation',
    description: 'Generate monthly financial reports with key metrics and insights',
    assignedAI: 'Financial Analyst AI',
    status: 'completed',
    priority: 'high',
    estimatedTime: '2.5 hours',
    progress: 100,
    createdAt: '2024-01-10',
    completedAt: '2024-01-11',
    outputFormat: 'PDF Report',
    tags: ['Finance', 'Reports', 'Analytics'],
    completedTime: '2.2 hours',
    attempts: 1,
    toolsUsed: ['Financial Analysis', 'Report Generation'],
    outputSize: '1.8 MB',
    accuracy: 94
  },
  {
    id: '8',
    title: 'Code Review and Optimization',
    description: 'Review codebase for performance issues and suggest improvements',
    assignedAI: 'DevOps Assistant',
    status: 'not-started',
    priority: 'medium',
    estimatedTime: '3 hours',
    createdAt: '2024-01-15',
    outputFormat: 'Code Analysis Report',
    tags: ['Code Review', 'Performance', 'Optimization'],
    dueDate: '2024-01-22',
    toolsUsed: ['Code Analysis', 'Performance Testing']
  }
];

export const Tasks: React.FC = () => {
  const navigate = useNavigate();
  const [showCreateTask, setShowCreateTask] = useState(false);

  const handleRunTask = (taskId: string) => {
    // Navigate to AI Employee detail page with the task context
    navigate(`/ai-employee-detail?taskId=${taskId}`);
  };

  const handleCreateTask = () => {
    setShowCreateTask(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'not-started':
        return <Clock className="h-4 w-4 text-gray-400" />;
      case 'in-progress':
        return <Play className="h-4 w-4 text-purple-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-100 text-gray-700';
      case 'in-progress':
        return 'bg-purple-100 text-purple-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      case 'paused':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Task Management</h1>
            <p className="text-gray-600 mt-1">Manage and monitor AI employee tasks</p>
          </div>
          <button
            onClick={handleCreateTask}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>

        {/* Stats Cards - More Compact */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Tasks</p>
                <p className="text-xl font-semibold text-gray-900">{mockTasks.length}</p>
              </div>
              <FileText className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">In Progress</p>
                <p className="text-xl font-semibold text-purple-600">
                  {mockTasks.filter(task => task.status === 'in-progress').length}
                </p>
              </div>
              <Play className="h-6 w-6 text-purple-400" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Completed</p>
                <p className="text-xl font-semibold text-green-600">
                  {mockTasks.filter(task => task.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Failed</p>
                <p className="text-xl font-semibold text-red-600">
                  {mockTasks.filter(task => task.status === 'failed').length}
                </p>
              </div>
              <AlertTriangle className="h-6 w-6 text-red-400" />
            </div>
          </div>
        </div>

        {/* Tasks Cards Grid - Scrollable */}
        <div className="max-h-[600px] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pr-2">
            {mockTasks.map((task) => {
              const StatusIcon = getStatusIcon(task.status);
              return (
                <div
                  key={task.id}
                  className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 relative"
                >
                  {/* Play button */}
                  <div className="absolute top-3 right-3">
                    <button 
                      onClick={() => handleRunTask(task.id)}
                      className="p-1 rounded-full bg-gray-100 hover:bg-purple-100 transition-colors group"
                      title="Run task"
                    >
                      <Play className="h-3 w-3 text-gray-600 group-hover:text-purple-600" />
                    </button>
                  </div>

                  {/* Status and Priority */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {StatusIcon}
                      {task.status.replace('-', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2">{task.title}</h3>

                  {/* Description */}
                  <p className="text-gray-600 text-xs mb-3 leading-relaxed line-clamp-2">
                    {task.description}
                  </p>

                  {/* Progress Bar (for in-progress tasks) */}
                  {task.status === 'in-progress' && task.progress !== undefined && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{task.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-purple-500 h-1.5 rounded-full transition-all duration-300" 
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Tools Used - Compact display */}
                  {task.toolsUsed && task.toolsUsed.length > 0 && (
                    <div className="mb-3">
                      <h4 className="text-xs font-medium text-gray-500 mb-1">Tools:</h4>
                      <div className="flex items-center gap-1 flex-wrap">
                        {task.toolsUsed.slice(0, 4).map((tool) => (
                          <div key={tool} className="w-4 h-4 rounded border border-gray-200 flex items-center justify-center bg-white">
                            <img 
                              src={toolLogos[tool.toLowerCase().replace(/\s+/g, '-')]} 
                              alt={tool}
                              className="w-2.5 h-2.5 object-contain"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          </div>
                        ))}
                        {task.toolsUsed.length > 4 && (
                          <span className="text-xs text-gray-400 ml-1">+{task.toolsUsed.length - 4}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Additional Info */}
                  {task.completedTime && (
                    <div className="mt-2 text-xs text-green-600">
                      Completed in {task.completedTime}
                    </div>
                  )}
                  {task.attempts && task.attempts > 1 && (
                    <div className="mt-2 text-xs text-yellow-600">
                      {task.attempts} attempts
                    </div>
                  )}
                  {task.userNotes && (
                    <div className="mt-2 text-xs text-red-600 italic">
                      Note: {task.userNotes}
                    </div>
                  )}

                  {/* Tags - Compact with purple theme */}
                  {task.tags && task.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {task.tags.slice(0, 2).map((tag, index) => (
                        <span key={index} className="px-1.5 py-0.5 bg-purple-50 text-purple-700 text-xs rounded-full">
                          {tag}
                        </span>
                      ))}
                      {task.tags.length > 2 && (
                        <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{task.tags.length - 2} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Create Task Modal */}
        {showCreateTask && (
          <CreateTaskModal
            onClose={() => setShowCreateTask(false)}
            onCreateTask={(taskData: any) => {
              // Handle task creation
              console.log('Creating task:', taskData);
              setShowCreateTask(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

// Create Task Modal Component
interface CreateTaskModalProps {
  onClose: () => void;
  onCreateTask: (taskData: any) => void;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ onClose, onCreateTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedAI, setAssignedAI] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('');
  const [outputFormat, setOutputFormat] = useState('Document');
  const [estimatedTime, setEstimatedTime] = useState('2 hours');
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  // Options for InlineDropdowns
  const priorityOptions = [
    { value: 'low', label: 'Low', icon: <Clock size={12} className="text-green-500" /> },
    { value: 'medium', label: 'Medium', icon: <Clock size={12} className="text-yellow-500" /> },
    { value: 'high', label: 'High', icon: <AlertTriangle size={12} className="text-red-500" /> }
  ];

  const categoryOptions = [
    { value: 'data-analysis', label: 'Data Analysis' },
    { value: 'content-creation', label: 'Content Creation' },
    { value: 'code-review', label: 'Code Review' },
    { value: 'research', label: 'Research' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'customer-support', label: 'Customer Support' }
  ];

  const timeOptions = [
    { value: '30 minutes', label: '30 minutes' },
    { value: '1 hour', label: '1 hour' },
    { value: '2 hours', label: '2 hours' },
    { value: '3 hours', label: '3 hours' },
    { value: '4 hours', label: '4 hours' },
    { value: '1 day', label: '1 day' }
  ];

  // Available tools with logos
  const availableTools = [
    { value: 'slack', label: 'Slack', logo: toolLogos.slack },
    { value: 'notion', label: 'Notion', logo: toolLogos.notion },
    { value: 'github', label: 'GitHub', logo: toolLogos.github },
    { value: 'figma', label: 'Figma', logo: toolLogos.figma },
    { value: 'trello', label: 'Trello', logo: toolLogos.trello },
    { value: 'google-drive', label: 'Google Drive', logo: toolLogos['google-drive'] },
    { value: 'zapier', label: 'Zapier', logo: toolLogos.zapier },
    { value: 'hubspot', label: 'HubSpot', logo: toolLogos.hubspot },
    { value: 'salesforce', label: 'Salesforce', logo: toolLogos.salesforce },
    { value: 'mailchimp', label: 'Mailchimp', logo: toolLogos.mailchimp },
    { value: 'airtable', label: 'Airtable', logo: toolLogos.airtable },
    { value: 'python', label: 'Python', logo: toolLogos.python },
    { value: 'openai', label: 'OpenAI', logo: toolLogos.openai },
    { value: 'microsoft', label: 'Microsoft', logo: toolLogos.microsoft }
  ];

  const toggleTool = (toolValue: string) => {
    setSelectedTools(prev => 
      prev.includes(toolValue) 
        ? prev.filter(t => t !== toolValue)
        : [...prev, toolValue]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const taskData = {
      id: Date.now().toString(),
      title,
      description,
      assignedAI,
      status: 'not-started' as const,
      priority: priority as 'low' | 'medium' | 'high',
      estimatedTime,
      createdAt: new Date().toISOString(),
      outputFormat,
      tags: [category],
      toolsUsed: selectedTools
    };

    onCreateTask(taskData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Modal Header - Compact */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Create New Task</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Task Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Task Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Describe what this task should accomplish..."
              />
            </div>

            {/* AI Assignment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assign to AI Employee
              </label>
              <select
                value={assignedAI}
                onChange={(e) => setAssignedAI(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                required
              >
                <option value="">Select AI Employee</option>
                <option value="Data Analyst AI">Data Analyst AI</option>
                <option value="Content Writer AI">Content Writer AI</option>
                <option value="Code Reviewer AI">Code Reviewer AI</option>
                <option value="Research Assistant AI">Research Assistant AI</option>
                <option value="Marketing AI">Marketing AI</option>
                <option value="Financial Analyst AI">Financial Analyst AI</option>
                <option value="Technical Writer AI">Technical Writer AI</option>
              </select>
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

            {/* Output Format and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Output
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="Document">Document</option>
                  <option value="Spreadsheet">Spreadsheet</option>
                  <option value="Presentation">Presentation</option>
                  <option value="Code">Code</option>
                  <option value="Report">Report</option>
                  <option value="Email">Email</option>
                </select>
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
                className="px-4 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-lg transition-colors"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
