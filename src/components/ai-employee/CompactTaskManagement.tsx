import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Clock,
  PlayCircle,
  CheckCircle,
  XCircle,
  PauseCircle,
  Edit2,
  Calendar,
  MessageCircle,
  X
} from 'lucide-react';
import { InlineDropdown } from '../ui/InlineDropdown';

// Tool logos mapping (same as in Tasks.tsx)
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
  'microsoft': 'https://c.s-microsoft.com/favicon.ico?v2',
  'excel': 'https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg',
  'sql': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',
  'aws': 'https://a0.awsstatic.com/libra-css/images/site/fav/favicon.ico',
  'grammarly': 'https://static.grammarly.com/assets/files/ade8ac72e1f2f59dec2e2e2a7c50e3fe/favicon.ico',
  'security-tools': 'https://cdn-icons-png.flaticon.com/32/2092/2092063.png',
  'postman': 'https://www.postman.com/favicon.ico',
  'tableau': 'https://cdns.tblsft.com/sites/default/files/pages/tableau_rgb_500x104.png',
  'miro': 'https://miro.com/favicon.ico'
};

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
  assignedAI: string;
  outputFormat: string;
  lastUpdated: string;
  userNotes?: string;
  conversationCount: number;
}

// Sample compact tasks data
const sampleCompactTasks: Task[] = [
  {
    id: 'ctask-1',
    title: 'Competitor Analysis Report',
    description: 'Analyze top 5 competitors in the market',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['python', 'notion'],
    estimatedTime: '2 hours',
    createdAt: '2025-01-15',
    lastUpdated: '2025-01-15T14:22:00Z',
    dueDate: '2025-01-18',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'pdf',
    conversationCount: 3
  },
  {
    id: 'ctask-2',
    title: 'Social Media Content',
    description: 'Create content calendar for product launch',
    status: 'completed',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['figma', 'notion'],
    estimatedTime: '3 hours',
    completedTime: '2.5 hours',
    createdAt: '2025-01-12',
    lastUpdated: '2025-01-14T16:45:00Z',
    assignedAI: 'Cy Innovations',
    outputFormat: 'spreadsheet',
    conversationCount: 5
  },
  {
    id: 'ctask-3',
    title: 'Database Migration',
    description: 'Migrate legacy database to new system',
    status: 'not-started',
    priority: 'high',
    category: 'data-processing',
    toolsUsed: ['python', 'sql'],
    estimatedTime: '6 hours',
    createdAt: '2025-01-16',
    lastUpdated: '2025-01-16T09:00:00Z',
    dueDate: '2025-01-22',
    assignedAI: 'Cy Operations',
    outputFormat: 'code',
    conversationCount: 0
  },
  {
    id: 'ctask-4',
    title: 'Customer Survey Analysis',
    description: 'Analyze Q4 customer satisfaction survey results',
    status: 'in-progress',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['python', 'excel'],
    estimatedTime: '4 hours',
    createdAt: '2025-01-14',
    lastUpdated: '2025-01-16T11:30:00Z',
    dueDate: '2025-01-20',
    assignedAI: 'Cy Research',
    outputFormat: 'pdf',
    conversationCount: 2
  },
  {
    id: 'ctask-5',
    title: 'API Documentation',
    description: 'Create comprehensive API documentation for v2.0',
    status: 'not-started',
    priority: 'low',
    category: 'content-creation',
    toolsUsed: ['notion', 'github'],
    estimatedTime: '8 hours',
    createdAt: '2025-01-15',
    lastUpdated: '2025-01-15T16:00:00Z',
    dueDate: '2025-01-25',
    assignedAI: 'Cy Developer',
    outputFormat: 'document',
    conversationCount: 1
  },
  {
    id: 'ctask-6',
    title: 'Email Campaign Setup',
    description: 'Set up automated email sequences for new users',
    status: 'completed',
    priority: 'medium',
    category: 'automation',
    toolsUsed: ['mailchimp', 'zapier'],
    estimatedTime: '2 hours',
    completedTime: '1.5 hours',
    createdAt: '2025-01-13',
    lastUpdated: '2025-01-15T14:45:00Z',
    assignedAI: 'Cy Marketing',
    outputFormat: 'code',
    conversationCount: 4
  },
  {
    id: 'ctask-7',
    title: 'Performance Optimization',
    description: 'Optimize database queries for dashboard loading',
    status: 'in-progress',
    priority: 'high',
    category: 'data-processing',
    toolsUsed: ['python', 'sql'],
    estimatedTime: '5 hours',
    createdAt: '2025-01-16',
    lastUpdated: '2025-01-16T15:20:00Z',
    dueDate: '2025-01-19',
    assignedAI: 'Cy Operations',
    outputFormat: 'code',
    conversationCount: 6
  },
  {
    id: 'ctask-8',
    title: 'Market Research Report',
    description: 'Research emerging trends in AI industry',
    status: 'not-started',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['notion', 'python'],
    estimatedTime: '6 hours',
    createdAt: '2025-01-16',
    lastUpdated: '2025-01-16T10:00:00Z',
    dueDate: '2025-01-23',
    assignedAI: 'Cy Research',
    outputFormat: 'pdf',
    conversationCount: 0
  },
  {
    id: 'ctask-9',
    title: 'User Onboarding Flow',
    description: 'Design and implement new user onboarding experience',
    status: 'completed',
    priority: 'high',
    category: 'content-creation',
    toolsUsed: ['figma', 'notion'],
    estimatedTime: '4 hours',
    completedTime: '4.2 hours',
    createdAt: '2025-01-11',
    lastUpdated: '2025-01-14T12:30:00Z',
    assignedAI: 'Cy UX Designer',
    outputFormat: 'document',
    conversationCount: 8
  },
  {
    id: 'ctask-10',
    title: 'Data Backup Automation',
    description: 'Set up automated daily backup system',
    status: 'in-progress',
    priority: 'high',
    category: 'automation',
    toolsUsed: ['python', 'aws'],
    estimatedTime: '3 hours',
    createdAt: '2025-01-15',
    lastUpdated: '2025-01-16T13:15:00Z',
    dueDate: '2025-01-17',
    assignedAI: 'Cy Operations',
    outputFormat: 'code',
    conversationCount: 3
  },
  {
    id: 'ctask-11',
    title: 'Blog Post Series',
    description: 'Write 5-part series on AI best practices',
    status: 'not-started',
    priority: 'low',
    category: 'content-creation',
    toolsUsed: ['notion', 'grammarly'],
    estimatedTime: '10 hours',
    createdAt: '2025-01-16',
    lastUpdated: '2025-01-16T09:30:00Z',
    dueDate: '2025-01-30',
    assignedAI: 'Cy Content Writer',
    outputFormat: 'document',
    conversationCount: 0
  },
  {
    id: 'ctask-12',
    title: 'Security Audit',
    description: 'Conduct comprehensive security audit of platform',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['security-tools', 'python'],
    estimatedTime: '8 hours',
    completedTime: '7.5 hours',
    createdAt: '2025-01-10',
    lastUpdated: '2025-01-13T17:20:00Z',
    assignedAI: 'Cy Security',
    outputFormat: 'pdf',
    conversationCount: 12
  },
  {
    id: 'ctask-13',
    title: 'Integration Testing',
    description: 'Test all third-party integrations for reliability',
    status: 'in-progress',
    priority: 'medium',
    category: 'integration',
    toolsUsed: ['python', 'postman'],
    estimatedTime: '4 hours',
    createdAt: '2025-01-15',
    lastUpdated: '2025-01-16T14:45:00Z',
    dueDate: '2025-01-21',
    assignedAI: 'Cy QA Engineer',
    outputFormat: 'spreadsheet',
    conversationCount: 5
  },
  {
    id: 'ctask-14',
    title: 'Customer Support Analytics',
    description: 'Analyze support ticket trends and resolution times',
    status: 'not-started',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['python', 'tableau'],
    estimatedTime: '3 hours',
    createdAt: '2025-01-16',
    lastUpdated: '2025-01-16T11:00:00Z',
    dueDate: '2025-01-24',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'pdf',
    conversationCount: 1
  },
  {
    id: 'ctask-15',
    title: 'Mobile App Wireframes',
    description: 'Create wireframes for mobile companion app',
    status: 'completed',
    priority: 'low',
    category: 'content-creation',
    toolsUsed: ['figma', 'miro'],
    estimatedTime: '5 hours',
    completedTime: '5.3 hours',
    createdAt: '2025-01-12',
    lastUpdated: '2025-01-15T16:45:00Z',
    assignedAI: 'Cy UX Designer',
    outputFormat: 'document',
    conversationCount: 7
  }
];

// Compact status configuration
const statusConfig = {
  'not-started': { 
    label: 'Not Started', 
    color: 'bg-gray-100 text-gray-600', 
    icon: Clock,
    borderColor: 'border-gray-200'
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'bg-green-100 text-green-600', 
    icon: PlayCircle,
    borderColor: 'border-green-200'
  },
  'completed': { 
    label: 'Completed', 
    color: 'bg-blue-100 text-blue-600', 
    icon: CheckCircle,
    borderColor: 'border-blue-200'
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
  'low': { label: '●', color: 'text-green-500' },
  'medium': { label: '●', color: 'text-yellow-500' },
  'high': { label: '●', color: 'text-red-500' }
};

// Compact status columns
const statusColumns = [
  { id: 'not-started', label: 'Pending', color: 'bg-gray-50' },
  { id: 'in-progress', label: 'Active', color: 'bg-green-50' },
  { id: 'completed', label: 'Done', color: 'bg-blue-50' }
];

interface CompactTaskManagementProps {
  className?: string;
}

export const CompactTaskManagement: React.FC<CompactTaskManagementProps> = ({ 
  className = '' 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>(sampleCompactTasks);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New task form state
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    category: 'analysis' as Task['category'],
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'pdf',
    estimatedTime: '2 hours',
    dueDate: ''
  });
  
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  // Available tools for selection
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
    { value: 'excel', label: 'Excel', logo: toolLogos.excel },
    { value: 'sql', label: 'SQL', logo: toolLogos.sql },
    { value: 'aws', label: 'AWS', logo: toolLogos.aws },
    { value: 'tableau', label: 'Tableau', logo: toolLogos.tableau }
  ];

  const toggleTool = (toolValue: string) => {
    setSelectedTools(prev => 
      prev.includes(toolValue) 
        ? prev.filter(t => t !== toolValue)
        : [...prev, toolValue]
    );
  };

  // Format date helper
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Filter tasks
  const getFilteredTasks = (status: Task['status']) => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      const matchesStatus = task.status === status;
      
      return matchesSearch && matchesPriority && matchesStatus;
    });
  };

  // Handle title edit
  const handleTitleEdit = (taskId: string, newTitle: string) => {
    if (newTitle.trim()) {
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, title: newTitle.trim(), lastUpdated: new Date().toISOString() }
          : task
      ));
    }
    setEditingTask(null);
  };

  // Handle create task
  const handleCreateTask = () => {
    if (!newTask.title.trim() || !newTask.description.trim()) return;
    
    const task: Task = {
      id: `ctask-${Date.now()}`,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      status: 'not-started',
      priority: newTask.priority,
      category: newTask.category,
      toolsUsed: selectedTools.length > 0 ? selectedTools : ['python', 'notion'], // Use selected tools or defaults
      estimatedTime: newTask.estimatedTime,
      createdAt: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString(),
      dueDate: newTask.dueDate || undefined,
      assignedAI: newTask.assignedAI,
      outputFormat: newTask.outputFormat,
      conversationCount: 0
    };
    
    setTasks(prev => [task, ...prev]);
    setShowCreateModal(false);
    setSelectedTools([]);
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'analysis',
      assignedAI: 'Cy Data Analyst',
      outputFormat: 'pdf',
      estimatedTime: '2 hours',
      dueDate: ''
    });
  };

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'high', label: 'High Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'low', label: 'Low Priority' }
  ];

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Task Management</h3>
          <p className="text-xs text-gray-600">Compact Kanban View</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1 px-2 py-1 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-xs"
        >
          <Plus className="h-3 w-3" />
          New Task
        </button>
      </div>

      {/* Compact Filters */}
      <div className="flex flex-col sm:flex-row gap-1.5">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm placeholder-gray-400 bg-white"
          />
        </div>
        <div className="flex gap-1.5">
          <InlineDropdown
            value={selectedPriority}
            onChange={setSelectedPriority}
            options={priorityOptions}
            placeholder="Priority"
            className="text-xs min-w-24"
          />
        </div>
      </div>

      {/* Compact Kanban Board */}
      <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto">
        {statusColumns.map((column) => {
          const columnTasks = getFilteredTasks(column.id as Task['status']);
          
          return (
            <div 
              key={column.id} 
              className={`${column.color} rounded-lg p-2`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-2 sticky top-0 bg-inherit z-10">
                <h4 className="font-medium text-gray-900 text-xs">{column.label}</h4>
                <span className="bg-white text-gray-600 px-1.5 py-0.5 rounded-full text-xs font-medium">
                  {columnTasks.length}
                </span>
              </div>

              {/* Compact Task Cards - Scrollable */}
              <div className="space-y-1.5 max-h-80 overflow-y-auto">
                {columnTasks.map((task) => {
                  
                  return (
                    <div
                      key={task.id}
                      className={`bg-white rounded-md border ${statusConfig[task.status].borderColor} p-2 hover:shadow-sm transition-all duration-200 relative cursor-move group`}
                    >
                      {/* Compact Priority Badge */}
                      <div className="absolute top-1 right-1">
                        <span className={`${priorityConfig[task.priority].color} text-xs`}>
                          {priorityConfig[task.priority].label}
                        </span>
                      </div>

                      {/* Compact Title */}
                      <div className="mb-1.5 pr-3">
                        {editingTask === task.id ? (
                          <input
                            type="text"
                            defaultValue={task.title}
                            onBlur={(e) => handleTitleEdit(task.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleTitleEdit(task.id, e.currentTarget.value);
                              }
                              if (e.key === 'Escape') {
                                setEditingTask(null);
                              }
                            }}
                            className="w-full text-xs font-medium text-gray-900 border border-gray-300 outline-none bg-gray-50 px-1 py-0.5 rounded focus:ring-1 focus:ring-green-500"
                            autoFocus
                          />
                        ) : (
                          <div className="relative">
                            <h4 
                              className="text-xs font-medium text-gray-900 mb-0.5 line-clamp-2 cursor-pointer hover:text-green-600 transition-colors"
                              onClick={() => setEditingTask(task.id)}
                            >
                              {task.title}
                            </h4>
                            <Edit2 className="absolute top-0 right-0 h-2.5 w-2.5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                          </div>
                        )}
                      </div>

                      {/* Compact Description */}
                      <p className="text-gray-600 text-xs mb-1.5 leading-tight line-clamp-2">
                        {task.description}
                      </p>

                      {/* Compact Task Info */}
                      <div className="space-y-0.5 mb-1.5">
                        {/* Assigned AI */}
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <span className="font-medium text-gray-500">AI:</span>
                          <span className="text-green-600 font-medium text-xs truncate">{task.assignedAI}</span>
                        </div>
                        
                        {/* Tools Used */}
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <span className="font-medium text-gray-500">Tools:</span>
                          <div className="flex items-center gap-1">
                            {task.toolsUsed.slice(0, 3).map((tool) => (
                              <div key={tool} className="w-5 h-5 rounded border border-gray-200 flex items-center justify-center bg-white">
                                <img 
                                  src={toolLogos[tool] || toolLogos['python']} // fallback to python icon
                                  alt={tool}
                                  className="w-4 h-4 object-contain"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    const parent = target.parentElement;
                                    if (parent) {
                                      parent.innerHTML = `<span class="text-xs font-bold text-gray-600">${tool.substring(0, 1).toUpperCase()}</span>`;
                                    }
                                  }}
                                />
                              </div>
                            ))}
                            {task.toolsUsed.length > 3 && (
                              <span className="text-xs text-gray-400 ml-1">+{task.toolsUsed.length - 3}</span>
                            )}
                          </div>
                        </div>
                        
                        {/* Due Date */}
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Calendar className="h-2.5 w-2.5 text-gray-400" />
                            <span className={new Date(task.dueDate) < new Date() ? 'text-red-600 font-medium' : ''}>
                              {formatDate(task.dueDate)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Compact Bottom Info */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {task.estimatedTime}
                        </span>
                        {task.conversationCount > 0 && (
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-2.5 w-2.5" />
                            {task.conversationCount}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Empty State */}
                {columnTasks.length === 0 && (
                  <div className="text-center py-4 text-xs text-gray-400">
                    No {column.label.toLowerCase()} tasks
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Stats Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            Pending: {getFilteredTasks('not-started').length}
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            Active: {getFilteredTasks('in-progress').length}
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            Done: {getFilteredTasks('completed').length}
          </span>
        </div>
        <button 
          onClick={() => window.open('/task-management', '_blank')}
          className="text-xs text-green-600 hover:text-green-700 font-medium"
        >
          View Full Dashboard →
        </button>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Create New Task</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4 max-h-[calc(90vh-120px)] overflow-y-auto">
              {/* Task Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter task title..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>

              {/* Task Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  placeholder="Describe what this task should accomplish..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none resize-none"
                />
              </div>

              {/* Task Details Row 1 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <InlineDropdown
                    value={newTask.priority}
                    onChange={(value) => setNewTask(prev => ({ ...prev, priority: value as Task['priority'] }))}
                    options={[
                      { value: 'high', label: 'High Priority' },
                      { value: 'medium', label: 'Medium Priority' },
                      { value: 'low', label: 'Low Priority' }
                    ]}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <InlineDropdown
                    value={newTask.category}
                    onChange={(value) => setNewTask(prev => ({ ...prev, category: value as Task['category'] }))}
                    options={[
                      { value: 'analysis', label: 'Analysis' },
                      { value: 'content-creation', label: 'Content Creation' },
                      { value: 'data-processing', label: 'Data Processing' },
                      { value: 'integration', label: 'Integration' },
                      { value: 'automation', label: 'Automation' }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Task Details Row 2 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned AI
                  </label>
                  <InlineDropdown
                    value={newTask.assignedAI}
                    onChange={(value) => setNewTask(prev => ({ ...prev, assignedAI: value }))}
                    options={[
                      { value: 'Cy Data Analyst', label: 'Cy Data Analyst' },
                      { value: 'Cy Operations', label: 'Cy Operations' },
                      { value: 'Cy Research', label: 'Cy Research' },
                      { value: 'Cy Marketing', label: 'Cy Marketing' },
                      { value: 'Cy Developer', label: 'Cy Developer' },
                      { value: 'Cy UX Designer', label: 'Cy UX Designer' },
                      { value: 'Cy Content Writer', label: 'Cy Content Writer' }
                    ]}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Output Format
                  </label>
                  <InlineDropdown
                    value={newTask.outputFormat}
                    onChange={(value) => setNewTask(prev => ({ ...prev, outputFormat: value }))}
                    options={[
                      { value: 'pdf', label: 'PDF Document' },
                      { value: 'spreadsheet', label: 'Spreadsheet' },
                      { value: 'document', label: 'Text Document' },
                      { value: 'code', label: 'Code' },
                      { value: 'presentation', label: 'Presentation' }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Task Details Row 3 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Time
                  </label>
                  <InlineDropdown
                    value={newTask.estimatedTime}
                    onChange={(value) => setNewTask(prev => ({ ...prev, estimatedTime: value }))}
                    options={[
                      { value: '1 hour', label: '1 hour' },
                      { value: '2 hours', label: '2 hours' },
                      { value: '3 hours', label: '3 hours' },
                      { value: '4 hours', label: '4 hours' },
                      { value: '6 hours', label: '6 hours' },
                      { value: '8 hours', label: '8 hours' },
                      { value: '1 day', label: '1 day' },
                      { value: '2 days', label: '2 days' }
                    ]}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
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
                          ? 'border-green-300 bg-green-50 text-green-700'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="w-6 h-6 rounded border border-gray-200 flex items-center justify-center bg-white flex-shrink-0">
                        <img 
                          src={tool.logo} 
                          alt={tool.label}
                          className="w-5 h-5 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = `<span class="text-sm font-bold text-gray-600">${tool.label.substring(0, 2).toUpperCase()}</span>`;
                            }
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium">{tool.label}</span>
                      {selectedTools.includes(tool.value) && (
                        <CheckCircle size={14} className="ml-auto text-green-600" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTask}
                disabled={!newTask.title.trim() || !newTask.description.trim()}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompactTaskManagement;
