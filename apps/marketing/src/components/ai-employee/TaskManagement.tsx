import { useState } from 'react';
import { CreateTaskModal } from '@/components/ui/CreateTaskModal';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';
import { sampleTasks, type Task } from '@/data/sampleTasks';
import { 
  Search, 
  Plus, 
  Clock, 
  Play, 
  PlayCircle,
  CheckCircle,
  XCircle,
  PauseCircle,
  Trash2,
  Calendar,
  User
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

// Status configuration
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

// Priority configuration
const priorityConfig = {
  'low': { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-600' },
  'high': { label: 'High', color: 'bg-red-100 text-red-600' }
};

export function TaskManagement() {
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('created');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           task.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus;
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'priority':
          const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'status':
          return a.status.localeCompare(b.status);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  const handleCreateTask = (taskData: any) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title,
      description: taskData.description || '',
      status: 'not-started',
      priority: taskData.priority || 'medium',
      category: taskData.category || 'general',
      toolsUsed: taskData.tools || [],
      estimatedTime: taskData.estimatedTime || '2 hours',
      createdAt: new Date().toISOString().split('T')[0],
      dueDate: taskData.dueDate,
      assignedAI: taskData.assignedEmployee || 'cy-general',
      outputFormat: taskData.outputFormat || 'text',
      lastUpdated: new Date().toISOString(),
      promptHistory: [],
      conversationCount: 0
    };

    setTasks(prev => [newTask, ...prev]);
    setShowCreateModal(false);
  };

  const handleTaskAction = (taskId: string, action: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        switch (action) {
          case 'start':
            return { ...task, status: 'in-progress' as const };
          case 'pause':
            return { ...task, status: 'paused' as const };
          case 'complete':
            return { ...task, status: 'completed' as const, completedAt: new Date().toISOString() };
          case 'restart':
            return { ...task, status: 'in-progress' as const };
          default:
            return task;
        }
      }
      return task;
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const getTaskActions = (task: Task) => {
    switch (task.status) {
      case 'not-started':
        return [
          { label: 'Start Task', action: () => handleTaskAction(task.id, 'start'), icon: Play }
        ];
      case 'in-progress':
        return [
          { label: 'Pause', action: () => handleTaskAction(task.id, 'pause'), icon: PauseCircle },
          { label: 'Mark Complete', action: () => handleTaskAction(task.id, 'complete'), icon: CheckCircle }
        ];
      case 'paused':
        return [
          { label: 'Resume', action: () => handleTaskAction(task.id, 'restart'), icon: Play },
          { label: 'Mark Complete', action: () => handleTaskAction(task.id, 'complete'), icon: CheckCircle }
        ];
      case 'completed':
        return [
          { label: 'Restart', action: () => handleTaskAction(task.id, 'restart'), icon: Play }
        ];
      case 'failed':
        return [
          { label: 'Retry', action: () => handleTaskAction(task.id, 'restart'), icon: Play }
        ];
      default:
        return [];
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="heading-secondary text-gray-900">Task Management</h1>
            <p className="text-gray-600 mt-1">Manage and monitor AI employee tasks</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="not-started">Not Started</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="paused">Paused</option>
            <option value="failed">Failed</option>
          </select>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="created">Created Date</option>
            <option value="priority">Priority</option>
            <option value="status">Status</option>
            <option value="title">Title</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-auto p-6">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || selectedStatus !== 'all' || selectedPriority !== 'all'
                ? 'Try adjusting your filters or search query'
                : 'Create your first task to get started'
              }
            </p>
            {!searchQuery && selectedStatus === 'all' && selectedPriority === 'all' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create First Task
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => {
              const StatusIcon = statusConfig[task.status].icon;
              const actions = getTaskActions(task);

              return (
                <div
                  key={task.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Header */}
                      <div className="flex items-center gap-3 mb-3">
                        <StatusIcon className="h-5 w-5" />
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${statusConfig[task.status].color}`}>
                          {statusConfig[task.status].label}
                        </span>
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${priorityConfig[task.priority].color}`}>
                          {priorityConfig[task.priority].label}
                        </span>
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="h-3 w-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      {/* Title and Description */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{task.title}</h3>
                      <p className="text-gray-600 mb-4">{task.description}</p>

                      {/* Tools and Meta */}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        {task.toolsUsed && task.toolsUsed.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span>Tools:</span>
                            <div className="flex gap-1">
                              {task.toolsUsed.slice(0, 3).map((tool) => (
                                <img
                                  key={tool}
                                  src={taskToolLogos[tool] || cyrenzaLogo}
                                  alt={tool}
                                  className="w-4 h-4 rounded"
                                  onError={(e) => {
                                    e.currentTarget.src = cyrenzaLogo;
                                  }}
                                />
                              ))}
                              {task.toolsUsed.length > 3 && (
                                <span className="text-xs text-gray-400">+{task.toolsUsed.length - 3}</span>
                              )}
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {task.estimatedTime}
                        </div>
                        {task.assignedAI && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {task.assignedAI.replace('cy-', '').replace('-', ' ')}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      {actions.map((action, index) => {
                        const ActionIcon = action.icon;
                        return (
                          <button
                            key={index}
                            onClick={action.action}
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                          >
                            <ActionIcon className="h-3 w-3" />
                            {action.label}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
}
