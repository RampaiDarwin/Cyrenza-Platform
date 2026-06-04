import React, { useState, useRef, useEffect } from 'react';
import { Download, ChevronRight, MoreHorizontal, Share, Table, FileText, PanelLeft, Copy, Trash2, Keyboard, HelpCircle, FolderPlus, CloudUpload, Settings } from 'lucide-react';
import { useUIStore, useAgentsStore, useChatStore } from '@/stores';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { resolveConversationTitle } from '@/lib/conversation/title';
import { ExportModal } from './ExportModal';
import { ConversationArtifactsButton } from './ConversationArtifactsButton';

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
      'workspace.home': 'Sessions',
      'workspace.session': 'Sessions',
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
  
  // Get workspace context for dynamic header from UI store
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const currentPage = useUIStore((state) => state.navigation.currentPage);
  const currentProject = useUIStore((state) => state.workspaceUI.currentProject);
  const currentAIEmployee = useUIStore((state) => state.workspaceUI.currentAIEmployee);
  const showTaskView = useUIStore((state) => state.workspaceUI.showTaskView);
  const showQuickTask = useUIStore((state) => state.workspaceUI.showQuickTask);
  const activeTask = useUIStore((state) => state.workspaceUI.activeTask);
  const canvasTitle = useUIStore((state) => state.workspaceUI.canvasTitle);
  const currentCanvasType = useUIStore((state) => state.workspaceUI.currentCanvasType);
  const currentWorkflowName = useUIStore((state) => state.workspaceUI.currentWorkflowName);
  const setWorkflowName = useUIStore((state) => state.setWorkflowName);
  const breadcrumbTrail = useUIStore((state) => state.navigation.breadcrumbTrail);
  const triggerBreadcrumbReset = useUIStore((state) => state.triggerBreadcrumbReset);
  
  // Get current conversation title — check Zustand first (has streaming titles),
  // fall back to React Query (has persisted server titles), then fall back
  // gracefully via resolveConversationTitle (first user message snippet,
  // "Generating title…" placeholder while streaming, or "New Session").
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const zustandConversations = useChatStore((state) => state.conversations);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const isStreaming = useChatStore((state) => state.streaming.isStreaming);
  const streamingConversationId = useChatStore((state) => state.currentConversationId);
  const { conversations: rqConversations } = useFlatConversations();
  const currentConversationTitle = currentConversationId
    ? (() => {
        const rawTitle =
          zustandConversations.get(currentConversationId)?.title
          || rqConversations.find((c) => c.id === currentConversationId)?.title
          || '';
        const rqConv = rqConversations.find((c) => c.id === currentConversationId);
        const messages = messagesByConversation.get(currentConversationId) || [];
        const firstUserMessage = messages.find((m) => m.role === 'user')?.content;
        return resolveConversationTitle({
          title: rawTitle,
          firstUserMessage,
          lastMessage: rqConv?.last_message,
          isStreamingWithoutTitle:
            isStreaming
            && currentConversationId === streamingConversationId
            && !rawTitle.trim(),
        });
      })()
    : '';
  
  // Get selected employee from agents store
  const selectedEmployee = useAgentsStore((state) => state.selectedAgentId);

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
    type MenuOption = { label: string; icon: any; onClick: () => void; separator?: boolean };
    const options: MenuOption[] = [];

    // Route-specific actions
    switch (currentRoute) {
      case 'session':
        options.push(
          { label: 'Share conversation', icon: Share, onClick: handleShare },
          { label: 'Export as PDF', icon: Download, onClick: handleExport },
          { label: 'Copy link', icon: Copy, onClick: () => navigator.clipboard.writeText(window.location.href) },
          { label: 'Clear conversation', icon: Trash2, onClick: () => {/* TODO */} },
        );
        break;

      case 'vault':
        options.push(
          { label: 'Upload files', icon: CloudUpload, onClick: () => {/* handled by FolderView */} },
          { label: 'Create folder', icon: FolderPlus, onClick: () => {/* TODO */} },
          { label: 'Export all', icon: Download, onClick: handleExport },
        );
        break;

      case 'records':
        options.push(
          { label: 'Export artifacts', icon: Download, onClick: handleExport },
          { label: 'Share', icon: Share, onClick: handleShare },
        );
        break;

      case 'workflows':
        options.push(
          { label: 'Create template', icon: FileText, onClick: () => {/* TODO */} },
          { label: 'Export', icon: Download, onClick: handleExport },
        );
        break;

      case 'settings':
        options.push(
          { label: 'Reset to defaults', icon: Settings, onClick: () => {/* TODO */} },
        );
        break;

      default:
        options.push(
          { label: 'Share', icon: Share, onClick: handleShare },
          { label: 'Export', icon: Download, onClick: handleExport },
        );
    }

    // Canvas-specific
    if (canvasType) {
      if (canvasType !== 'table' && onSwitchToTable) {
        options.push({ label: 'Switch to table', icon: Table, onClick: handleSwitchToTable });
      }
      if (canvasType !== 'document' && onSwitchToDocument) {
        options.push({ label: 'Switch to document', icon: FileText, onClick: handleSwitchToDocument });
      }
    }

    // Universal actions — always at the bottom
    options.push(
      { label: 'Keyboard shortcuts', icon: Keyboard, onClick: () => {/* TODO: open shortcuts modal */}, separator: true },
      { label: 'Help & feedback', icon: HelpCircle, onClick: () => window.open('https://github.com/anthropics/claude-code/issues', '_blank') },
    );

    return options;
  };

  const menuOptions = getContextualMenuOptions();

  // Generate dynamic breadcrumb based on current context
  const getDynamicBreadcrumb = (): { label: string; onClick?: () => void }[] => {
    const breadcrumb: { label: string; onClick?: () => void }[] = [];
    
    // Priority 1: Check if we're in a special task view
    if (showTaskView && activeTask) {
      breadcrumb.push({ label: 'Task Execution' });
      const taskObj = activeTask as { title?: string };
      if (taskObj.title) {
        breadcrumb.push({ label: taskObj.title });
      }
      return breadcrumb;
    }
    
    // Priority 2: Check for explicit routes (highest priority for navigation)
    if (currentRoute) {
      switch (currentRoute) {
        case 'home':
        case 'session': {
          // Show conversation title directly if available, otherwise show "Sessions"
          breadcrumb.push({ label: currentConversationTitle || t('workspace.session') });
          break;
        }
        case 'vault':
          breadcrumb.push({ 
            label: 'Vault',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'records':
          breadcrumb.push({ 
            label: 'Records',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'workflows':
          breadcrumb.push({
            label: 'Workflows',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'briefs':
          breadcrumb.push({
            label: 'Briefs',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'history':
          breadcrumb.push({
            label: 'History',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'canvas':
          breadcrumb.push({ label: t('workspace.projects') });
          // Add canvas title if it exists
          if (canvasTitle && canvasTitle.trim()) {
            breadcrumb.push({ label: canvasTitle });
          }
          break;
        case 'projects':
          breadcrumb.push({ label: t('workspace.projects') });
          break;
        case 'resources':
          breadcrumb.push({ label: t('workspace.wiki') });
          break;
        case 'insights':
          breadcrumb.push({ label: t('workspace.insights') });
          break;
        case 'connections':
          breadcrumb.push({ label: 'Connections' });
          break;
        case 'settings':
          breadcrumb.push({ label: 'Settings' });
          break;
        case 'workspace-settings':
          breadcrumb.push({ label: 'Workspace Settings' });
          break;
        case 'billing':
          breadcrumb.push({ label: 'Billing' });
          break;
        case 'import':
          breadcrumb.push({ label: 'Import' });
          break;
        case 'builder':
          breadcrumb.push({ label: 'Builder' });
          // Add workflow name if available
          if (currentWorkflowName && currentWorkflowName.trim()) {
            breadcrumb.push({ label: currentWorkflowName });
          }
          break;
        case 'new-task':
          breadcrumb.push({ label: t('workspace.home') });
          break;
        default:
          breadcrumb.push({ label: 'Workspace' });
      }
      
      // Append breadcrumb trail items from store
      if (breadcrumbTrail.length > 0) {
        breadcrumbTrail.forEach((item: { label: string; onClick?: () => void }) => {
          breadcrumb.push({ label: item.label, onClick: item.onClick });
        });
      }
      
      return breadcrumb;
    }
    
    // Priority 3: Check for specific context (project, page, employee, canvas)
    if (currentProject) {
      // currentProject is now just an ID string
      breadcrumb.push({ label: `Project: ${currentProject}` });
      return breadcrumb;
    }
    
    if (currentCanvasType && canvasTitle && canvasTitle.trim()) {
      // Handle case where we're in canvas mode but no explicit route
      breadcrumb.push({ label: t('workspace.projects') });
      breadcrumb.push({ label: canvasTitle });
      return breadcrumb;
    }
    
    if (currentPage) {
      // currentPage is now just an ID string
      breadcrumb.push({ label: `Page: ${currentPage}` });
      return breadcrumb;
    }
    
    if (selectedEmployee || currentAIEmployee) {
      // selectedEmployee and currentAIEmployee are now ID strings
      breadcrumb.push({ label: `AI Employee: ${selectedEmployee || currentAIEmployee}` });
      return breadcrumb;
    }
    
    // Priority 4: Special case for quick task
    if (showQuickTask) {
      breadcrumb.push({ label: t('workspace.home') });
      return breadcrumb;
    }
    
    // Default fallback
    return [{ label: t('workspace.home') }];
  };


  
  const breadcrumb = getDynamicBreadcrumb();

  return (
    // Header sits inside the canvas; no border-b — the top fade scrim on the
    // scroll area below provides the visual separation between header and content.
    <header className={`h-[52px] flex-shrink-0 flex items-center ${showSidebarToggle ? 'px-3' : 'px-6'} ${className}`}>
      <div className="grid grid-cols-3 items-center w-full gap-4">
        {/* Left Side - Sidebar Toggle + Breadcrumb */}
        <div className="flex items-center space-x-4 justify-start">
          {showSidebarToggle && onToggleSidebar && (
            <div className="relative group">
              <button
                onClick={onToggleSidebar}
                onMouseEnter={() => onSidebarHover?.(true)}
                onMouseLeave={() => onSidebarHover?.(false)}
                className="p-1.5 hover:bg-accent rounded transition-colors flex-shrink-0"
              >
                <PanelLeft className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100" />
              </button>
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
                Show sidebar
              </span>
            </div>
          )}

          {/* Dynamic Breadcrumb Navigation */}
          <div className="flex items-center gap-1">
            {breadcrumb.map((item, index) => {
              const isLast = index === breadcrumb.length - 1;
              const isWorkflowName = currentRoute === 'builder' && isLast && breadcrumb.length > 1;
              const isClickable = !isLast && item.onClick;
              
              return (
                <div key={index} className="flex items-center gap-1">
                  {index > 0 && <ChevronRight className="h-3 w-3 text-gray-400" />}
                  {isWorkflowName && isEditingWorkflowName ? (
                    <input
                      ref={workflowNameInputRef}
                      type="text"
                      value={editingWorkflowName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingWorkflowName(e.target.value)}
                      onBlur={handleWorkflowNameBlur}
                      onKeyDown={handleWorkflowNameKeyDown}
                      className="text-body-small text-black dark:text-white bg-transparent border-none focus:outline-none focus:ring-0 px-0 py-0 min-w-[120px]"
                      style={{ fontFamily: 'inherit' }}
                    />
                  ) : (
                    isWorkflowName || isClickable ? (
                      <div className="relative group">
                        <span 
                          className={`text-body-small ${
                            isLast 
                              ? 'text-black dark:text-white' 
                              : 'text-secondary-content dark:text-gray-400'
                          } ${isWorkflowName ? 'cursor-text hover:text-gray-600 dark:hover:text-gray-300 transition-colors' : ''} ${isClickable ? 'cursor-pointer hover:text-black dark:hover:text-white transition-colors' : ''}`}
                          onClick={isWorkflowName ? handleWorkflowNameClick : isClickable ? item.onClick : undefined}
                        >
                          {item.label}
                        </span>
                        <span className="absolute left-0 top-full mt-2 px-2 py-1 text-xs font-normal tracking-[-0.07em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
                          {isWorkflowName ? 'Click to edit workflow name' : `Go back to ${item.label}`}
                        </span>
                      </div>
                    ) : (
                      <span 
                        className={`text-body-small ${
                          isLast 
                            ? 'text-black dark:text-white' 
                            : 'text-secondary-content dark:text-gray-400'
                        }`}
                      >
                        {item.label}
                      </span>
                    )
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
        <div className="flex items-center space-x-1 justify-end">
          {/* Conversation artifacts chip (v4 April 2026) — only in session view with an active conversation */}
          {(currentRoute === 'home' || currentRoute === 'session') && currentConversationId && (
            <ConversationArtifactsButton conversationId={currentConversationId} />
          )}

          {/* Options Menu */}
          <div
            className="relative"
            ref={menuRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button 
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-neutral-900 rounded-md text-black dark:text-white hover:text-black dark:hover:text-white transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            
            {/* Dropdown Menu */}
            {showOptionsMenu && (
              <div 
                className="absolute right-0 top-full mt-1 w-36 bg-popover shadow-lg border border-border py-1 z-50 rounded-lg overflow-hidden"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <div className="flex flex-col">
                  {menuOptions.map((option, index) => (
                    <React.Fragment key={index}>
                      {option.separator && index > 0 && (
                        <div className="my-1 mx-1.5 border-t border-border" />
                      )}
                      <button
                        onClick={option.onClick}
                        className="w-[calc(100%-12px)] mx-1.5 px-2 py-1.5 text-left text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-accent flex items-center gap-2 rounded-lg"
                      >
                        <option.icon className="w-3 h-3" />
                        {option.label}
                      </button>
                    </React.Fragment>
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
