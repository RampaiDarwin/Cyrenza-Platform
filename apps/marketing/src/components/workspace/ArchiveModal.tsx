import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  X,
  Archive,
  RotateCcw,
  Trash2,
  Search,
  Calendar,
  User,
  FileText,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ArchivedTask {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'cancelled' | 'deleted';
  priority: 'low' | 'medium' | 'high';
  aiEmployee: string;
  archivedAt: string;
  reason: string;
}

// Mock archived tasks
const mockArchivedTasks: ArchivedTask[] = [
  {
    id: '1',
    title: 'Quarterly Sales Report',
    description: 'Generate comprehensive sales analysis for Q2 2025',
    status: 'completed',
    priority: 'high',
    aiEmployee: 'Cy Data Analyst',
    archivedAt: '2025-08-05T14:30:00Z',
    reason: 'Task completed successfully'
  },
  {
    id: '2',
    title: 'Social Media Calendar',
    description: 'Create content calendar for August marketing campaign',
    status: 'cancelled',
    priority: 'medium',
    aiEmployee: 'Cy Marketing Specialist',
    archivedAt: '2025-08-03T09:15:00Z',
    reason: 'Campaign direction changed'
  },
  {
    id: '3',
    title: 'Database Migration Plan',
    description: 'Plan migration from legacy system to new infrastructure',
    status: 'deleted',
    priority: 'high',
    aiEmployee: 'Cy Operations',
    archivedAt: '2025-08-01T16:45:00Z',
    reason: 'Duplicate task created'
  },
  {
    id: '4',
    title: 'Customer Feedback Analysis',
    description: 'Analyze customer feedback from July surveys',
    status: 'completed',
    priority: 'medium',
    aiEmployee: 'Cy Strategic Analyst',
    archivedAt: '2025-07-30T11:20:00Z',
    reason: 'Task completed successfully'
  }
];

export const ArchiveModal: React.FC<ArchiveModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'cancelled' | 'deleted'>('all');

  const filteredTasks = mockArchivedTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.aiEmployee.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || task.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'cancelled':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'deleted':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'cancelled':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'deleted':
        return <Trash2 className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleRestore = (taskId: string) => {
    // Handle task restoration
    console.log('Restore task:', taskId);
  };

  const handlePermanentDelete = (taskId: string) => {
    // Handle permanent deletion
    console.log('Permanently delete task:', taskId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[75vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader className="pb-2">
          <DialogTitle className="sr-only">Archive</DialogTitle>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Archive className="w-5 h-5 text-gray-600" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Archive</h2>
              <p className="text-xs text-gray-600">View and manage archived tasks</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Compact Filters and Search */}
        <div className="space-y-3 pb-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search archived tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-gray-700">Status:</span>
            {[
              { value: 'all', label: 'All' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'deleted', label: 'Deleted' }
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setFilterStatus(filter.value as any)}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors ${
                  filterStatus === filter.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Tasks List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-8">
              <Archive className="w-8 h-8 text-gray-400 mx-auto mb-3" />
              <h3 className="text-sm font-medium text-gray-900 mb-1">No archived tasks found</h3>
              <p className="text-xs text-gray-600">
                {searchQuery ? 'Try adjusting your search terms.' : 'Completed or deleted tasks will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTasks.map((task) => (
                <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(task.status)}
                        <h3 className="font-medium text-gray-900 text-sm truncate">{task.title}</h3>
                        <Badge className={`text-xs px-1.5 py-0.5 rounded ${getStatusColor(task.status)}`}>
                          {task.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {task.aiEmployee}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(task.archivedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 ml-3 flex-shrink-0">
                      {task.status !== 'deleted' && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRestore(task.id)}
                          className="text-blue-600 border-blue-200 hover:bg-blue-50 h-7 px-2 text-xs"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handlePermanentDelete(task.id)}
                        className="text-red-600 border-red-200 hover:bg-red-50 h-7 px-2 text-xs"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compact Footer */}
        <div className="pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-600">
              {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                <Trash2 className="w-3 h-3 mr-1" />
                Empty
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
