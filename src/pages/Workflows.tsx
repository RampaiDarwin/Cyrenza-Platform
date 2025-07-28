import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  Plus, 
  Search, 
  Settings, 
  Copy,
  Edit,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'stopped' | 'error';
  lastRun: string;
  nextRun?: string;
  totalRuns: number;
  successRate: number;
  category: 'automation' | 'data-processing' | 'notification' | 'integration';
}

const workflows: Workflow[] = [
  {
    id: '1',
    name: 'Daily Task Summary',
    description: 'Automatically generate and send daily task completion reports to team leads',
    status: 'active',
    lastRun: '2025-01-15T09:00:00Z',
    nextRun: '2025-01-16T09:00:00Z',
    totalRuns: 45,
    successRate: 98.5,
    category: 'automation'
  },
  {
    id: '2',
    name: 'Data Backup Process',
    description: 'Weekly backup of all project files and databases to cloud storage',
    status: 'active',
    lastRun: '2025-01-14T02:00:00Z',
    nextRun: '2025-01-21T02:00:00Z',
    totalRuns: 12,
    successRate: 100,
    category: 'data-processing'
  },
  {
    id: '3',
    name: 'Deadline Notifications',
    description: 'Send reminder notifications for upcoming task deadlines',
    status: 'paused',
    lastRun: '2025-01-13T15:30:00Z',
    totalRuns: 156,
    successRate: 94.2,
    category: 'notification'
  },
  {
    id: '4',
    name: 'Slack Integration Sync',
    description: 'Sync task updates and status changes with Slack channels',
    status: 'error',
    lastRun: '2025-01-15T14:22:00Z',
    totalRuns: 89,
    successRate: 87.3,
    category: 'integration'
  },
  {
    id: '5',
    name: 'Performance Analytics',
    description: 'Generate weekly performance analytics and insights reports',
    status: 'active',
    lastRun: '2025-01-15T06:00:00Z',
    nextRun: '2025-01-22T06:00:00Z',
    totalRuns: 8,
    successRate: 96.7,
    category: 'data-processing'
  }
];

const categories = [
  { id: 'all', name: 'All Workflows', count: workflows.length },
  { id: 'automation', name: 'Automation', count: workflows.filter(w => w.category === 'automation').length },
  { id: 'data-processing', name: 'Data Processing', count: workflows.filter(w => w.category === 'data-processing').length },
  { id: 'notification', name: 'Notifications', count: workflows.filter(w => w.category === 'notification').length },
  { id: 'integration', name: 'Integrations', count: workflows.filter(w => w.category === 'integration').length },
];

export const Workflows: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const filteredWorkflows = workflows.filter(workflow => {
    const matchesSearch = workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         workflow.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || workflow.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || workflow.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusIcon = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'stopped':
        return <Square className="h-4 w-4 text-gray-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'stopped':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleWorkflowAction = (action: string, workflowId: string) => {
    console.log(`${action} workflow:`, workflowId);
    // TODO: Implement workflow actions
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Workflows</h1>
            <p className="text-sm text-gray-600">Automate your processes and save time ({workflows.filter(w => w.status === 'active').length} active)</p>
          </div>
          <button className="btn-primary flex items-center gap-2 text-sm px-3 py-1.5">
            <Plus className="h-3.5 w-3.5" />
            Create Workflow
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-100 rounded-md">
                <CheckCircle className="h-3.5 w-3.5 text-green-600" />
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'active').length}
                </div>
                <div className="text-xs text-gray-600">Active</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-yellow-100 rounded-md">
                <Pause className="h-3.5 w-3.5 text-yellow-600" />
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'paused').length}
                </div>
                <div className="text-xs text-gray-600">Paused</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-red-100 rounded-md">
                <AlertCircle className="h-3.5 w-3.5 text-red-600" />
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">
                  {workflows.filter(w => w.status === 'error').length}
                </div>
                <div className="text-xs text-gray-600">Errors</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-primary-100 rounded-md">
                <Play className="h-3.5 w-3.5 text-primary-600" />
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">
                  {workflows.reduce((sum, w) => sum + w.totalRuns, 0)}
                </div>
                <div className="text-xs text-gray-600">Total Runs</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-all duration-200 text-sm
                  ${selectedCategory === category.id
                    ? 'bg-gray-900 text-white border-gray-900 transform scale-[1.02]'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }
                `}
              >
                <span className="font-medium">{category.name}</span>
                <span
                  className={`
                    px-1.5 py-0.5 rounded-full text-xs font-medium
                    ${selectedCategory === category.id
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-600'
                    }
                  `}
                >
                  {category.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
            <input
              type="text"
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-gray-400 focus:border-transparent"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="stopped">Stopped</option>
            <option value="error">Error</option>
          </select>
        </div>
      </div>

      {/* Workflows Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workflow
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Run
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Run
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Success Rate
                </th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredWorkflows.map((workflow) => (
                <tr key={workflow.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{workflow.name}</div>
                      <div className="text-xs text-gray-500 line-clamp-1">{workflow.description}</div>
                      <div className="mt-0.5">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 capitalize">
                          {workflow.category.replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(workflow.status)}
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(workflow.status)}`}>
                        {workflow.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                    {formatDate(workflow.lastRun)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                    {workflow.nextRun ? formatDate(workflow.nextRun) : 'Manual'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-xs text-gray-900">{workflow.successRate}%</span>
                      <div className="ml-1.5 w-12 bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-green-500 h-1.5 rounded-full" 
                          style={{ width: `${workflow.successRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-xs font-medium">
                    <div className="flex items-center justify-end gap-1">
                      {workflow.status === 'active' ? (
                        <button 
                          onClick={() => handleWorkflowAction('pause', workflow.id)}
                          className="text-gray-400 hover:text-yellow-600 p-1"
                          title="Pause"
                        >
                          <Pause className="h-3 w-3" />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleWorkflowAction('start', workflow.id)}
                          className="text-gray-400 hover:text-green-600 p-1"
                          title="Start"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleWorkflowAction('edit', workflow.id)}
                        className="text-gray-400 hover:text-primary-600 p-1"
                        title="Edit"
                      >
                        <Edit className="h-3 w-3" />
                      </button>
                      <button 
                        onClick={() => handleWorkflowAction('copy', workflow.id)}
                        className="text-gray-400 hover:text-primary-600 p-1"
                        title="Duplicate"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button 
                        onClick={() => handleWorkflowAction('settings', workflow.id)}
                        className="text-gray-400 hover:text-primary-600 p-1"
                        title="Settings"
                      >
                        <Settings className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredWorkflows.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-3">
            <Settings className="h-8 w-8 mx-auto" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">No workflows found</h3>
          <p className="text-sm text-gray-500 mb-3">Create your first workflow to automate repetitive tasks</p>
          <button className="btn-primary flex items-center gap-1.5 mx-auto text-sm px-3 py-1.5">
            <Plus className="h-3.5 w-3.5" />
            Create Workflow
          </button>
        </div>
      )}
    </div>
  );
};
