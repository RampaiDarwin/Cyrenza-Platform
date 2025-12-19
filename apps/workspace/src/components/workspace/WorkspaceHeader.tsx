import React, { useState, useRef, useEffect } from 'react';
import { PanelLeft, Download, ChevronRight, PanelRight, MoreHorizontal, Share, Table, FileText } from 'lucide-react';
import { useWorkspace } from '@/store/workspace';
import { useAIEmployeesStore } from '@/store/uiStore';
import { Tooltip } from '@/components/ui/tooltip';
import { ExportModal } from './ExportModal';

interface WorkspaceHeaderProps {
  className?: string;
  showSidebarToggle?: boolean;
  onToggleSidebar?: () => void;
  onSidebarHover?: (isHovering: boolean) => void;
  // Project canvas-specific props
  canvasType?: 'table' | 'document' | null;
  onSwitchToTable?: () => void;
  onSwitchToDocument?: () => void;
  // Quick task props
  title?: string;
  subtitle?: string;
  showQuickActions?: boolean;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({ 
  className = "",
  showSidebarToggle = false,
  onToggleSidebar,
  onSidebarHover,
  canvasType = null,
  onSwitchToTable,
  onSwitchToDocument
}) => {
  // Simple translation function (placeholder for future i18n)
  const t = (key: string) => {
    const translations: Record<string, string> = {
      'workspace.home': 'Chat',
      'workspace.projects': 'Projects',
      'workspace.wiki': 'Wiki',
      'workspace.insights': 'Insights',
      'canvas.table': 'Table View',
      'canvas.document': 'Document View',
      'header.live': 'Live',
      'header.share': 'Share',
      'header.export': 'Export'
    };
    return translations[key] || key;
  };
  
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isEditingWorkflowName, setIsEditingWorkflowName] = useState(false);
  const [editingWorkflowName, setEditingWorkflowName] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const workflowNameInputRef = useRef<HTMLInputElement>(null);
  
  // Handle hover interactions
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    // Small delay to make it feel more intentional
    hoverTimeoutRef.current = setTimeout(() => {
      setShowOptionsMenu(true);
    }, 100);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setShowOptionsMenu(false);
    }, 200); // Slightly longer delay to prevent accidental closing
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);
  
  // Get workspace context for dynamic header
  const { 
    currentRoute, 
    currentPage, 
    currentProject, 
    currentAIEmployee,
    showTaskView,
    showQuickTask,
    activeTask,
    openSidePeek,
    canvasTitle,
    currentCanvasType,
    currentWorkflowName,
    setWorkflowName
  } = useWorkspace();
  
  const { selectedEmployee } = useAIEmployeesStore();

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingWorkflowName && workflowNameInputRef.current) {
      workflowNameInputRef.current.focus();
      workflowNameInputRef.current.select();
    }
  }, [isEditingWorkflowName]);

  // Handler functions for workflow name editing
  const handleWorkflowNameClick = () => {
    setEditingWorkflowName(currentWorkflowName);
    setIsEditingWorkflowName(true);
  };

  const handleWorkflowNameBlur = () => {
    setIsEditingWorkflowName(false);
    const trimmedName = editingWorkflowName.trim();
    if (trimmedName === '') {
      setWorkflowName('Untitled Workflow');
    } else if (trimmedName !== currentWorkflowName) {
      setWorkflowName(trimmedName);
    }
  };

  const handleWorkflowNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsEditingWorkflowName(false);
      const trimmedName = editingWorkflowName.trim();
      if (trimmedName === '') {
        setWorkflowName('Untitled Workflow');
      } else if (trimmedName !== currentWorkflowName) {
        setWorkflowName(trimmedName);
      }
    } else if (e.key === 'Escape') {
      setIsEditingWorkflowName(false);
      setEditingWorkflowName(currentWorkflowName);
    }
  };

  // Handler functions
  const handleShare = () => {
    // Implementation for sharing workspace/project
    navigator.share?.({
      title: 'Cyrenza Workspace',
      text: 'Check out this Cyrenza workspace',
      url: window.location.href
    }).catch(() => {
      // Fallback: copy link to clipboard
      navigator.clipboard.writeText(window.location.href);
    });
    setShowOptionsMenu(false);
  };

  const handleExport = () => {
    // Open the export modal for comprehensive export options
    setShowExportModal(true);
    setShowOptionsMenu(false);
  };

  const handleLive = () => {
    openSidePeek();
    setShowOptionsMenu(false);
  };

  const handleSwitchToTable = () => {
    onSwitchToTable?.();
    setShowOptionsMenu(false);
  };

  const handleSwitchToDocument = () => {
    onSwitchToDocument?.();
    setShowOptionsMenu(false);
  };

  // Get context-specific menu options based on current route/page
  const getContextualMenuOptions = () => {
    const options: Array<{
      label: string;
      icon: any;
      onClick: () => void;
      show: boolean;
    }> = [];

    // Canvas-specific options (when viewing a project canvas)
    if (canvasType) {
      if (canvasType !== 'table' && onSwitchToTable) {
        options.push({
          label: t('canvas.table'),
          icon: Table,
          onClick: handleSwitchToTable,
          show: true
        });
      }
      if (canvasType !== 'document' && onSwitchToDocument) {
        options.push({
          label: t('canvas.document'),
          icon: FileText,
          onClick: handleSwitchToDocument,
          show: true
        });
      }
    }

    // Route-specific options
    switch (currentRoute) {
      case 'home':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.share'),
            icon: Share,
            onClick: handleShare,
            show: true
          }
        );
        break;

      case 'projects':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.share'),
            icon: Share,
            onClick: handleShare,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
        break;

      case 'canvas':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.share'),
            icon: Share,
            onClick: handleShare,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
        break;

      case 'resources':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.share'),
            icon: Share,
            onClick: handleShare,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
        break;

      case 'insights':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
        break;

      case 'builder':
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
        break;

      default:
        // Default options for all other pages
        options.push(
          {
            label: 'Live',
            icon: PanelRight,
            onClick: handleLive,
            show: true
          },
          {
            label: t('header.share'),
            icon: Share,
            onClick: handleShare,
            show: true
          },
          {
            label: t('header.export'),
            icon: Download,
            onClick: handleExport,
            show: true
          }
        );
    }

    return options.filter(opt => opt.show);
  };

  const menuOptions = getContextualMenuOptions();

  // Generate dynamic breadcrumb based on current context
  const getDynamicBreadcrumb = () => {
    const breadcrumb: string[] = [];
    
    // Priority 1: Check if we're in a special task view
    if (showTaskView && activeTask) {
      breadcrumb.push('Task Execution');
      if (activeTask.title) {
        breadcrumb.push(activeTask.title);
      }
      return breadcrumb;
    }
    
    // Priority 2: Check for explicit routes (highest priority for navigation)
    if (currentRoute) {
      switch (currentRoute) {
        case 'home':
          breadcrumb.push(t('workspace.home'));
          break;
        case 'library':
          breadcrumb.push('Library');
          break;
        case 'canvas':
          breadcrumb.push(t('workspace.projects'));
          // Add canvas title if it exists
          if (canvasTitle && canvasTitle.trim()) {
            breadcrumb.push(canvasTitle);
          }
          break;
        case 'projects':
          breadcrumb.push(t('workspace.projects'));
          break;
        case 'resources':
          breadcrumb.push(t('workspace.wiki'));
          break;
        case 'insights':
          breadcrumb.push(t('workspace.insights'));
          break;
        case 'builder':
          breadcrumb.push('Builder');
          // Add workflow name if available
          if (currentWorkflowName && currentWorkflowName.trim()) {
            breadcrumb.push(currentWorkflowName);
          }
          break;
        case 'new-task':
          breadcrumb.push(t('workspace.home'));
          break;
        default:
          breadcrumb.push('Workspace');
      }
      return breadcrumb;
    }
    
    // Priority 3: Check for specific context (project, page, employee, canvas)
    if (currentProject) {
      // Check if we're in project creation mode by checking the project name
      if (currentProject.name === 'Create New Project') {
        breadcrumb.push('Create New Project');
      } else {
        // Only show project name when actually viewing a specific project
        breadcrumb.push(currentProject.name || 'Project');
      }
      return breadcrumb;
    }
    
    if (currentCanvasType && canvasTitle && canvasTitle.trim()) {
      // Handle case where we're in canvas mode but no explicit route
      breadcrumb.push(t('workspace.projects'));
      breadcrumb.push(canvasTitle);
      return breadcrumb;
    }
    
    if (currentPage) {
      breadcrumb.push(currentPage.title || 'Page');
      return breadcrumb;
    }
    
    if (selectedEmployee || currentAIEmployee) {
      breadcrumb.push(selectedEmployee?.name || 'AI Employee');
      return breadcrumb;
    }
    
    // Priority 4: Special case for quick task
    if (showQuickTask) {
      breadcrumb.push(t('workspace.home'));
      return breadcrumb;
    }
    
    // Default fallback
    return [t('workspace.home')];
  };


  
  const breadcrumb = getDynamicBreadcrumb();

  return (
    <header className={`h-12 bg-white dark:bg-[#121212] flex-shrink-0 flex items-center px-6 ${className}`}>
      <div className="grid grid-cols-3 items-center w-full gap-4">
        {/* Left Side - Sidebar Toggle + Breadcrumb */}
        <div className="flex items-center space-x-4 justify-start">
          {showSidebarToggle && onToggleSidebar && (
            <Tooltip content="Show sidebar (hover or click)" position="bottom">
              <button
                onClick={onToggleSidebar}
                onMouseEnter={() => onSidebarHover?.(true)}
                onMouseLeave={() => onSidebarHover?.(false)}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors group flex-shrink-0"
              >
                <PanelLeft className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100" />
              </button>
            </Tooltip>
          )}

          {/* Dynamic Breadcrumb Navigation */}
          <div className="flex items-center gap-1">
            {breadcrumb.map((item, index) => {
              const isLast = index === breadcrumb.length - 1;
              const isWorkflowName = currentRoute === 'builder' && isLast && breadcrumb.length > 1;
              
              return (
                <div key={index} className="flex items-center gap-1">
                  {index > 0 && <ChevronRight className="h-3 w-3 text-gray-400" />}
                  {isWorkflowName && isEditingWorkflowName ? (
                    <input
                      ref={workflowNameInputRef}
                      type="text"
                      value={editingWorkflowName}
                      onChange={(e) => setEditingWorkflowName(e.target.value)}
                      onBlur={handleWorkflowNameBlur}
                      onKeyDown={handleWorkflowNameKeyDown}
                      className="text-body-small text-black dark:text-white bg-transparent border-none focus:outline-none focus:ring-0 px-0 py-0 min-w-[120px]"
                      style={{ fontFamily: 'inherit' }}
                    />
                  ) : (
                    <span 
                      className={`text-body-small ${
                        isLast 
                          ? 'text-black dark:text-white' 
                          : 'text-secondary-content dark:text-gray-400'
                      } ${isWorkflowName ? 'cursor-text hover:text-gray-600 dark:hover:text-gray-300 transition-colors' : ''}`}
                      onClick={isWorkflowName ? handleWorkflowNameClick : undefined}
                      title={isWorkflowName ? 'Click to edit workflow name' : undefined}
                    >
                      {item}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center - Empty */}
        <div className="flex justify-center">
        </div>

        {/* Right Side - Quick Actions */}
        <div className="flex items-center space-x-2 justify-end">
          {/* Options Menu */}
          <div 
            className="relative" 
            ref={menuRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <Tooltip content="More options" position="bottom">
              <button 
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-neutral-900 rounded-md text-black dark:text-white hover:text-black dark:hover:text-white transition-colors"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </Tooltip>
            
            {/* Dropdown Menu */}
            {showOptionsMenu && (
              <div 
                className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-[#1a1a1a] shadow-lg border border-gray-200 dark:border-[#3a3a3a] py-1 z-50"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                {/* Render context-specific menu options */}
                <div className="flex flex-col">
                  {menuOptions.map((option, index) => (
                    <Tooltip key={index} content={option.label} position="left">
                      <button
                        onClick={option.onClick}
                        className="w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252525] flex items-center gap-2"
                      >
                        <option.icon className="w-3 h-3" />
                        {option.label}
                      </button>
                    </Tooltip>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Export Modal */}
      <ExportModal 
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </header>
  );
};
