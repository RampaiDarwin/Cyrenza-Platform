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
  nextRun: string;
  completedRuns: number;
  category: string;
}

const mockWorkflows: Workflow[] = [
  {
    id: '1',
    name: 'Content Generation Pipeline',
    description: 'Automatically generates blog posts and social media content',
    status: 'active',
    lastRun: '2023-10-15T14:30:00Z',
    nextRun: '2023-10-16T14:30:00Z',
    completedRuns: 45,
    category: 'Content'
  },
  {
    id: '2',
    name: 'Data Processing Workflow',
    description: 'Processes customer data and generates reports',
    status: 'active',
    lastRun: '2023-10-15T12:00:00Z',
    nextRun: '2023-10-16T12:00:00Z',
    completedRuns: 120,
    category: 'Analytics'
  },
  {
    id: '3',
    name: 'Email Marketing Campaign',
    description: 'Sends personalized emails to customer segments',
    status: 'paused',
    lastRun: '2023-10-14T10:00:00Z',
    nextRun: '2023-10-17T10:00:00Z',
    completedRuns: 32,
    category: 'Marketing'
  },
  {
    id: '4',
    name: 'Inventory Management',
    description: 'Monitors stock levels and reorders supplies',
    status: 'error',
    lastRun: '2023-10-15T08:00:00Z',
    nextRun: '2023-10-16T08:00:00Z',
    completedRuns: 78,
    category: 'Operations'
  },
  {
    id: '5',
    name: 'Social Media Monitoring',
    description: 'Tracks brand mentions and sentiment analysis',
    status: 'active',
    lastRun: '2023-10-15T16:45:00Z',
    nextRun: '2023-10-15T17:45:00Z',
    completedRuns: 234,
    category: 'Social'
  },
  {
    id: '6',
    name: 'Lead Qualification',
    description: 'Scores and qualifies incoming leads',
    status: 'active',
    lastRun: '2023-10-15T13:15:00Z',
    nextRun: '2023-10-15T18:15:00Z',
    completedRuns: 89,
    category: 'Sales'
  }
];

const categories = [
  'All',
  'Content',
  'Analytics',
  'Marketing',
  'Operations',
  'Social',
  'Sales'
];

export const Workflows: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const filteredWorkflows = mockWorkflows.filter(workflow => {
    const matchesSearch = workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         workflow.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || workflow.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesStatus = selectedStatus === 'all' || workflow.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusIcon = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return <Play className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'stopped':
        return <Square className="h-4 w-4 text-gray-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Play className="h-4 w-4 text-green-500" />;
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
        return 'bg-green-100 text-green-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleWorkflowAction = (action: string, workflowId: string) => {
    console.log(`${action} workflow ${workflowId}`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-gray-600">Manage and monitor your automated processes</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          <Plus className="h-3.5 w-3.5" />
          <span className="ml-2">New Workflow</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-8 h-8 bg-green-500 rounded-md">
                  <Play className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active Workflows</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {mockWorkflows.filter(w => w.status === 'active').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-8 h-8 bg-yellow-500 rounded-md">
                  <Pause className="h-3.5 w-3.5 text-yellow-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Paused</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {mockWorkflows.filter(w => w.status === 'paused').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-8 h-8 bg-red-500 rounded-md">
                  <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Errors</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {mockWorkflows.filter(w => w.status === 'error').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-md">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Runs</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {mockWorkflows.reduce((sum, w) => sum + w.completedRuns, 0)}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
              <input
                type="text"
                placeholder="Search workflows..."
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Categories</option>
              {categories.slice(1).map(category => (
                <option key={category} value={category.toLowerCase()}>{category}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="stopped">Stopped</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>
      </div>

      {/* Workflows List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredWorkflows.map((workflow) => (
            <li key={workflow.id}>
              <div className="px-4 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center min-w-0 flex-1">
                  <div className="flex-shrink-0">
                    {getStatusIcon(workflow.status)}
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-indigo-600 truncate">
                        {workflow.name}
                      </p>
                      <div className="ml-2 flex-shrink-0 flex">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(workflow.status)}`}>
                          {workflow.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">{workflow.description}</p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 space-x-6">
                      <div className="flex items-center">
                        <Clock className="mr-1.5 h-4 w-4" />
                        <span>Last run: {formatDate(workflow.lastRun)}</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="mr-1.5 h-4 w-4" />
                        <span>{workflow.completedRuns} completed</span>
                      </div>
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {workflow.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ml-5 flex-shrink-0 flex items-center space-x-2">
                  {workflow.status === 'active' && (
                    <button
                      onClick={() => handleWorkflowAction('pause', workflow.id)}
                      className="inline-flex items-center p-1.5 border border-gray-300 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                    >
                      <Pause className="h-3 w-3" />
                    </button>
                  )}
                  {workflow.status === 'paused' && (
                    <button
                      onClick={() => handleWorkflowAction('resume', workflow.id)}
                      className="inline-flex items-center p-1.5 border border-gray-300 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                    >
                      <Play className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    onClick={() => handleWorkflowAction('edit', workflow.id)}
                    className="inline-flex items-center p-1.5 border border-gray-300 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => handleWorkflowAction('duplicate', workflow.id)}
                    className="inline-flex items-center p-1.5 border border-gray-300 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => handleWorkflowAction('settings', workflow.id)}
                    className="inline-flex items-center p-1.5 border border-gray-300 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  >
                    <Settings className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {filteredWorkflows.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <Search className="h-12 w-12" />
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No workflows found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}
    </div>
  );
};

export default Workflows;
