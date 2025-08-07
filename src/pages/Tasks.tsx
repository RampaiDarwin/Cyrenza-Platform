import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateTaskModal as NewCreateTaskModal } from '../components/ui/CreateTaskModal';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  FileText, 
  Plus, 
  X, 
  XCircle,
  Pause
} from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

// Tool logos mapping
const toolLogos: Record<string, string> = {
  'slack': 'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png',
  'notion': 'https://www.notion.so/images/favicon.ico',
  'github': 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
  'figma': 'https://static.figma.com/app/icon/1/favicon.png',
  'trello': 'https://a.trellocdn.com/prgb/dist/images/ios/apple-touch-icon-152x152-precomposed.94a96084c16b0dc41aa0.png',
  'google-drive': 'https://ssl.gstatic.com/docs/doclist/images/drive_2022q3_32dp.png',
  'zapier': 'https://cdn.zapier.com/storage/photos/9c233dcf6844d493075e2a47f4060c71.png',
  'hubspot': 'https://www.hubspot.com/favicon.ico',
  'salesforce': 'https://c1.sfdcstatic.com/etc.clientlibs/sfdc-aem-master/clientlibs_base/img/favicon.ico',
  'mailchimp': 'https://login.mailchimp.com/favicon.ico',
  'airtable': 'https://static.airtable.com/images/favicon/favicon-32x32.png',
  'python': 'https://www.python.org/static/favicon.ico',
  'openai': 'https://openai.com/favicon.ico',
  'microsoft': 'https://c.s-microsoft.com/favicon.ico?v2'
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
        return <Play className="h-4 w-4 text-gray-600" />;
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
        return 'bg-gray-100 text-gray-700';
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
                <p className="text-xl font-semibold text-gray-800">
                  {mockTasks.filter(task => task.status === 'in-progress').length}
                </p>
              </div>
              <Play className="h-6 w-6 text-gray-400" />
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
                      className="p-1 rounded-full bg-gray-100 hover:bg-green-100 transition-colors group"
                      title="Run task"
                    >
                      <Play className="h-3 w-3 text-gray-600 group-hover:text-green-600" />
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
                          className="bg-green-500 h-1.5 rounded-full transition-all duration-300" 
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

                  {/* Tags - Neutral with subtle styling */}
                  {task.tags && task.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {task.tags.slice(0, 2).map((tag, index) => (
                        <span key={index} className="px-1.5 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full">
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
        <NewCreateTaskModal
          isOpen={showCreateTask}
          onClose={() => setShowCreateTask(false)}
          onCreateTask={(taskData: any) => {
            // Handle task creation
            console.log('Creating task:', taskData);
            setShowCreateTask(false);
          }}
        />
      </div>
    </div>
  );
};

