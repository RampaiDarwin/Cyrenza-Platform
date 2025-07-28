import React, { useState, useEffect } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  CommandSeparator,
} from './Command';
import {
  Search,
  Plus,
  Users,
  FileText,
  Zap,
  CheckSquare,
  Calendar,
  Settings,
  BarChart3,
  Home,
  MessageSquare,
  Archive,
  Briefcase,
  Bell,
  User,
  Monitor,
  Activity,
  TrendingUp,
  Download,
  Upload
} from 'lucide-react';

interface SearchItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  icon: React.ReactNode;
  action: () => void;
  shortcut?: string;
}

interface DashboardSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate?: (section: string) => void;
  onAction?: (action: string) => void;
}

export const DashboardSearch: React.FC<DashboardSearchProps> = ({
  open,
  onOpenChange,
  onNavigate,
  onAction
}) => {
  const [searchValue, setSearchValue] = useState('');

  // Reset search when dialog closes
  useEffect(() => {
    if (!open) {
      setSearchValue('');
    }
  }, [open]);

  // Search items for the dashboard
  const searchItems: SearchItem[] = [
    // Navigation
    {
      id: 'nav-overview',
      title: 'Overview',
      description: 'Dashboard overview and metrics',
      category: 'Navigation',
      icon: <Home size={16} />,
      action: () => {
        onNavigate?.('overview');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-analytics',
      title: 'Analytics',
      description: 'Performance metrics and reports',
      category: 'Navigation',
      icon: <BarChart3 size={16} />,
      action: () => {
        onNavigate?.('analytics');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-employees',
      title: 'AI Employees',
      description: 'Manage AI workforce',
      category: 'Navigation',
      icon: <Users size={16} />,
      action: () => {
        onNavigate?.('ai-employees');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-tasks',
      title: 'Task Management',
      description: 'View and manage tasks',
      category: 'Navigation',
      icon: <CheckSquare size={16} />,
      action: () => {
        onNavigate?.('tasks');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-integrations',
      title: 'Integrations',
      description: 'Connected apps and services',
      category: 'Navigation',
      icon: <Zap size={16} />,
      action: () => {
        onNavigate?.('integrations');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-files',
      title: 'Files & Documents',
      description: 'File management and storage',
      category: 'Navigation',
      icon: <FileText size={16} />,
      action: () => {
        onNavigate?.('files');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-workflows',
      title: 'Workflows',
      description: 'Automated processes',
      category: 'Navigation',
      icon: <Briefcase size={16} />,
      action: () => {
        onNavigate?.('workflows');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-calendar',
      title: 'Calendar',
      description: 'Schedule and events',
      category: 'Navigation',
      icon: <Calendar size={16} />,
      action: () => {
        onNavigate?.('calendar');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-messages',
      title: 'Messages',
      description: 'Team communication',
      category: 'Navigation',
      icon: <MessageSquare size={16} />,
      action: () => {
        onNavigate?.('messages');
        onOpenChange(false);
      }
    },
    {
      id: 'nav-archive',
      title: 'Archive',
      description: 'Archived items',
      category: 'Navigation',
      icon: <Archive size={16} />,
      action: () => {
        onNavigate?.('archive');
        onOpenChange(false);
      }
    },

    // Quick Actions
    {
      id: 'action-new-task',
      title: 'Create New Task',
      description: 'Start a new task for AI employees',
      category: 'Quick Actions',
      icon: <Plus size={16} />,
      action: () => {
        onAction?.('new-task');
        onOpenChange(false);
      },
      shortcut: '⌘T'
    },
    {
      id: 'action-add-employee',
      title: 'Add AI Employee',
      description: 'Create a new AI employee',
      category: 'Quick Actions',
      icon: <Users size={16} />,
      action: () => {
        onAction?.('add-employee');
        onOpenChange(false);
      },
      shortcut: '⌘E'
    },
    {
      id: 'action-upload-file',
      title: 'Upload File',
      description: 'Upload documents or files',
      category: 'Quick Actions',
      icon: <Upload size={16} />,
      action: () => {
        onAction?.('upload-file');
        onOpenChange(false);
      },
      shortcut: '⌘U'
    },
    {
      id: 'action-connect-app',
      title: 'Connect Integration',
      description: 'Add new app integration',
      category: 'Quick Actions',
      icon: <Zap size={16} />,
      action: () => {
        onAction?.('connect-app');
        onOpenChange(false);
      },
      shortcut: '⌘I'
    },
    {
      id: 'action-generate-report',
      title: 'Generate Report',
      description: 'Create analytics report',
      category: 'Quick Actions',
      icon: <BarChart3 size={16} />,
      action: () => {
        onAction?.('generate-report');
        onOpenChange(false);
      },
      shortcut: '⌘R'
    },

    // System Actions
    {
      id: 'system-settings',
      title: 'System Settings',
      description: 'Configure system preferences',
      category: 'System',
      icon: <Settings size={16} />,
      action: () => {
        onAction?.('settings');
        onOpenChange(false);
      }
    },
    {
      id: 'system-notifications',
      title: 'Notifications',
      description: 'View all notifications',
      category: 'System',
      icon: <Bell size={16} />,
      action: () => {
        onAction?.('notifications');
        onOpenChange(false);
      }
    },
    {
      id: 'system-profile',
      title: 'User Profile',
      description: 'Manage your profile',
      category: 'System',
      icon: <User size={16} />,
      action: () => {
        onAction?.('profile');
        onOpenChange(false);
      }
    },
    {
      id: 'system-health',
      title: 'System Health',
      description: 'Check system status',
      category: 'System',
      icon: <Monitor size={16} />,
      action: () => {
        onAction?.('system-health');
        onOpenChange(false);
      }
    },

    // Data & Analytics
    {
      id: 'data-export',
      title: 'Export Data',
      description: 'Download your data',
      category: 'Data & Analytics',
      icon: <Download size={16} />,
      action: () => {
        onAction?.('export-data');
        onOpenChange(false);
      }
    },
    {
      id: 'data-performance',
      title: 'Performance Metrics',
      description: 'View detailed performance data',
      category: 'Data & Analytics',
      icon: <TrendingUp size={16} />,
      action: () => {
        onAction?.('performance-metrics');
        onOpenChange(false);
      }
    },
    {
      id: 'data-activity',
      title: 'Activity Log',
      description: 'View system activity',
      category: 'Data & Analytics',
      icon: <Activity size={16} />,
      action: () => {
        onAction?.('activity-log');
        onOpenChange(false);
      }
    }
  ];

  // Filter items based on search
  const filteredItems = searchItems.filter(item =>
    item.title.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.category.toLowerCase().includes(searchValue.toLowerCase())
  );

  // Group items by category
  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, SearchItem[]>);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search dashboard, actions, or navigation..."
        value={searchValue}
        onValueChange={setSearchValue}
      />
      <CommandList>
        {Object.keys(groupedItems).length === 0 ? (
          <CommandEmpty>
            <div className="flex flex-col items-center gap-1.5 py-2">
              <Search size={20} className="text-gray-400" />
              <p className="text-sm">No results found</p>
              <p className="text-xs text-gray-500">
                Try searching for navigation, actions, or settings
              </p>
            </div>
          </CommandEmpty>
        ) : (
          Object.entries(groupedItems).map(([category, items], categoryIndex) => (
            <div key={category}>
              {categoryIndex > 0 && <CommandSeparator />}
              <CommandGroup heading={category}>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={() => item.action()}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="text-gray-600 flex-shrink-0">
                        {item.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 text-sm truncate">{item.title}</div>
                        {item.description && (
                          <div className="text-xs text-gray-500 truncate">{item.description}</div>
                        )}
                      </div>
                      {item.shortcut && (
                        <CommandShortcut>{item.shortcut}</CommandShortcut>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </div>
          ))
        )}
      </CommandList>
    </CommandDialog>
  );
};
