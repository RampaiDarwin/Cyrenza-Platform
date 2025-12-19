import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  MoreVertical, 
  Bot, 
  Clock, 
  CheckCircle2, 
  Circle, 
  AlertCircle,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Download,
  Plus,
  Eye,
  Edit,
  Play
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTaskManagement } from '@/store/taskManagement';

interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  aiEmployee: string;
  assignee?: string;
  dueDate: string;
  createdAt: string;
  estimatedTime: string;
  completedTime?: string;
  progress: number;
  tags: string[];
  subtaskCount?: number;
  completedSubtasks?: number;
}

type SortField = 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt' | 'progress';
type SortDirection = 'asc' | 'desc';

// Map task management status to display status
const mapTaskStatus = (status: string) => {
  switch (status) {
    case 'pending': return 'todo';
    case 'in-progress': return 'in-progress';
    case 'need-help': return 'review';
    case 'completed': return 'completed';
    case 'failed': return 'failed';
    default: return 'todo';
  }
};

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'in-progress':
      return <Clock className="h-4 w-4 text-blue-500" />;
    case 'review':
      return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    case 'failed':
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Circle className="h-4 w-4 text-gray-500" />;
  }
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors = {
    urgent: 'bg-red-200 text-red-900 border-red-300',
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200'
  };

  return (
    <Badge variant="outline" className={colors[priority as keyof typeof colors]}>
      {priority}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = {
    completed: 'bg-green-100 text-green-800 border-green-200',
    'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
    review: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    todo: 'bg-gray-100 text-gray-800 border-gray-200',
    failed: 'bg-red-100 text-red-800 border-red-200'
  };

  const displayText = {
    'in-progress': 'in progress',
    'todo': 'pending',
    'review': 'needs help',
    'completed': 'completed',
    'failed': 'failed'
  };

  return (
    <Badge variant="outline" className={colors[status as keyof typeof colors]}>
      {displayText[status as keyof typeof displayText] || status}
    </Badge>
  );
}

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-16 bg-gray-200 rounded-full h-2">
      <div 
        className="bg-primary h-2 rounded-full transition-all duration-300" 
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function AIEmployeesTable() {
  const { tasks, simulateTaskProgress, initializeDemoTasks } = useTaskManagement();
  const [taskRows, setTaskRows] = useState<TaskRow[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Convert task management tasks to table format
  useEffect(() => {
    const convertedTasks: TaskRow[] = tasks.map(task => {
      const completedSubtasks = task.subtasks.filter(st => st.status === 'completed').length;
      const totalSubtasks = task.subtasks.length;
      const progress = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

      return {
        id: task.id,
        title: task.title,
        description: task.description,
        status: mapTaskStatus(task.status) as TaskRow['status'],
        priority: task.priority === 'urgent' ? 'urgent' : task.priority as TaskRow['priority'],
        aiEmployee: task.assignedEmployeeId === 'sarah-chen' ? 'Sarah Chen - Data Analyst' :
                    task.assignedEmployeeId === 'alex-marketing' ? 'Alex Smith - Marketing' :
                    task.assignedEmployeeId === 'marcus-dev' ? 'Marcus Johnson - Developer' :
                    task.assignedEmployeeId || 'AI Assistant',
        assignee: task.assignedEmployeeId,
        dueDate: task.dueDate?.toISOString().split('T')[0] || '',
        createdAt: task.createdAt.toISOString().split('T')[0],
        estimatedTime: '2-4 hours', // Could be calculated based on subtasks
        completedTime: task.status === 'completed' ? '3.2 hours' : undefined,
        progress,
        tags: [
          task.outputFormat || 'general',
          task.priority,
          ...(task.userNotes ? ['notes'] : []),
          ...(totalSubtasks > 0 ? [`${totalSubtasks} subtasks`] : [])
        ],
        subtaskCount: totalSubtasks,
        completedSubtasks
      };
    });

    setTaskRows(convertedTasks);
  }, [tasks]);

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = taskRows.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.aiEmployee.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      
      return matchesSearch && matchesStatus && matchesPriority;
    });

    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];
      
      if (sortField === 'dueDate' || sortField === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [taskRows, searchTerm, sortField, sortDirection, statusFilter, priorityFilter]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const handleRunTask = (taskId: string) => {
    simulateTaskProgress(taskId);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="heading-secondary text-gray-900">All Tasks</h1>
          <p className="text-gray-600">Manage and track all AI employee tasks • Connected to Task Management</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={initializeDemoTasks}>
            Load Demo Tasks
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Cy Pilot
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Status
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Status</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('todo')}>Pending</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('in-progress')}>In Progress</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('review')}>Needs Help</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('completed')}>Completed</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('failed')}>Failed</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Priority
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setPriorityFilter('all')}>All Priorities</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriorityFilter('urgent')}>Urgent</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriorityFilter('high')}>High</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriorityFilter('medium')}>Medium</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriorityFilter('low')}>Low</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <div className="flex-1 border rounded-lg overflow-hidden bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-12">#</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('title')}
              >
                <div className="flex items-center gap-2">
                  Task
                  {getSortIcon('title')}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-2">
                  Status
                  {getSortIcon('status')}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('priority')}
              >
                <div className="flex items-center gap-2">
                  Priority
                  {getSortIcon('priority')}
                </div>
              </TableHead>
              <TableHead>AI Employee</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('dueDate')}
              >
                <div className="flex items-center gap-2">
                  Due Date
                  {getSortIcon('dueDate')}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('progress')}
              >
                <div className="flex items-center gap-2">
                  Progress
                  {getSortIcon('progress')}
                </div>
              </TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedTasks.map((task, index) => (
              <TableRow key={task.id} className="hover:bg-gray-50">
                <TableCell className="font-mono text-sm text-gray-500">
                  #{(index + 1).toString().padStart(2, '0')}
                </TableCell>
                <TableCell>
                  <div className="max-w-xs">
                    <div className="font-medium text-gray-900 truncate">{task.title}</div>
                    <div className="text-sm text-gray-500 truncate">{task.description}</div>
                    {task.subtaskCount && task.subtaskCount > 0 && (
                      <div className="text-xs text-blue-600 mt-1">
                        {task.completedSubtasks}/{task.subtaskCount} subtasks completed
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <StatusIcon status={task.status} />
                    <StatusBadge status={task.status} />
                  </div>
                </TableCell>
                <TableCell>
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Bot className="h-4 w-4 text-primary" />
                    <span className="text-sm">{task.aiEmployee}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm">{task.assignee || '-'}</span>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <ProgressBar progress={task.progress} />
                    <span className="text-sm font-medium">{task.progress}%</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-600">
                    <div>{task.estimatedTime}</div>
                    {task.completedTime && (
                      <div className="text-xs text-green-600">✓ {task.completedTime}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {task.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {task.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{task.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Task
                      </DropdownMenuItem>
                      {task.status !== 'completed' && task.status !== 'in-progress' && (
                        <DropdownMenuItem onClick={() => handleRunTask(task.id)}>
                          <Play className="h-4 w-4 mr-2" />
                          Run Task
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">
                        Delete Task
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
        <div>
          Showing {filteredAndSortedTasks.length} of {taskRows.length} tasks
        </div>
        <div className="flex items-center gap-4">
          <div>Tasks completed: {taskRows.filter(t => t.status === 'completed').length}</div>
          <div>In progress: {taskRows.filter(t => t.status === 'in-progress').length}</div>
          <div>Pending: {taskRows.filter(t => t.status === 'todo').length}</div>
          <div>Need help: {taskRows.filter(t => t.status === 'review').length}</div>
        </div>
      </div>
    </div>
  );
}
