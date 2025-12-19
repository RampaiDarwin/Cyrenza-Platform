import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { InlineDropdown } from '@/components/ui/InlineDropdown';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';
import { useAIEmployeesStore } from '@/store';
import { useTaskManagement } from '@/store/taskManagement';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';
import { sampleTasks, type Task, type PromptHistoryEntry } from '@/data/sampleTasks';
import { 
  Search, 
  Plus, 
  Clock, 
  Play, 
  Archive, 
  Copy, 
  MessageCircle,
  History,
  X,
  Send,
  PlayCircle,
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
  ChevronDown,
  Trash2
} from 'lucide-react';

// Task tool logos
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

// Output formats available for tasks
const outputFormats = [
  { value: 'text', label: 'Text (.txt)', icon: FileText, logoUrl: null },
  { value: 'pdf', label: 'PDF', icon: FileText, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/pdf.svg' },
  { value: 'docx', label: 'Word Document (.docx)', icon: FileText, logoUrl: 'https://img.icons8.com/color/48/microsoft-word-2019.png' },
  { value: 'slides', label: 'PowerPoint (.pptx)', icon: FileText, logoUrl: 'https://img.icons8.com/color/48/microsoft-powerpoint-2019.png' },
  { value: 'spreadsheet', label: 'Excel (.xlsx)', icon: FileText, logoUrl: 'https://img.icons8.com/color/48/microsoft-excel-2019.png' },
  { value: 'presentation', label: 'Presentation', icon: FileText, logoUrl: 'https://img.icons8.com/color/48/microsoft-powerpoint-2019.png' },
  { value: 'report', label: 'Report', icon: Clipboard, logoUrl: null },
  { value: 'video', label: 'Video (.mp4)', icon: Video, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/video.svg' },
  { value: 'image', label: 'Image (.png/.jpg)', icon: Image, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/image.svg' },
  { value: 'code', label: 'Source Code', icon: Code2, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/source.svg' },
  { value: 'markdown', label: 'Markdown (.md)', icon: FileText, logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/markdown/markdown-original.svg' },
  { value: 'json', label: 'JSON', icon: FileText, logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/json/json-original.svg' },
  { value: 'yaml', label: 'YAML', icon: FileText, logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/yaml/yaml-original.svg' },
  { value: 'csv', label: 'CSV', icon: FileText, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/csv.svg' },
  { value: 'xml', label: 'XML', icon: Code2, logoUrl: 'https://cdn.jsdelivr.net/gh/file-icons/icons@master/svg/xml.svg' },
  { value: 'html', label: 'HTML', icon: Code2, logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
  { value: 'api-response', label: 'API Response', icon: Link, logoUrl: null },
  { value: 'email', label: 'Email', icon: Mail, logoUrl: null },
  { value: 'document', label: 'Document', icon: File, logoUrl: null }
];

// Status configuration matching Employee Workspace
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

// Priority configuration matching Employee Workspace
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

export const TaskManagement: React.FC = () => {
  const { employees } = useAIEmployeesStore();
  const { addTask } = useTaskManagement();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  
  // Conversation modal state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showConversationModal, setShowConversationModal] = useState(false);
  const [showPromptHistory, setShowPromptHistory] = useState(false);
  const [newPrompt, setNewPrompt] = useState('');
  
  // Create task modal state
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);

  // Handle URL parameters for run/rerun actions
  useEffect(() => {
    const taskId = searchParams.get('taskId');
    const action = searchParams.get('action');
    
    if (taskId && (action === 'run' || action === 'rerun')) {
      console.log(`${action === 'rerun' ? 'Rerunning' : 'Running'} task:`, taskId);
      
      // Find the task in our tasks array
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        // Redirect to AI Employees TaskViewPanel for live execution
        navigate(`/ai-employees?taskId=${taskId}&taskTitle=${encodeURIComponent(task.title)}&${action === 'rerun' ? 'rerun=true&' : ''}view=task-execution`, { replace: true });
      } else {
        console.warn('Task not found:', taskId);
        // Clear the URL parameters if task not found
        navigate('/task-management', { replace: true });
      }
    }
  }, [searchParams, tasks, navigate]);

  // Create employee options for dropdown
  const employeeOptions = [
    { value: 'all', label: 'All Employees' },
    ...employees.map(emp => ({
      value: emp.id,
      label: emp.name
    }))
  ];

  // Advanced task functions from TaskDashboard
  const cloneTask = (task: Task) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      title: `${task.title} (Clone)`,
      status: 'not-started',
      createdAt: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString(),
      userNotes: `Cloned from: ${task.title}`,
      promptHistory: []
    };
    setTasks(prev => [...prev, newTask]);
  };

  const archiveTask = (taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              archived: true,
              archivedDate: new Date().toISOString(),
              userNotes: (task.userNotes ? task.userNotes + '\n' : '') + `Archived on ${new Date().toLocaleDateString()}`
            }
          : task
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  const viewConversationHistory = (task: Task) => {
    console.log('View conversation history for task:', task.title);
    alert(`Conversation History for: ${task.title}\n\nThis would show the conversation thread and prompt history related to this task.`);
  };

  // Conversation handlers
  const handleOpenConversation = (task: Task) => {
    setSelectedTask(task);
    setShowConversationModal(true);
    setShowPromptHistory(false);
  };

  const handleCloseConversation = () => {
    setShowConversationModal(false);
    setSelectedTask(null);
    setShowPromptHistory(false);
    setNewPrompt('');
  };

  const handleCreateTask = (taskData: any) => {
    const newTask: Task = {
      ...taskData,
      conversationCount: 0,
      promptHistory: [],
      tags: taskData.tags || [taskData.category].filter(Boolean)
    };
    
    setTasks(prevTasks => [newTask, ...prevTasks]);
    setShowCreateTaskModal(false);
  };

  const handleSendPrompt = () => {
    if (!newPrompt.trim() || !selectedTask) return;

    const newEntry: PromptHistoryEntry = {
      id: `prompt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userPrompt: newPrompt,
      aiResponse: 'AI response simulation for: ' + newPrompt,
      aiEmployee: selectedTask.assignedAI,
      context: selectedTask.title,
      executionTime: Math.floor(Math.random() * 5000) + 1000,
      status: 'success'
    };

    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === selectedTask.id 
          ? { 
              ...task, 
              promptHistory: [...task.promptHistory, newEntry],
              conversationCount: task.conversationCount + 1,
              lastConversationAt: new Date().toISOString()
            }
          : task
      )
    );

    setNewPrompt('');
  };

  // Helper functions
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
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      const matchesStatus = task.status === status;
      const notArchived = !task.archived;
      
      // Employee filtering from TaskDashboard functionality
      const matchesEmployee = selectedEmployeeId === 'all' || 
        employees.some(emp => emp.name === task.assignedAI && emp.id === selectedEmployeeId);
      
      return matchesSearch && matchesPriority && matchesStatus && notArchived && matchesEmployee;
    });
  };

  // Filter archived tasks
  const getArchivedTasks = () => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      const isArchived = task.archived;
      
      // Employee filtering from TaskDashboard functionality
      const matchesEmployee = selectedEmployeeId === 'all' || 
        employees.some(emp => emp.name === task.assignedAI && emp.id === selectedEmployeeId);
      
      return matchesSearch && matchesPriority && isArchived && matchesEmployee;
    });
  };

  // Task management functions
  const handleTaskAction = (action: string, taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    switch (action) {
      case 'duplicate':
        cloneTask(task);
        break;
      case 'clone':
        cloneTask(task);
        break;
      case 'archive':
        archiveTask(taskId);
        break;
      case 'delete':
        deleteTask(taskId);
        break;
      case 'history':
        viewConversationHistory(task);
        break;
      case 'run':
        // Add task to global store and navigate to AI Employees TaskViewPanel for live execution
        console.log('Running task:', taskId);
        // Convert TaskManagement task to global store format
        const globalTask = {
          title: task.title,
          description: task.description || '',
          status: 'pending' as const,
          priority: task.priority,
          level: 1,
          dependencies: [],
          subtasks: [],
          assignedEmployeeId: task.assignedAI,
          outputFormat: 'text' as const,
          userNotes: task.userNotes,
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined
        };
        const newTaskId = addTask(globalTask);
        navigate(`/ai-employees?taskId=${newTaskId}&taskTitle=${encodeURIComponent(task.title)}&view=task-execution`);
        break;
      case 'rerun':
        // Add task to global store and navigate to AI Employees TaskViewPanel for live rerun execution
        console.log('Rerunning task:', taskId);
        // Convert TaskManagement task to global store format
        const globalRerunTask = {
          title: task.title,
          description: task.description || '',
          status: 'pending' as const,
          priority: task.priority,
          level: 1,
          dependencies: [],
          subtasks: [],
          assignedEmployeeId: task.assignedAI,
          outputFormat: 'pdf' as const,
          userNotes: task.userNotes,
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined
        };
        const newRerunTaskId = addTask(globalRerunTask);
        navigate(`/ai-employees?taskId=${newRerunTaskId}&taskTitle=${encodeURIComponent(task.title)}&rerun=true&view=task-execution`);
        break;
      case 'unarchive':
        setTasks(prev => prev.map(task => 
          task.id === taskId 
            ? { ...task, archived: false, archivedDate: undefined }
            : task
        ));
        break;
    }
  };

  // Drag and drop functions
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
      setTasks(prev => prev.map(task => 
        task.id === draggedTask 
          ? { 
              ...task, 
              status: newStatus, 
              lastUpdated: new Date().toISOString(),
              completedTime: newStatus === 'completed' ? new Date().toISOString() : task.completedTime
            }
          : task
      ));
      setDraggedTask(null);
    }
  };

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'high', label: 'High Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'low', label: 'Low Priority' }
  ];

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="heading-quaternary text-gray-900">
            {selectedEmployeeId === 'all' ? 'Task Management Dashboard' :
             employees.find(emp => emp.id === selectedEmployeeId)?.name + ' - Task Management' || 'Task Management Dashboard'}
          </h2>
          <p className="text-caption text-gray-600">
            {selectedEmployeeId === 'all' ? 'Modular per AI Agent - Kanban Style' :
             employees.find(emp => emp.id === selectedEmployeeId)?.role + ' • ' + employees.find(emp => emp.id === selectedEmployeeId)?.department || 'Modular per AI Agent - Kanban Style'}
          </p>
        </div>
        <button 
          onClick={() => setShowCreateTaskModal(true)}
          className="flex items-center gap-1 px-2.5 py-1 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-xs"
        >
          <Plus className="h-3 w-3" />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-1 focus:ring-gray-900 focus:border-transparent text-xs"
          />
        </div>
        <div className="flex gap-1.5">
          <InlineDropdown
            value={selectedEmployeeId}
            onChange={setSelectedEmployeeId}
            options={employeeOptions}
            placeholder="Select Employee"
            className="text-xs min-w-32"
          />
          <InlineDropdown
            value={selectedPriority}
            onChange={setSelectedPriority}
            options={priorityOptions}
            placeholder="Filter by Priority"
            className="text-xs"
          />
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {statusColumns.map((column) => {
          const columnTasks = getFilteredTasks(column.id as Task['status']);
          
          return (
            <div 
              key={column.id} 
              className={`${column.color} rounded-lg p-3 min-h-80`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id as Task['status'])}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-label text-gray-900">{column.label}</h3>
                <span className="bg-white text-gray-600 px-1.5 py-0.5 rounded-full text-xs font-medium">
                  {columnTasks.length}
                </span>
              </div>

              {/* Task Cards */}
              <div className="space-y-2">
                {columnTasks.map((task) => {
                  const StatusIcon = statusConfig[task.status].icon;
                  const outputFormat = outputFormats.find(f => f.value === task.outputFormat);
                  
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className={`bg-white rounded-md border ${statusConfig[task.status].borderColor} p-2.5 hover:shadow-md transition-all duration-200 relative cursor-move ${
                        draggedTask === task.id ? 'opacity-50' : ''
                      }`}
                    >
                      {/* Drag Handle */}
                      <div className="absolute top-1.5 left-1.5">
                        <GripVertical className="h-2.5 w-2.5 text-gray-400" />
                      </div>

                      {/* Priority Badge */}
                      <div className="absolute top-2 right-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityConfig[task.priority].color}`}>
                          {priorityConfig[task.priority].label}
                        </span>
                      </div>

                      {/* Task Content */}
                      <div className="mb-2 ml-4">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <StatusIcon size={12} className={statusConfig[task.status].color.split(' ')[1]} />
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${statusConfig[task.status].color}`}>
                            {statusConfig[task.status].label}
                          </span>
                        </div>
                        
                        <h3 className="text-label text-gray-900 mb-1 line-clamp-2">
                          {task.title}
                        </h3>
                        <p className="text-caption text-gray-600 mb-2 leading-tight line-clamp-2">
                          {task.description}
                        </p>

                        {/* Task Details */}
                        <div className="space-y-1 text-xs text-gray-600">
                          <div className="flex items-center gap-1.5">
                            <img src={cyrenzaLogo} alt="Cyrenza" className="h-2.5 w-2.5 object-contain" />
                            <span className="font-medium">Assigned:</span>
                            <span className="text-blue-600 font-medium">{task.assignedAI}</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <FileText className="h-2.5 w-2.5 text-gray-400" />
                            <span className="font-medium">Output:</span>
                            <span className="flex items-center gap-1">
                              {outputFormat?.logoUrl ? (
                                <img 
                                  src={outputFormat.logoUrl} 
                                  alt={`${outputFormat.label} logo`}
                                  className="w-2.5 h-2.5 object-contain"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                outputFormat?.icon && <outputFormat.icon className="h-2.5 w-2.5" />
                              )}
                              {outputFormat?.label}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-2.5 w-2.5 text-gray-400" />
                            <span className="font-medium">Updated:</span>
                            <span>{formatRelativeTime(task.lastUpdated)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Tools Used */}
                      <div className="mb-2 ml-4">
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

                      {/* Task Actions */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-gray-100 ml-4">
                        <div className="flex gap-0.5">
                          <button
                            onClick={() => cloneTask(task)}
                            className="p-0.5 text-gray-400 hover:text-gray-600 rounded transition-colors"
                            title="Clone task"
                          >
                            <Copy className="h-2.5 w-2.5" />
                          </button>
                          <button
                            onClick={() => archiveTask(task.id)}
                            className="p-0.5 text-gray-400 hover:text-orange-600 rounded transition-colors"
                            title="Archive task"
                          >
                            <Archive className="h-2.5 w-2.5" />
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-0.5 text-gray-400 hover:text-red-600 rounded transition-colors"
                            title="Delete task"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                          <button
                            onClick={() => handleOpenConversation(task)}
                            className="p-0.5 text-gray-400 hover:text-purple-600 rounded transition-colors"
                            title={`View conversation (${task.conversationCount} messages)`}
                          >
                            <MessageCircle className="h-2.5 w-2.5" />
                          </button>
                        </div>
                        
                        {/* Run/Rerun button based on task status */}
                        {task.status === 'not-started' ? (
                          <button
                            onClick={() => handleTaskAction('run', task.id)}
                            className="flex items-center gap-0.5 px-1.5 py-0.5 text-xs text-green-600 hover:text-green-800 hover:bg-green-50 rounded transition-colors"
                            title="Run Task"
                          >
                            <Play size={8} />
                            Run
                          </button>
                        ) : (
                          <button
                            onClick={() => handleTaskAction('rerun', task.id)}
                            className="flex items-center gap-0.5 px-1.5 py-0.5 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                            title="Re-run Task"
                          >
                            <Play size={8} />
                            Re-run
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {columnTasks.length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    <div className="text-xs">No tasks in {column.label.toLowerCase()}</div>
                    <div className="text-xs mt-0.5 opacity-75">Drag tasks here or create new ones</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Archived Tasks Section */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Archive className="h-4 w-4 text-gray-600" />
            <h3 className="text-base font-medium text-gray-900">Archived Tasks</h3>
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              {getArchivedTasks().length}
            </span>
          </div>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center gap-1 px-2 py-1 text-gray-600 hover:text-gray-900 transition-colors text-sm"
          >
            {showArchived ? 'Hide' : 'Show'} Archived
            <ChevronDown className={`h-4 w-4 transform transition-transform ${showArchived ? 'rotate-180' : 'rotate-0'}`} />
          </button>
        </div>

        {showArchived && (
          <div className="space-y-3">
            {getArchivedTasks().length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Archive className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <div className="text-sm">No archived tasks</div>
                <div className="text-xs mt-1 opacity-75">Archived tasks will appear here</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getArchivedTasks().map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3 opacity-75"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm leading-tight">
                          {task.title}
                        </h4>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={() => handleTaskAction('unarchive', task.id)}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Unarchive task"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Conversation Modal */}
      {showConversationModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white shadow-xl max-w-3xl w-full max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-2 py-1.5 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                {showPromptHistory ? (
                  <History className="h-4 w-4 text-indigo-600" />
                ) : (
                  <MessageCircle className="h-4 w-4 text-purple-600" />
                )}
                <h2 className="text-sm font-semibold text-gray-900">
                  {showPromptHistory ? 'Prompt History' : 'Conversation'}
                </h2>
                <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-full">
                  {selectedTask.title.length > 30 ? selectedTask.title.substring(0, 30) + '...' : selectedTask.title}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowPromptHistory(!showPromptHistory)}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    showPromptHistory 
                      ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {showPromptHistory ? <MessageCircle className="h-3 w-3" /> : <History className="h-3 w-3" />}
                </button>
                <button
                  onClick={handleCloseConversation}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              {showPromptHistory ? (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {selectedTask.promptHistory.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-10 h-10 mx-auto mb-2 flex items-center justify-center">
                          <History className="h-5 w-5 text-gray-300" />
                        </div>
                        <div className="text-xs text-gray-400 font-normal tracking-tight">No history yet</div>
                      </div>
                    ) : (
                      selectedTask.promptHistory.map((entry) => (
                        <div key={entry.id} className="bg-gray-50 rounded-md p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500 font-mono">
                                {new Date(entry.timestamp).toLocaleString('en-US', { 
                                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                })}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                                entry.status === 'success' ? 'bg-green-100 text-green-700' :
                                entry.status === 'error' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {entry.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <span className="font-medium">{entry.aiEmployee}</span>
                              <span>•</span>
                              <span>{entry.executionTime}ms</span>
                            </div>
                          </div>
                          
                          <div className="bg-purple-50 border-l-2 border-purple-300 pl-2 py-1">
                            <div className="text-xs font-medium text-purple-700 mb-0.5">Prompt:</div>
                            <div className="text-xs text-purple-900 leading-relaxed">{entry.userPrompt}</div>
                          </div>
                          
                          <div className="bg-green-50 border-l-2 border-green-300 pl-2 py-1">
                            <div className="text-xs font-medium text-green-700 mb-0.5">Response:</div>
                            <div className="text-xs text-green-900 leading-relaxed">
                              {entry.aiResponse.length > 150 
                                ? entry.aiResponse.substring(0, 150) + '...' 
                                : entry.aiResponse
                              }
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    <div className="text-center py-2 border-b border-gray-200">
                      <h3 className="text-sm font-medium text-gray-900">{selectedTask.title}</h3>
                      <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{selectedTask.description}</p>
                      <div className="flex items-center justify-center gap-3 mt-1 text-xs text-gray-500">
                        <span>AI: {selectedTask.assignedAI}</span>
                        <span>•</span>
                        <span>{selectedTask.conversationCount} chats</span>
                        <span>•</span>
                        <span>{selectedTask.promptHistory.length} prompts</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-200 p-3">
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <textarea
                          value={newPrompt}
                          onChange={(e) => setNewPrompt(e.target.value)}
                          placeholder={`Message ${selectedTask.assignedAI}...`}
                          className="w-full resize-none border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                          rows={2}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendPrompt();
                            }
                          }}
                        />
                      </div>
                      <button
                        onClick={handleSendPrompt}
                        disabled={!newPrompt.trim()}
                        className="px-2 py-1 bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 text-xs"
                      >
                        <Send className="h-3 w-3" />
                        Send
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        Enter to send, Shift+Enter for new line
                      </span>
                      <span className="text-xs text-gray-500">
                        {newPrompt.length}/1000
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
};
