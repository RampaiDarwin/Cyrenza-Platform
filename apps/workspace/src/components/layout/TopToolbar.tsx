import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/store/theme';
import { 
  Plus,
  Filter,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Grid3X3,
  List,
  SortAsc,
  Archive,
  Share2,
  MoreHorizontal,
  Save,
  PlayCircle,
  Pause,
  Square,
  Trash2,
  Clock,
  Activity,
  ChevronDown,
  FileUp,
  TrendingUp,
  GitBranch,
  Bell,
  Network
} from 'lucide-react';

interface TopToolbarProps {
  className?: string;
}

interface ToolbarAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'default';
  disabled?: boolean;
  hidden?: boolean;
  tooltip?: string;
  dropdown?: {
    items: Array<{
      id: string;
      label: string;
      icon?: React.ReactNode;
      action: () => void;
      disabled?: boolean;
      divider?: boolean;
    }>;
  };
}

interface ToolbarSection {
  id: string;
  actions: ToolbarAction[];
  separator?: boolean;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({ className = '' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  // Get current module from route
  const getCurrentModule = () => {
    const pathname = location.pathname;
    if (pathname.includes('/dashboard')) return 'dashboard';
    if (pathname.includes('/workspace')) return 'workspace';
    if (pathname.includes('/task-management') || pathname.includes('/tasks')) return 'tasks';
    if (pathname.includes('/ai-employees')) return 'ai-employees';
    if (pathname.includes('/analytics')) return 'analytics';
    if (pathname.includes('/ai-activity')) return 'ai-activity';
    if (pathname.includes('/integrations')) return 'integrations';
    if (pathname.includes('/files')) return 'files';
    if (pathname.includes('/messages')) return 'messages';
    if (pathname.includes('/archive')) return 'archive';
    if (pathname.includes('/settings')) return 'settings';
    if (pathname.includes('/profile')) return 'profile';
    return 'default';
  };

  const currentModule = getCurrentModule();

  // Common dropdown options
  const sortOptions = [
    { value: 'updated', label: 'Last Updated' },
    { value: 'created', label: 'Date Created' },
    { value: 'name', label: 'Name A-Z' },
    { value: 'priority', label: 'Priority' },
    { value: 'status', label: 'Status' },
  ];

  const timeRangeOptions = [
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
  ];

  // Action handlers
  const handleCreateNew = () => {
    switch (currentModule) {
      case 'tasks':
        console.log('Create new task');
        break;
      case 'ai-employees':
        console.log('Create new AI employee');
        break;
      case 'files':
        console.log('Upload new file');
        break;
      default:
        console.log('Create new item');
    }
  };

  const handleExport = () => {
    const currentDate = new Date().toISOString().split('T')[0];
    const data = {
      module: currentModule,
      exported_at: new Date().toISOString(),
      data: {
        // Add module-specific data here
        ...(currentModule === 'tasks' && { tasks: 'Task data would go here' }),
        ...(currentModule === 'ai-employees' && { employees: 'AI employee data would go here' }),
        ...(currentModule === 'analytics' && { analytics: 'Analytics data would go here' }),
        ...(currentModule === 'files' && { files: 'File data would go here' }),
      }
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyrenza_${currentModule}_export_${currentDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.json,.csv,.xlsx,.pdf,.txt,.md';
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files) {
        const files = Array.from(target.files);
        console.log(`Importing ${files.length} files for ${currentModule}:`, files);
        // Process files based on current module
        files.forEach(file => {
          console.log(`Processing file: ${file.name} (${file.type})`);
        });
      }
    };
    input.click();
  };

  const handleAnalytics = () => {
    navigate('/analytics');
  };

  const handleVersionHistory = () => {
    console.log('Opening version history for:', currentModule);
    // This could open a modal or navigate to a version history page
  };

  const handleNotifications = () => {
    console.log('Opening notifications panel');
    // This could open a notifications dropdown or panel
  };

  const handleConnections = () => {
    navigate('/integrations');
  };

  const handleRefresh = () => {
    console.log('Refresh data');
    window.location.reload();
  };

  const handleShare = () => {
    console.log('Share');
  };

  const handleBulkAction = (action: string) => {
    console.log(`Bulk action: ${action}`);
  };

  // Define toolbar configurations for each module
  const getToolbarConfig = (): ToolbarSection[] => {
    switch (currentModule) {
      case 'dashboard':
        return [
          {
            id: 'view-controls',
            actions: [
              {
                id: 'refresh',
                label: 'Refresh',
                icon: <RefreshCw size={16} />,
                action: handleRefresh,
                variant: 'outline',
                size: 'sm',
              },
              {
                id: 'time-range',
                label: 'Time Range',
                icon: <Clock size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: timeRangeOptions.map(option => ({
                    id: option.value,
                    label: option.label,
                    action: () => console.log(`Time range: ${option.value}`)
                  }))
                }
              },
            ],
          },
          {
            id: 'actions',
            actions: [
              {
                id: 'export',
                label: 'Export',
                icon: <Download size={16} />,
                action: handleExport,
                variant: 'outline',
                size: 'xs',
              },
              {
                id: 'settings',
                label: 'Settings',
                icon: <Settings size={16} />,
                action: () => navigate('/settings'),
                variant: 'ghost',
                size: 'sm',
              },
            ],
            separator: true,
          },
        ];

      case 'tasks':
        return [
          {
            id: 'create',
            actions: [
              {
                id: 'new-task',
                label: 'Home',
                icon: <Plus size={16} />,
                action: handleCreateNew,
                variant: 'default',
                size: 'sm',
              },
            ],
          },
          {
            id: 'view-controls',
            actions: [
              {
                id: 'view-mode',
                label: viewMode === 'grid' ? 'Grid View' : 'List View',
                icon: viewMode === 'grid' ? <Grid3X3 size={16} /> : <List size={16} />,
                action: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid'),
                variant: 'outline',
                size: 'sm',
              },
              {
                id: 'sort',
                label: 'Sort',
                icon: <SortAsc size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: sortOptions.map(option => ({
                    id: option.value,
                    label: option.label,
                    action: () => console.log(`Sort by: ${option.value}`)
                  }))
                }
              },
              {
                id: 'filter',
                label: 'Filter',
                icon: <Filter size={16} />,
                action: () => setFilterOpen(!filterOpen),
                variant: 'outline',
                size: 'sm',
              },
            ],
          },
          {
            id: 'actions',
            actions: [
              {
                id: 'bulk-actions',
                label: 'Actions',
                icon: <MoreHorizontal size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: [
                    {
                      id: 'play-all',
                      label: 'Run Selected',
                      icon: <PlayCircle size={14} />,
                      action: () => handleBulkAction('play')
                    },
                    {
                      id: 'pause-all',
                      label: 'Pause Selected',
                      icon: <Pause size={14} />,
                      action: () => handleBulkAction('pause')
                    },
                    { id: 'divider-1', label: '', action: () => {}, divider: true },
                    {
                      id: 'archive-selected',
                      label: 'Archive Selected',
                      icon: <Archive size={14} />,
                      action: () => handleBulkAction('archive')
                    },
                    {
                      id: 'delete-selected',
                      label: 'Delete Selected',
                      icon: <Trash2 size={14} />,
                      action: () => handleBulkAction('delete')
                    },
                    { id: 'divider-2', label: '', action: () => {}, divider: true },
                    {
                      id: 'import-tasks',
                      label: 'Import Tasks',
                      icon: <FileUp size={14} />,
                      action: handleImport
                    },
                    {
                      id: 'analytics',
                      label: 'View Analytics',
                      icon: <TrendingUp size={14} />,
                      action: handleAnalytics
                    },
                    {
                      id: 'version-history',
                      label: 'Version History',
                      icon: <GitBranch size={14} />,
                      action: handleVersionHistory
                    },
                    {
                      id: 'notifications',
                      label: 'Notifications',
                      icon: <Bell size={14} />,
                      action: handleNotifications
                    },
                    {
                      id: 'connections',
                      label: 'Connections',
                      icon: <Network size={14} />,
                      action: handleConnections
                    },
                  ]
                }
              },
              {
                id: 'export',
                label: 'Export',
                icon: <Download size={16} />,
                action: handleExport,
                variant: 'ghost',
                size: 'xs',
              },
            ],
            separator: true,
          },
        ];

      case 'ai-employees':
        return [
          {
            id: 'create',
            actions: [
              {
                id: 'new-employee',
                label: 'New AI Employee',
                icon: <Plus size={16} />,
                action: handleCreateNew,
                variant: 'default',
                size: 'sm',
              },
            ],
          },
          {
            id: 'view-controls',
            actions: [
              {
                id: 'view-mode',
                label: viewMode === 'grid' ? 'Grid View' : 'List View',
                icon: viewMode === 'grid' ? <Grid3X3 size={16} /> : <List size={16} />,
                action: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid'),
                variant: 'outline',
                size: 'sm',
              },
              {
                id: 'filter',
                label: 'Filter',
                icon: <Filter size={16} />,
                action: () => setFilterOpen(!filterOpen),
                variant: 'outline',
                size: 'sm',
              },
            ],
          },
          {
            id: 'actions',
            actions: [
              {
                id: 'monitor',
                label: 'Monitor',
                icon: <Activity size={16} />,
                action: () => navigate('/ai-activity'),
                variant: 'outline',
                size: 'sm',
              },
              {
                id: 'bulk-actions',
                label: 'Actions',
                icon: <MoreHorizontal size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: [
                    {
                      id: 'start-selected',
                      label: 'Start Selected',
                      icon: <PlayCircle size={14} />,
                      action: () => handleBulkAction('start')
                    },
                    {
                      id: 'stop-selected',
                      label: 'Stop Selected',
                      icon: <Square size={14} />,
                      action: () => handleBulkAction('stop')
                    },
                    { id: 'divider-1', label: '', action: () => {}, divider: true },
                    {
                      id: 'archive-selected',
                      label: 'Archive Selected',
                      icon: <Archive size={14} />,
                      action: () => handleBulkAction('archive')
                    },
                    { id: 'divider-2', label: '', action: () => {}, divider: true },
                    {
                      id: 'import-employees',
                      label: 'Import Employees',
                      icon: <FileUp size={14} />,
                      action: handleImport
                    },
                    {
                      id: 'analytics',
                      label: 'View Analytics',
                      icon: <TrendingUp size={14} />,
                      action: handleAnalytics
                    },
                    {
                      id: 'version-history',
                      label: 'Version History',
                      icon: <GitBranch size={14} />,
                      action: handleVersionHistory
                    },
                    {
                      id: 'notifications',
                      label: 'Notifications',
                      icon: <Bell size={14} />,
                      action: handleNotifications
                    },
                    {
                      id: 'connections',
                      label: 'Connections',
                      icon: <Network size={14} />,
                      action: handleConnections
                    },
                  ]
                }
              },
            ],
            separator: true,
          },
        ];

      case 'analytics':
        return [
          {
            id: 'view-controls',
            actions: [
              {
                id: 'time-range',
                label: 'Time Range',
                icon: <Clock size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: timeRangeOptions.map(option => ({
                    id: option.value,
                    label: option.label,
                    action: () => console.log(`Time range: ${option.value}`)
                  }))
                }
              },
              {
                id: 'refresh',
                label: 'Refresh',
                icon: <RefreshCw size={16} />,
                action: handleRefresh,
                variant: 'outline',
                size: 'sm',
              },
            ],
          },
          {
            id: 'actions',
            actions: [
              {
                id: 'export',
                label: 'Export Report',
                icon: <Download size={16} />,
                action: handleExport,
                variant: 'outline',
                size: 'xs',
              },
              {
                id: 'share',
                label: 'Share',
                icon: <Share2 size={16} />,
                action: handleShare,
                variant: 'ghost',
                size: 'xs',
              },
            ],
            separator: true,
          },
        ];

      case 'files':
        return [
          {
            id: 'create',
            actions: [
              {
                id: 'upload',
                label: 'Upload',
                icon: <Upload size={16} />,
                action: handleCreateNew,
                variant: 'default',
                size: 'sm',
              },
            ],
          },
          {
            id: 'view-controls',
            actions: [
              {
                id: 'view-mode',
                label: viewMode === 'grid' ? 'Grid View' : 'List View',
                icon: viewMode === 'grid' ? <Grid3X3 size={16} /> : <List size={16} />,
                action: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid'),
                variant: 'outline',
                size: 'sm',
              },
              {
                id: 'sort',
                label: 'Sort',
                icon: <SortAsc size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: sortOptions.map(option => ({
                    id: option.value,
                    label: option.label,
                    action: () => console.log(`Sort by: ${option.value}`)
                  }))
                }
              },
            ],
          },
          {
            id: 'actions',
            actions: [
              {
                id: 'bulk-actions',
                label: 'Actions',
                icon: <MoreHorizontal size={16} />,
                action: () => {},
                variant: 'outline',
                size: 'sm',
                dropdown: {
                  items: [
                    {
                      id: 'download-selected',
                      label: 'Download Selected',
                      icon: <Download size={14} />,
                      action: () => handleBulkAction('download')
                    },
                    {
                      id: 'share-selected',
                      label: 'Share Selected',
                      icon: <Share2 size={14} />,
                      action: () => handleBulkAction('share')
                    },
                    { id: 'divider-1', label: '', action: () => {}, divider: true },
                    {
                      id: 'archive-selected',
                      label: 'Archive Selected',
                      icon: <Archive size={14} />,
                      action: () => handleBulkAction('archive')
                    },
                    {
                      id: 'delete-selected',
                      label: 'Delete Selected',
                      icon: <Trash2 size={14} />,
                      action: () => handleBulkAction('delete')
                    },
                    { id: 'divider-2', label: '', action: () => {}, divider: true },
                    {
                      id: 'import-files',
                      label: 'Import Files',
                      icon: <FileUp size={14} />,
                      action: handleImport
                    },
                    {
                      id: 'analytics',
                      label: 'View Analytics',
                      icon: <TrendingUp size={14} />,
                      action: handleAnalytics
                    },
                    {
                      id: 'version-history',
                      label: 'Version History',
                      icon: <GitBranch size={14} />,
                      action: handleVersionHistory
                    },
                    {
                      id: 'notifications',
                      label: 'Notifications',
                      icon: <Bell size={14} />,
                      action: handleNotifications
                    },
                    {
                      id: 'connections',
                      label: 'Connections',
                      icon: <Network size={14} />,
                      action: handleConnections
                    },
                  ]
                }
              },
            ],
            separator: true,
          },
        ];

      case 'integrations':
        return [
          {
            id: 'actions',
            actions: [
              {
                id: 'add-integration',
                label: 'Add Integration',
                icon: <Plus size={16} />,
                action: handleCreateNew,
                variant: 'default',
                size: 'sm',
              },
              {
                id: 'refresh',
                label: 'Refresh Status',
                icon: <RefreshCw size={16} />,
                action: handleRefresh,
                variant: 'outline',
                size: 'sm',
              },
            ],
          },
          {
            id: 'view-controls',
            actions: [
              {
                id: 'filter',
                label: 'Filter',
                icon: <Filter size={16} />,
                action: () => setFilterOpen(!filterOpen),
                variant: 'outline',
                size: 'sm',
              },
            ],
            separator: true,
          },
        ];

      case 'settings':
        return [
          {
            id: 'actions',
            actions: [
              {
                id: 'save',
                label: 'Save Changes',
                icon: <Save size={16} />,
                action: () => console.log('Save settings'),
                variant: 'default',
                size: 'sm',
              },
              {
                id: 'export-config',
                label: 'Export Config',
                icon: <Download size={16} />,
                action: handleExport,
                variant: 'outline',
                size: 'xs',
              },
            ],
            separator: true,
          },
        ];

      default:
        return [
          {
            id: 'view-controls',
            actions: [
              {
                id: 'refresh',
                label: 'Refresh',
                icon: <RefreshCw size={16} />,
                action: handleRefresh,
                variant: 'outline',
                size: 'sm',
              },
            ],
            separator: true,
          },
        ];
    }
  };

  const toolbarConfig = getToolbarConfig();

  // Component for dropdown actions
  const DropdownAction: React.FC<{ action: ToolbarAction }> = ({ action }) => {
    const [isOpen, setIsOpen] = useState(false);

    if (!action.dropdown) {
      return (
        <Button
          variant={action.variant || 'outline'}
          size={action.size || 'sm'}
          onClick={action.action}
          disabled={action.disabled}
          title={action.tooltip}
        >
          {action.icon}
          <span>{action.label}</span>
        </Button>
      );
    }

    return (
      <div className="relative">
        <Button
          variant={action.variant || 'outline'}
          size={action.size || 'sm'}
          onClick={() => setIsOpen(!isOpen)}
          disabled={action.disabled}
          title={action.tooltip}
        >
          {action.icon}
          <span>{action.label}</span>
          <ChevronDown size={12} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </Button>

        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg border z-50 ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
              <div className="py-1">
                {action.dropdown.items.map((item) => {
                  if (item.divider) {
                    return <div key={item.id} className={`h-px my-1 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />;
                  }
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        setIsOpen(false);
                      }}
                      disabled={item.disabled}
                      className={`w-full px-3 py-2 text-left text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${isDark ? 'text-gray-300 hover:bg-[#252525]' : 'text-gray-700 hover:bg-gray-50'}`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className={`border-b px-6 py-3 transition-colors duration-200 ${isDark ? 'bg-[#121212] border-[#2a2a2a]' : 'bg-white border-gray-200'} ${className}`}>
      <div className="flex items-center justify-between">
        {/* Left side - Module name and breadcrumbs */}
        <div className="flex items-center space-x-4">
          <h2 className={`text-lg font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            {currentModule === 'ai-employees' ? 'AI Employees' : 
             currentModule === 'ai-activity' ? 'AI Activity' : 
             currentModule === 'tasks' ? 'Task Management' :
             currentModule === 'files' ? 'Files & Documents' :
             currentModule.charAt(0).toUpperCase() + currentModule.slice(1)}
          </h2>
          
          {/* Context indicator */}
          <div className="text-sm text-gray-500">
            {currentModule === 'dashboard' && '• Overview & Metrics'}
            {currentModule === 'tasks' && '• Active & Completed Tasks'}
            {currentModule === 'ai-employees' && '• Workforce Management'}
            {currentModule === 'analytics' && '• Performance Reports'}
            {currentModule === 'files' && '• Document Management'}
            {currentModule === 'integrations' && '• Connected Services'}
            {currentModule === 'settings' && '• System Configuration'}
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-1">
          {toolbarConfig.map((section, sectionIndex) => (
            <React.Fragment key={section.id}>
              <div className="flex items-center space-x-1">
                {section.actions.filter(action => !action.hidden).map((action) => (
                  <DropdownAction key={action.id} action={action} />
                ))}
              </div>
              {section.separator && sectionIndex < toolbarConfig.length - 1 && (
                <div className={`h-6 w-px mx-3 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-300'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
