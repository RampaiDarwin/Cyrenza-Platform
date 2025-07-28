import React, { useState } from 'react';
import { InlineDropdown } from '../components/InlineDropdown';
import { 
  Search, 
  Plus, 
  Calendar, 
  Clock, 
  Play, 
  CheckCircle, 
  XCircle, 
  PlayCircle, 
  PauseCircle,
  Edit2,
  Copy,
  Archive,
  MoreHorizontal,
  User,
  FileText,
  Flag
} from 'lucide-react';

// AI Employees available for task assignment
const aiEmployees = [
  'Alex (Content Creator)',
  'Maya (Data Analyst)', 
  'Jordan (Automation Specialist)',
  'Sam (Research Assistant)',
  'Taylor (Social Media Manager)'
];

// Output formats available for tasks
const outputFormats = [
  { value: 'document', label: 'Document', icon: '📄' },
  { value: 'spreadsheet', label: 'Spreadsheet', icon: '📊' },
  { value: 'presentation', label: 'Presentation', icon: '📈' },
  { value: 'report', label: 'Report', icon: '📋' },
  { value: 'video', label: 'Video', icon: '🎥' },
  { value: 'image', label: 'Image', icon: '🖼️' },
  { value: 'code', label: 'Code', icon: '💻' },
  { value: 'api-response', label: 'API Response', icon: '🔗' }
];

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  assignedAI: string;
  outputFormat: string;
  createdAt: string;
  lastUpdated: string;
  dueDate?: string;
  conversationId?: string;
  userNotes?: string;
}

// Sample task data with new AI-focused structure
const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Market Research Analysis',
    description: 'Analyze competitor pricing strategies and market positioning for Q4 planning',
    status: 'in-progress',
    priority: 'high',
    assignedAI: 'Maya (Data Analyst)',
    outputFormat: 'report',
    createdAt: '2025-01-15T10:30:00Z',
    lastUpdated: '2025-01-15T14:22:00Z',
    dueDate: '2025-01-18T17:00:00Z',
    conversationId: 'conv-123',
    userNotes: 'Focus on SaaS companies with similar pricing models'
  },
  {
    id: 'task-2',
    title: 'Social Media Content Calendar',
    description: 'Create 2-week content calendar for product launch campaign',
    status: 'completed',
    priority: 'medium',
    assignedAI: 'Taylor (Social Media Manager)',
    outputFormat: 'spreadsheet',
    createdAt: '2025-01-12T09:15:00Z',
    lastUpdated: '2025-01-14T16:45:00Z',
    conversationId: 'conv-124'
  },
  {
    id: 'task-3',
    title: 'Customer Onboarding Automation',
    description: 'Set up automated email sequences for new user onboarding',
    status: 'todo',
    priority: 'high',
    assignedAI: 'Jordan (Automation Specialist)',
    outputFormat: 'code',
    createdAt: '2025-01-14T11:20:00Z',
    lastUpdated: '2025-01-15T08:30:00Z',
    dueDate: '2025-01-20T12:00:00Z'
  },
  {
    id: 'task-4',
    title: 'Product Demo Video',
    description: 'Create engaging product demo video for landing page',
    status: 'in-progress',
    priority: 'medium',
    assignedAI: 'Alex (Content Creator)',
    outputFormat: 'video',
    createdAt: '2025-01-13T14:00:00Z',
    lastUpdated: '2025-01-15T10:15:00Z',
    conversationId: 'conv-125',
    userNotes: 'Keep under 2 minutes, highlight key features'
  },
  {
    id: 'task-5',
    title: 'Competitive Feature Analysis',
    description: 'Research and document competitor feature sets and gaps',
    status: 'todo',
    priority: 'low',
    assignedAI: 'Sam (Research Assistant)',
    outputFormat: 'document',
    createdAt: '2025-01-15T08:45:00Z',
    lastUpdated: '2025-01-15T08:45:00Z'
  }
];

// Priority configuration
const priorityConfig = {
  low: { label: 'Low', color: 'bg-gray-100 text-gray-700', icon: '⚪' },
  medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700', icon: '🔵' },
  high: { label: 'High', color: 'bg-red-100 text-red-700', icon: '🔴' }
};

// Status columns for Kanban board
const statusColumns = [
  { id: 'todo', label: 'To-Do', color: 'bg-gray-50' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-blue-50' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50' }
];

export const TaskManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAI, setSelectedAI] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [editingTask, setEditingTask] = useState<string | null>(null);

  // Helper functions
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Filter tasks by status for Kanban columns
  const getFilteredTasks = (status: Task['status']) => {
    return sampleTasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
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

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Task Management Dashboard</h2>
          <p className="text-sm text-gray-600">Modular per AI Agent - Kanban Style</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm">
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
          />
        </div>
        <div className="flex gap-2">
          <InlineDropdown
            value={selectedAI}
            onChange={setSelectedAI}
            options={aiOptions}
            placeholder="Filter by AI"
            className="text-sm"
          />
          <InlineDropdown
            value={selectedPriority}
            onChange={setSelectedPriority}
            options={priorityOptions}
            placeholder="Filter by Priority"
            className="text-sm"
          />
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {statusColumns.map((column) => {
          const columnTasks = getFilteredTasks(column.id as Task['status']);
          
          return (
            <div key={column.id} className={`${column.color} rounded-lg p-4 min-h-96`}>
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">{column.label}</h3>
                <span className="bg-white text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                  {columnTasks.length}
                </span>
              </div>

              {/* Task Cards */}
              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <div key={task.id} className="bg-white rounded-md border border-gray-200 p-3 hover:shadow-md transition-shadow">
                    {/* Task Header */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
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
                            className="w-full text-sm font-medium text-gray-900 border-none outline-none bg-gray-50 px-1 py-0.5 rounded"
                            autoFocus
                          />
                        ) : (
                          <h4 
                            className="text-sm font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                            onClick={() => setEditingTask(task.id)}
                          >
                            {task.title}
                          </h4>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityConfig[task.priority].color}`}>
                          {priorityConfig[task.priority].icon} {priorityConfig[task.priority].label}
                        </span>
                        <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                          <MoreHorizontal className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Task Details */}
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3" />
                        <span>{task.assignedAI}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <FileText className="h-3 w-3" />
                        <span>{outputFormats.find(f => f.value === task.outputFormat)?.icon} {outputFormats.find(f => f.value === task.outputFormat)?.label}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        <span>Updated {formatRelativeTime(task.lastUpdated)}</span>
                      </div>
                      
                      {task.dueDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3" />
                          <span>Due {formatDate(task.dueDate)}</span>
                        </div>
                      )}
                    </div>

                    {/* User Notes */}
                    {task.userNotes && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                        <span className="text-yellow-800">{task.userNotes}</span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleTaskAction('edit', task.id)}
                          className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors"
                          title="Edit task"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button 
                          onClick={() => handleTaskAction('duplicate', task.id)}
                          className="p-1 text-gray-400 hover:text-green-600 rounded transition-colors"
                          title="Duplicate task"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button 
                          onClick={() => handleTaskAction('archive', task.id)}
                          className="p-1 text-gray-400 hover:text-yellow-600 rounded transition-colors"
                          title="Archive task"
                        >
                          <Archive className="h-3 w-3" />
                        </button>
                      </div>
                      
                      {task.conversationId && (
                        <button 
                          onClick={() => handleTaskAction('viewConversation', task.conversationId!)}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                        >
                          View Thread
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-xs">No tasks in {column.label.toLowerCase()}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
