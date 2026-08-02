import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, PanelLeft } from 'lucide-react';
import { useUIStore, useChatStore } from '@/stores';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { resolveConversationTitle } from '@/lib/conversation/title';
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
}) => {
  // Simple translation function (placeholder for future i18n)
  const t = (key: string) => {
    const translations: Record<string, string> = {
      'workspace.home': 'Home',
      'workspace.session': 'Home',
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
  
  const [isEditingWorkflowName, setIsEditingWorkflowName] = useState(false);
  const [editingWorkflowName, setEditingWorkflowName] = useState('');
  const workflowNameInputRef = useRef<HTMLInputElement>(null);
  
  // Get workspace context for dynamic header from UI store
  const currentRoute = useUIStore((state) => state.navigation.currentRoute);
  const currentPage = useUIStore((state) => state.navigation.currentPage);
  const currentProject = useUIStore((state) => state.workspaceUI.currentProject);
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
          // Show conversation title directly if available, otherwise show Home.
          breadcrumb.push({ label: currentConversationTitle || t('workspace.session') });
          break;
        }
        case 'vault':
          breadcrumb.push({ 
            label: 'Vault',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'deals':
          breadcrumb.push({
            label: 'Deals',
            onClick: breadcrumbTrail.length > 0 ? () => triggerBreadcrumbReset() : undefined
          });
          break;
        case 'firm-knowledge':
          breadcrumb.push({
            label: 'Firm Intelligence',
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
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-1 text-xs font-normal tracking-[-0.025em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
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
                        <span className="absolute left-0 top-full mt-2 px-2 py-1 text-xs font-normal tracking-[-0.025em] whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] bg-foreground text-background">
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

        </div>
      </div>
    </header>
  );
};
