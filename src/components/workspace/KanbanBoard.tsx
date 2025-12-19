import React from 'react';
import { motion } from 'framer-motion';
import { User, Clock, RotateCcw, Calendar, MessageCircle, Download } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type TaskStatus = 'not-started' | 'in-progress' | 'under-review' | 'completed' | 'pending';

const statusColumns: { status: TaskStatus; title: string; color: string }[] = [
  { status: 'not-started', title: 'To Do', color: 'bg-yellow-50 border-yellow-200' },
  { status: 'in-progress', title: 'In Progress', color: 'bg-blue-50 border-blue-200' },
  { status: 'under-review', title: 'Review', color: 'bg-purple-50 border-purple-200' },
  { status: 'completed', title: 'Done', color: 'bg-green-50 border-green-200' }
];

const toolLogos: Record<string, string> = {
  'zapier': '/src/assets/zapier-logo.svg',
  'notion': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
  'slack': 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg',
  'google-sheets': 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg',
  'trello': 'https://cdn.worldvectorlogo.com/logos/trello.svg',
  'gmail': 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
  'calendar': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg',
  'drive': 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg'
};

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: 'high' | 'medium' | 'low';
  progress: number;
  aiEmployee: string;
  createdAt: string;
  tags: string[];
  toolsUsed?: string[];
  originalPrompt?: string;
}

interface KanbanBoardProps {
  tasks: TaskItem[];
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks }) => {
  // Task rerun functionality will be implemented later

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'pending':
      case 'not-started':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'under-review':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle task rerun
  // Task rerun functionality will be implemented when needed

  const TaskCard: React.FC<{ task: TaskItem }> = ({ task }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Popover>
        <PopoverTrigger asChild>
          <div className="bg-gray-50 rounded-md border border-gray-200 p-1.5 hover:shadow-sm transition-all duration-200 cursor-pointer h-full">
            {/* Task Image with Tool Logos - Cyrenza logo + integration tools used */}
            <div className="flex aspect-[5/2.5] overflow-hidden rounded mb-1">
              <div className="flex-1 bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col items-center justify-center relative">
                {/* Main AI Icon */}
                <div className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center opacity-60 mb-0.5">
                  <User className="w-2.5 h-2.5 text-gray-500" />
                </div>
                
                {/* Tools Used - Small logos below Cyrenza logo */}
                {task.toolsUsed && task.toolsUsed.length > 0 && (
                  <div className="flex items-center gap-0.5 flex-wrap justify-center max-w-full">
                    {task.toolsUsed.slice(0, 3).map((toolId: string) => (
                      <div key={toolId} className="w-4 h-4 rounded bg-white border border-gray-300 flex items-center justify-center shadow-sm">
                        <img 
                          src={toolLogos[toolId]}
                          alt={toolId.replace('-', ' ')}
                          className="w-3 h-3 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.nextElementSibling!.textContent = toolId.charAt(0).toUpperCase();
                            (target.nextElementSibling as HTMLElement).classList.remove('hidden');
                          }}
                        />
                        <span className="text-xs text-gray-600 font-medium hidden">{toolId.charAt(0).toUpperCase()}</span>
                      </div>
                    ))}
                    {task.toolsUsed.length > 3 && (
                      <div className="w-4 h-4 rounded bg-white border border-gray-300 flex items-center justify-center shadow-sm">
                        <span className="text-xs text-gray-600 font-medium">+{task.toolsUsed.length - 3}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Priority and Status Badges */}
            <div className="flex items-center justify-between mb-0.5">
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}>
                {task.status.replace('-', ' ')}
              </span>
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </span>
            </div>

            {/* Task Content */}
            <div className="mb-0.5">
              <h3 className="text-xs font-semibold text-gray-900 mb-0.5 line-clamp-2">{task.title}</h3>
              <p className="text-xs text-gray-600 line-clamp-1 leading-relaxed mb-0.5">{task.description}</p>
            </div>

            {/* AI Employee */}
            <div className="mb-0.5">
              <Tooltip content={`Assigned to ${task.aiEmployee}`}>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-1.5 h-1.5 text-gray-500" />
                  </div>
                  <span className="text-xs text-gray-500 font-medium truncate">{task.aiEmployee}</span>
                </div>
              </Tooltip>
            </div>

            {/* Progress Bar */}
            <div className="mb-0.5">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-medium text-gray-500">Progress</span>
                <span className="text-xs font-medium text-gray-900">{task.progress}%</span>
              </div>
              <Tooltip content={`${task.progress}% completed - ${task.status === 'completed' ? 'Task finished!' : task.status === 'in-progress' ? 'Currently working on this task' : 'Waiting to start'}`}>
                <div className="w-full bg-gray-200 rounded-full h-0.5">
                  <div 
                    className="bg-gray-900 h-0.5 rounded-full transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </Tooltip>
            </div>

            {/* Date and Actions */}
            <div className="flex items-center justify-between text-xs text-gray-500 pt-0.5">
              <Tooltip content="Created date">
                <div className="flex items-center gap-0.5">
                  <Calendar className="w-2.5 h-2.5" />
                  <span className="text-xs">2d ago</span>
                </div>
              </Tooltip>
              <Tooltip content="Last updated">
                <div className="flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  <span className="text-xs">Updated</span>
                </div>
              </Tooltip>
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-96 p-0" align="start" sideOffset={8}>
          <div className="p-6">
            {/* Header Section */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2 leading-tight">{task.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
            </div>
            
            {/* Status Cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs font-medium text-gray-500 mb-1">Status</div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('-', ' ')}
                </span>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs font-medium text-gray-500 mb-1">Priority</div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
            </div>

            {/* AI Employee Assignment */}
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">Assigned to</div>
                  <div className="text-sm font-semibold text-blue-900">{task.aiEmployee}</div>
                </div>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Progress</span>
                <span className="text-sm font-medium text-gray-900">{task.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>

            {/* Tools Used */}
            {task.toolsUsed && task.toolsUsed.length > 0 && (
              <div className="mb-6">
                <div className="text-sm font-medium text-gray-700 mb-2">Tools & Integrations</div>
                <div className="flex flex-wrap gap-2">
                  {task.toolsUsed.map((tool, toolIndex) => (
                    <span key={toolIndex} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      {tool.replace('-', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons - Larger and Better Spaced */}
            <div className="space-y-3">
              {/* Primary Action */}
              <button className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3.5 px-4 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                <Download className="w-4 h-4" />
                View Task Details
              </button>
              
              {/* Secondary Actions */}
              <div className="grid grid-cols-3 gap-2">
                <button className="flex items-center justify-center gap-2 py-2.5 px-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Rerun
                </button>
                <button className="flex items-center justify-center gap-2 py-2.5 px-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Chat
                </button>
                <button className="flex items-center justify-center gap-2 py-2.5 px-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  <Download className="w-4 h-4" />
                  Files
                </button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </motion.div>
  );

  // Group tasks by status
  const groupedTasks = statusColumns.map(column => ({
    ...column,
    tasks: tasks.filter(task => {
      // Map task statuses to our column statuses
      if (column.status === 'not-started') {
        return task.status === 'pending' || task.status === 'not-started';
      }
      if (column.status === 'under-review') {
        return task.status === 'under-review';
      }
      return task.status === column.status;
    })
  }));

  return (
    <div className="h-full overflow-auto">
      <div className="flex gap-4 pb-6" style={{ minWidth: 'max-content' }}>
        {groupedTasks.map((column) => (
          <div key={column.status} className="flex-shrink-0" style={{ width: '240px' }}>
            <div className={`rounded-lg border p-3 h-full ${column.color}`}>
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">{column.title}</h3>
                <span className="text-xs text-gray-500 bg-white px-1.5 py-0.5 rounded-full">
                  {column.tasks.length}
                </span>
              </div>

              {/* Tasks */}
              <div className="space-y-2">
                {column.tasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>

              {/* Empty State */}
              {column.tasks.length === 0 && (
                <div className="text-center py-6 text-gray-500">
                  <p className="text-xs">No tasks</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};