import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Bell,
  Settings,
  TrendingUp,
  Users,
  FileText,
  Zap,
  Activity,
  Calendar,
  CheckCircle,
  MoreHorizontal,
  Plus,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';

interface DashboardProps {
  isActive: boolean;
}

interface ActivityItem {
  id: string;
  type: 'task' | 'integration' | 'file' | 'notification';
  title: string;
  description: string;
  timestamp: string;
  status?: 'completed' | 'in-progress' | 'error';
  user?: string;
}

interface IntegrationSummary {
  id: string;
  name: string;
  logoUrl: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  dataCount?: number;
}

interface TaskSummary {
  id: string;
  title: string;
  status: 'completed' | 'in-progress' | 'pending' | 'failed';
  assignedTo: string;
  dueDate?: string;
  priority: 'high' | 'medium' | 'low';
}

interface Suggestion {
  id: string;
  title: string;
  description: string;
  type: 'optimization' | 'integration' | 'automation' | 'insight';
  priority: 'high' | 'medium' | 'low';
  estimatedImpact: string;
}

const Dashboard: React.FC<DashboardProps> = ({ isActive }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const notifications = 3;

  // Mock data
  const activityData = [
    {
      id: '1',
      type: 'task' as const,
      title: 'Data Analysis Report',
      description: 'Completed analysis of Q4 sales data',
      timestamp: '2 minutes ago',
      status: 'completed' as const,
      user: 'AI Employee Alpha'
    },
    {
      id: '2',
      type: 'integration' as const,
      title: 'Notion Sync',
      description: 'Successfully synced 45 documents',
      timestamp: '15 minutes ago',
      status: 'completed' as const
    },
    {
      id: '3',
      type: 'file' as const,
      title: 'New Document Added',
      description: 'Marketing Strategy 2025.pdf uploaded',
      timestamp: '1 hour ago',
      user: 'John Doe'
    },
    {
      id: '4',
      type: 'task' as const,
      title: 'Email Campaign',
      description: 'Creating personalized email templates',
      timestamp: '2 hours ago',
      status: 'in-progress' as const,
      user: 'AI Employee Beta'
    }
  ];

  const integrationSummary: IntegrationSummary[] = [
    {
      id: 'notion',
      name: 'Notion',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg',
      status: 'connected',
      lastSync: '5 min ago',
      dataCount: 245
    },
    {
      id: 'github',
      name: 'GitHub',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
      status: 'connected',
      lastSync: '1 hour ago',
      dataCount: 12
    },
    {
      id: 'figma',
      name: 'Figma',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
      status: 'connected',
      lastSync: '3 hours ago',
      dataCount: 8
    },
    {
      id: 'slack',
      name: 'Slack',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
      status: 'error',
      lastSync: '2 days ago',
      dataCount: 0
    }
  ];

  const taskSummary: TaskSummary[] = [
    {
      id: '1',
      title: 'Market Research Analysis',
      status: 'in-progress',
      assignedTo: 'AI Employee Alpha',
      dueDate: 'Today',
      priority: 'high'
    },
    {
      id: '2',
      title: 'Content Generation',
      status: 'completed',
      assignedTo: 'AI Employee Beta',
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Data Processing',
      status: 'pending',
      assignedTo: 'AI Employee Gamma',
      dueDate: 'Tomorrow',
      priority: 'low'
    }
  ];

  const suggestions: Suggestion[] = [
    {
      id: '1',
      title: 'Automate Slack Notifications',
      description: 'Set up automated task completion notifications in Slack channels',
      type: 'automation',
      priority: 'high',
      estimatedImpact: '2h saved/week'
    },
    {
      id: '2',
      title: 'Optimize File Organization',
      description: 'AI-powered categorization of uploaded documents',
      type: 'optimization',
      priority: 'medium',
      estimatedImpact: '1h saved/week'
    },
    {
      id: '3',
      title: 'Add Airtable Integration',
      description: 'Connect Airtable for better data management workflows',
      type: 'integration',
      priority: 'medium',
      estimatedImpact: 'Enhanced productivity'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'connected':
        return 'text-green-600 bg-green-100';
      case 'in-progress':
        return 'text-blue-600 bg-blue-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
      case 'error':
      case 'disconnected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (!isActive) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 bg-gray-50 overflow-auto"
    >
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back! Here's what's happening in your AI workspace.</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search dashboard..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
              />
            </div>

            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>

            {/* Settings */}
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="h-5 w-5" />
            </button>

            {/* Time Range Filter */}
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="1d">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <ArrowUpRight className="h-4 w-4" />
                +12%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">248</h3>
            <p className="text-gray-600 text-sm">Tasks Completed</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Zap className="h-6 w-6 text-green-600" />
              </div>
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <ArrowUpRight className="h-4 w-4" />
                +8%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">12</h3>
            <p className="text-gray-600 text-sm">Active Integrations</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <ArrowUpRight className="h-4 w-4" />
                +24%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">1,847</h3>
            <p className="text-gray-600 text-sm">Documents Managed</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <ArrowUpRight className="h-4 w-4" />
                +18%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">94%</h3>
            <p className="text-gray-600 text-sm">Efficiency Score</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Activity */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
              </div>
              <div className="space-y-4">
                {activityData.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      {item.type === 'task' && <CheckCircle className="h-4 w-4 text-blue-600" />}
                      {item.type === 'integration' && <Zap className="h-4 w-4 text-green-600" />}
                      {item.type === 'file' && <FileText className="h-4 w-4 text-purple-600" />}
                      {item.type === 'notification' && <Bell className="h-4 w-4 text-orange-600" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium text-gray-900">{item.title}</h3>
                        <span className="text-xs text-gray-500">{item.timestamp}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.status && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {item.status.replace('-', ' ')}
                          </span>
                        )}
                        {item.user && (
                          <span className="text-xs text-gray-500">by {item.user}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 py-2 text-center text-sm text-gray-600 hover:text-gray-900 border-t border-gray-100">
                View all activity
              </button>
            </div>

            {/* Task Overview */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Active Tasks</h2>
                <button className="flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm">
                  <Plus className="h-4 w-4" />
                  New Task
                </button>
              </div>
              <div className="space-y-3">
                {taskSummary.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">{task.title}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <span>Assigned to {task.assignedTo}</span>
                        {task.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {task.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status.replace('-', ' ')}
                      </span>
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Integrations Summary */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Integrations</h2>
                <button className="text-sm text-gray-600 hover:text-gray-900">View all</button>
              </div>
              <div className="space-y-4">
                {integrationSummary.map((integration) => (
                  <div key={integration.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center bg-white">
                        <img 
                          src={integration.logoUrl} 
                          alt={`${integration.name} logo`}
                          className="w-5 h-5 object-contain"
                        />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 text-sm">{integration.name}</h3>
                        <p className="text-xs text-gray-500">{integration.lastSync}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integration.status)}`}>
                        {integration.status}
                      </span>
                      {integration.dataCount !== undefined && (
                        <p className="text-xs text-gray-500 mt-1">{integration.dataCount} items</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">AI Suggestions</h2>
                <button className="text-sm text-gray-600 hover:text-gray-900">Dismiss all</button>
              </div>
              <div className="space-y-4">
                {suggestions.map((suggestion) => (
                  <div key={suggestion.id} className="p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-medium text-gray-900 text-sm">{suggestion.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(suggestion.priority)}`}>
                        {suggestion.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-3">{suggestion.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-green-600 font-medium">{suggestion.estimatedImpact}</span>
                      <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                        Apply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <button className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <Plus className="h-5 w-5 text-gray-600" />
                  <span className="text-xs font-medium text-gray-900">New Task</span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <FileText className="h-5 w-5 text-gray-600" />
                  <span className="text-xs font-medium text-gray-900">Upload File</span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <Zap className="h-5 w-5 text-gray-600" />
                  <span className="text-xs font-medium text-gray-900">Add Integration</span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <Users className="h-5 w-5 text-gray-600" />
                  <span className="text-xs font-medium text-gray-900">Invite Team</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
