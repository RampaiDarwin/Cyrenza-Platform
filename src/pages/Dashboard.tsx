import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Bell,
  Settings,
  User,
  Users,
  FileText,
  Zap,
  CheckSquare,
  Calendar,
  Plus,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Target,
  Shield,
  Cpu,
  HardDrive,
  Wifi,
  Monitor,
  Clock
} from 'lucide-react';
import { InlineDropdown } from '../components/ui/InlineDropdown';
import { DashboardSearch } from '../components/ui/DashboardSearch';
import { NotificationProvider, useToast } from '../components/ui/NotificationSystem';
import { CompactCalendar } from '../components/CompactCalendar';

interface DashboardCard {
  id: string;
  title: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: React.ReactNode;
  color: string;
  description?: string;
}

interface ActivityFeedItem {
  id: string;
  type: 'task' | 'integration' | 'user' | 'system' | 'notification';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error' | 'info';
  user?: string;
  metadata?: Record<string, any>;
}

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo: string;
  dueDate?: string;
  progress: number;
  tags: string[];
  estimatedTime?: string;
}

interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  logoUrl: string;
  lastSync: string;
  dataPoints: number;
  health: number;
  version: string;
}

export const Dashboard: React.FC = () => {
  return (
    <NotificationProvider position="top-right" maxNotifications={5}>
      <DashboardContent />
    </NotificationProvider>
  );
};

const DashboardContent: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCommandSearch, setShowCommandSearch] = useState(false);
  const { toast } = useToast();

  // Keyboard shortcut for command search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandSearch(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle navigation from command search
  const handleSearchNavigation = (section: string) => {
    // For now, just show a toast since sections are handled by main sidebar
    toast.info('Navigation', `Navigating to ${section} section`);
  };

  // Handle actions from command search
  const handleSearchAction = (action: string) => {
    // Handle different actions based on the action type
    switch (action) {
      case 'new-task':
        toast.success('Task Created', 'New task has been added to your workspace');
        break;
      case 'add-employee':
        toast.info('Employee Added', 'New AI employee is being configured');
        break;
      case 'upload-file':
        toast.info('File Upload', 'File upload dialog opened');
        break;
      case 'connect-app':
        toast.info('Integration', 'App connection wizard started');
        break;
      case 'generate-report':
        toast.success('Report Generated', 'Your analytics report is ready for download');
        break;
      case 'settings':
        toast.info('Settings', 'Opening system settings');
        break;
      case 'notifications':
        setShowNotifications(true);
        toast.info('Notifications', 'Viewing all notifications');
        break;
      default:
        toast.warning('Not Implemented', `Action "${action}" is coming soon`);
    }
  };

  // Time range options for dropdown
  const timeRangeOptions = [
    { value: '1d', label: 'Last 24 hours', icon: <Clock size={12} /> },
    { value: '7d', label: 'Last 7 days', icon: <Calendar size={12} /> },
    { value: '30d', label: 'Last 30 days', icon: <Calendar size={12} /> },
    { value: '90d', label: 'Last 90 days', icon: <Calendar size={12} /> }
  ];

  // Dashboard metrics cards
  const dashboardCards: DashboardCard[] = [
    {
      id: 'total-tasks',
      title: 'Total Tasks',
      value: 2847,
      change: 12.5,
      changeType: 'increase',
      icon: <CheckSquare className="h-6 w-6" />,
      color: 'bg-primary-600',
      description: 'Tasks completed this month'
    },
    {
      id: 'active-employees',
      title: 'Active AI Employees',
      value: 24,
      change: 8.2,
      changeType: 'increase',
      icon: <Users className="h-6 w-6" />,
      color: 'bg-green-500',
      description: 'AI employees currently active'
    },
    {
      id: 'integrations',
      title: 'Connected Integrations',
      value: 18,
      change: 5.1,
      changeType: 'increase',
      icon: <Zap className="h-6 w-6" />,
      color: 'bg-purple-500',
      description: 'Active integrations'
    },
    {
      id: 'efficiency',
      title: 'Efficiency Score',
      value: '94%',
      change: 3.8,
      changeType: 'increase',
      icon: <Target className="h-6 w-6" />,
      color: 'bg-orange-500',
      description: 'Overall system efficiency'
    },
    {
      id: 'files-processed',
      title: 'Files Processed',
      value: 15847,
      change: -2.1,
      changeType: 'decrease',
      icon: <FileText className="h-6 w-6" />,
      color: 'bg-indigo-500',
      description: 'Documents processed today'
    },
    {
      id: 'system-health',
      title: 'System Health',
      value: '98%',
      change: 1.2,
      changeType: 'increase',
      icon: <Monitor className="h-6 w-6" />,
      color: 'bg-emerald-500',
      description: 'Overall system status'
    }
  ];

  // Activity feed data
  const activityFeed: ActivityFeedItem[] = [
    {
      id: '1',
      type: 'task',
      title: 'Marketing Campaign Analysis',
      description: 'AI Employee Alpha completed quarterly marketing analysis',
      timestamp: '5 minutes ago',
      status: 'success',
      user: 'AI Employee Alpha'
    },
    {
      id: '2',
      type: 'integration',
      title: 'Slack Integration Updated',
      description: 'Successfully synced 45 new messages from team channels',
      timestamp: '12 minutes ago',
      status: 'success'
    },
    {
      id: '3',
      type: 'system',
      title: 'System Backup Complete',
      description: 'Automated backup completed successfully',
      timestamp: '1 hour ago',
      status: 'info'
    },
    {
      id: '4',
      type: 'user',
      title: 'New Team Member Added',
      description: 'Sarah Johnson joined the workspace',
      timestamp: '2 hours ago',
      status: 'info',
      user: 'Admin'
    },
    {
      id: '5',
      type: 'notification',
      title: 'Security Alert',
      description: 'Unusual login attempt detected and blocked',
      timestamp: '3 hours ago',
      status: 'warning'
    }
  ];

  // Recent tasks
  const recentTasks: TaskItem[] = [
    {
      id: '1',
      title: 'Customer Data Analysis',
      description: 'Analyze customer behavior patterns for Q4',
      status: 'in-progress',
      priority: 'high',
      assignedTo: 'AI Employee Beta',
      dueDate: 'Today',
      progress: 75,
      tags: ['analytics', 'customer', 'urgent'],
      estimatedTime: '2 hours'
    },
    {
      id: '2',
      title: 'Content Generation',
      description: 'Generate blog posts for upcoming product launch',
      status: 'completed',
      priority: 'medium',
      assignedTo: 'AI Employee Gamma',
      progress: 100,
      tags: ['content', 'marketing'],
      estimatedTime: '4 hours'
    },
    {
      id: '3',
      title: 'Email Campaign Setup',
      description: 'Configure automated email sequences',
      status: 'pending',
      priority: 'medium',
      assignedTo: 'AI Employee Delta',
      dueDate: 'Tomorrow',
      progress: 0,
      tags: ['email', 'automation'],
      estimatedTime: '3 hours'
    },
    {
      id: '4',
      title: 'Financial Report',
      description: 'Generate monthly financial summary',
      status: 'failed',
      priority: 'critical',
      assignedTo: 'AI Employee Alpha',
      dueDate: 'Overdue',
      progress: 25,
      tags: ['finance', 'report', 'monthly'],
      estimatedTime: '5 hours'
    }
  ];

  // Integration status
  const integrations: IntegrationItem[] = [
    {
      id: 'notion',
      name: 'Notion',
      description: 'Knowledge base and documentation',
      status: 'connected',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg',
      lastSync: '2 minutes ago',
      dataPoints: 2847,
      health: 98,
      version: 'v2.1.0'
    },
    {
      id: 'slack',
      name: 'Slack',
      description: 'Team communication platform',
      status: 'connected',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
      lastSync: '5 minutes ago',
      dataPoints: 1924,
      health: 95,
      version: 'v1.8.2'
    },
    {
      id: 'github',
      name: 'GitHub',
      description: 'Code repository and version control',
      status: 'syncing',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
      lastSync: '1 hour ago',
      dataPoints: 486,
      health: 92,
      version: 'v3.2.1'
    },
    {
      id: 'figma',
      name: 'Figma',
      description: 'Design collaboration tool',
      status: 'error',
      logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
      lastSync: '2 days ago',
      dataPoints: 0,
      health: 0,
      version: 'v1.5.4'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
      case 'connected':
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'warning':
      case 'syncing':
      case 'in-progress':
        return 'text-yellow-600 bg-yellow-100';
      case 'error':
      case 'failed':
      case 'disconnected':
        return 'text-red-600 bg-red-100';
      case 'info':
      case 'pending':
        return 'text-primary-700 bg-primary-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-red-700 bg-red-100 border-red-200';
      case 'high':
        return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'medium':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'low':
        return 'text-green-700 bg-green-100 border-green-200';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            AI Workspace Overview (24 employees active, 2,847 tasks completed)
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button className="btn-primary flex items-center gap-2">
            <Plus size={16} />
            Quick Action
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <button
            onClick={() => setShowCommandSearch(true)}
            className="w-full flex items-center gap-3 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 bg-white shadow-sm text-left"
          >
            <Search size={16} className="text-gray-400" />
            <span className="text-gray-500 flex-1">Search dashboard...</span>
            <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-gray-200 bg-gray-50 px-1.5 font-mono text-[10px] font-medium text-gray-600">
              <span className="text-xs">⌘</span>K
            </kbd>
          </button>
        </div>
        <InlineDropdown
          options={timeRangeOptions}
          value={timeRange}
          onChange={setTimeRange}
          className="w-48"
        />
        <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 bg-white shadow-sm font-medium text-gray-700">
          <Filter size={16} />
          Filter
        </button>
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors bg-white border border-gray-200 shadow-sm"
          >
            <Bell size={16} />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              3
            </span>
          </button>
        </div>
        <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors bg-white border border-gray-200 shadow-sm">
          <Settings size={16} />
        </button>
      </div>

      {/* Dashboard Content */}
      <div className="space-y-6">
        {/* Metrics Cards - matching Tasks card style */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                {dashboardCards.map((card) => (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 relative"
                  >
                    <div className="absolute top-3 right-3">
                      <span className={`text-xs font-medium flex items-center gap-1 ${
                        card.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {card.changeType === 'increase' ? (
                          <ArrowUpRight size={10} />
                        ) : (
                          <ArrowDownRight size={10} />
                        )}
                        {Math.abs(card.change)}%
                      </span>
                    </div>
                    <div className="mb-3">
                      <div className="p-2 rounded-lg bg-white border border-gray-200 w-fit">
                        <div className="text-gray-600">
                          {typeof card.icon === 'string' ? (
                            <span className="text-sm">{card.icon}</span>
                          ) : (
                            card.icon
                          )}
                        </div>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{card.value}</h3>
                    <p className="text-xs text-gray-600 mb-1">{card.title}</p>
                    {card.description && (
                      <p className="text-xs text-gray-500 line-clamp-2">{card.description}</p>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Activity and Quick Actions Section */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Recent Activity - 3 columns */}
                <div className="lg:col-span-3">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
                      <div className="flex items-center gap-2">
                        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                          <Filter size={14} className="text-gray-600" />
                        </button>
                        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                          <RefreshCw size={14} className="text-gray-600" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {activityFeed.slice(0, 6).map((item) => (
                        <div key={item.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className={`p-1.5 rounded-lg ${getStatusColor(item.status)}`}>
                            {item.type === 'task' && <CheckSquare size={12} />}
                            {item.type === 'integration' && <Zap size={12} />}
                            {item.type === 'user' && <User size={12} />}
                            {item.type === 'system' && <Monitor size={12} />}
                            {item.type === 'notification' && <Bell size={12} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="text-sm font-medium text-gray-900 truncate">{item.title}</h3>
                              <span className="text-xs text-gray-500 flex-shrink-0">{item.timestamp}</span>
                            </div>
                            <p className="text-xs text-gray-600 line-clamp-1">{item.description}</p>
                            {item.user && (
                              <span className="text-xs text-gray-500">by {item.user}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick Actions - 1 column */}
                <div className="space-y-4">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h2 className="text-base font-semibold text-gray-900 mb-3">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => toast.success('Task Created', 'New task assigned to AI Employee Beta')}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-gray-200 hover:bg-primary-50 hover:border-primary-300 transition-all duration-200 bg-white shadow-sm group"
                      >
                        <Plus size={14} className="text-gray-600 group-hover:text-primary-600 transition-colors" />
                        <span className="text-xs font-medium text-gray-900 group-hover:text-primary-700 transition-colors">New Task</span>
                      </button>
                      <button 
                        onClick={() => toast.info('AI Employee', 'Opening employee creation wizard')}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-gray-200 hover:bg-green-50 hover:border-green-300 transition-all duration-200 bg-white shadow-sm group"
                      >
                        <Users size={14} className="text-gray-600 group-hover:text-green-600 transition-colors" />
                        <span className="text-xs font-medium text-gray-900 group-hover:text-green-700 transition-colors">Add Employee</span>
                      </button>
                      <button 
                        onClick={() => toast.warning('File Upload', 'Please select a valid file format')}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-gray-200 hover:bg-purple-50 hover:border-purple-300 transition-all duration-200 bg-white shadow-sm group"
                      >
                        <FileText size={14} className="text-gray-600 group-hover:text-purple-600 transition-colors" />
                        <span className="text-xs font-medium text-gray-900 group-hover:text-purple-700 transition-colors">Upload File</span>
                      </button>
                      <button 
                        onClick={() => toast.error('Connection Failed', 'Unable to connect to the selected service')}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-gray-200 hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 bg-white shadow-sm group"
                      >
                        <Zap size={14} className="text-gray-600 group-hover:text-orange-600 transition-colors" />
                        <span className="text-xs font-medium text-gray-900 group-hover:text-orange-700 transition-colors">Connect App</span>
                      </button>
                    </div>
                  </div>

                  {/* System Status */}
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h2 className="text-base font-semibold text-gray-900 mb-3">System Status</h2>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Cpu size={12} className="text-gray-600" />
                          <span className="text-xs text-gray-700">CPU</span>
                        </div>
                        <span className="text-xs font-medium text-green-600">24%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <HardDrive size={12} className="text-gray-600" />
                          <span className="text-xs text-gray-700">Storage</span>
                        </div>
                        <span className="text-xs font-medium text-blue-600">67%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Wifi size={12} className="text-gray-600" />
                          <span className="text-xs text-gray-700">Network</span>
                        </div>
                        <span className="text-xs font-medium text-green-600">Stable</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Shield size={12} className="text-gray-600" />
                          <span className="text-xs text-gray-700">Security</span>
                        </div>
                        <span className="text-xs font-medium text-green-600">Secure</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="group cursor-pointer relative" title="View Calendar">
                  {/* Tooltip */}
                  <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                    View Calendar
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                  </div>
                  
                  <CompactCalendar />
                </div>
              </div>

              {/* Tasks and Integrations Cards - matching Tasks layout exactly */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {/* Recent Tasks Cards */}
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 relative"
                  >
                    {/* Priority Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>

                    {/* Status and Title */}
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckSquare size={14} className={getStatusColor(task.status).split(' ')[1]} />
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(task.status)}`}>
                          {task.status.replace('-', ' ')}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">{task.title}</h3>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-xs mb-3 leading-relaxed line-clamp-2">
                      {task.description}
                    </p>

                    {/* Tools Used */}
                    <div className="mb-3">
                      <h4 className="text-xs font-medium text-gray-500 mb-1">Tools:</h4>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {task.tags.slice(0, 3).map((tag) => (
                          <div key={tag} className="w-5 h-5 rounded border border-gray-200 flex items-center justify-center bg-white">
                            <span className="text-xs text-gray-600">{tag.charAt(0).toUpperCase()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Task Details */}
                    <div className="space-y-1 text-xs text-gray-500 mb-3">
                      <div className="flex items-center justify-between">
                        <span>Est: {task.estimatedTime}</span>
                        <span>Assigned to {task.assignedTo}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Progress: {task.progress}%</span>
                        {task.dueDate && (
                          <div className="flex items-center gap-1">
                            <Calendar size={10} />
                            <span>Due {task.dueDate}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Category Badge */}
                    <div className="absolute bottom-3 left-3">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                        Task
                      </span>
                    </div>
                  </div>
                ))}

                {/* Integration Status Cards */}
                {integrations.map((integration) => (
                  <div
                    key={integration.id}
                    className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 relative"
                  >
                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(integration.status)}`}>
                        {integration.status}
                      </span>
                    </div>

                    {/* Integration Icon and Title */}
                    <div className="mb-3">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center bg-white">
                          <img 
                            src={integration.logoUrl} 
                            alt={`${integration.name} logo`}
                            className="w-5 h-5 object-contain"
                          />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">{integration.name}</h3>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-xs mb-3 leading-relaxed line-clamp-2">
                      {integration.description}
                    </p>

                    {/* Integration Details */}
                    <div className="space-y-1 text-xs text-gray-500 mb-3">
                      <div className="flex items-center justify-between">
                        <span>Last sync: {integration.lastSync}</span>
                        <span>Health: {integration.health}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>{integration.dataPoints} items</span>
                        <span>v{integration.version}</span>
                      </div>
                    </div>

                    {/* Health Bar */}
                    <div className="mb-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            integration.health > 90 ? 'bg-green-500' : 
                            integration.health > 70 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${integration.health}%` }}
                        />
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        Integration
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

      {/* Command Search Dialog */}
      <DashboardSearch
        open={showCommandSearch}
        onOpenChange={setShowCommandSearch}
        onNavigate={handleSearchNavigation}
        onAction={handleSearchAction}
      />
    </div>
  );
};
