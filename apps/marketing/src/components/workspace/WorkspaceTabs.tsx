import React, { useState, useRef, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Tab {
  id: string;
  title: string;
  type: 'home' | 'project' | 'canvas';
  icon?: React.ComponentType<{ className?: string }>;
  isPinned?: boolean;
  isActive: boolean;
  canClose: boolean;
  projectId?: string;
}

interface WorkspaceTabsProps {
  tabs: Tab[];
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabReorder: (fromIndex: number, toIndex: number) => void;
  onNewTab?: () => void;
  className?: string;
}

export const WorkspaceTabs: React.FC<WorkspaceTabsProps> = ({
  tabs,
  onTabClick,
  onTabClose,
  onTabReorder,
  onNewTab,
  className
}) => {
  const [draggedTab, setDraggedTab] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ tabId: string; x: number; y: number } | null>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(event.target as Node)) {
        setContextMenu(null);
      }
    };

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [contextMenu]);

  const handleDragStart = (e: React.DragEvent, tabId: string) => {
    setDraggedTab(tabId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    // Allow drop if dragging a different tab
  };

  const handleDragLeave = () => {
    // Clean up drag state if needed
  };

  const handleDrop = (e: React.DragEvent, targetTabId: string) => {
    e.preventDefault();
    if (draggedTab && draggedTab !== targetTabId) {
      const fromIndex = tabs.findIndex(tab => tab.id === draggedTab);
      const toIndex = tabs.findIndex(tab => tab.id === targetTabId);
      onTabReorder(fromIndex, toIndex);
    }
    setDraggedTab(null);
  };

  const handleDragEnd = () => {
    setDraggedTab(null);
  };

  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    setContextMenu({
      tabId,
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleContextMenuAction = (action: string, tabId: string) => {
    switch (action) {
      case 'close':
        onTabClose(tabId);
        break;
      case 'closeOthers':
        tabs.forEach(tab => {
          if (tab.id !== tabId && tab.canClose) {
            onTabClose(tab.id);
          }
        });
        break;
      case 'duplicate':
        // Handle duplication logic
        console.log('Duplicate tab:', tabId);
        break;
      case 'pin':
        // Handle pin/unpin logic
        console.log('Toggle pin tab:', tabId);
        break;
    }
    setContextMenu(null);
  };



  return (
    <div className={cn("flex bg-[#e6e6e6] h-full", className)}>
      {/* Tabs Container */}
      <div 
        ref={tabsContainerRef}
        className="flex flex-1 overflow-x-auto scrollbar-hide h-full"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {tabs.map((tab) => {
          const isDragging = draggedTab === tab.id;
          
          return (
            <div
              key={tab.id}
              draggable={!tab.isPinned}
              onDragStart={(e) => handleDragStart(e, tab.id)}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, tab.id)}
              onDragEnd={handleDragEnd}
              onContextMenu={(e) => handleContextMenu(e, tab.id)}
              className={cn(
                "group relative flex items-center min-w-0 px-3 cursor-pointer transition-all duration-150",
                "select-none border-r border-[#d0d0d0] h-full",
                isDragging && "opacity-50",
                tab.isActive ? "bg-white shadow-sm" : "bg-[#f0f0f0] hover:bg-[#f5f5f5]"
              )}
              onClick={() => onTabClick(tab.id)}
              style={{ 
                maxWidth: '240px', 
                minWidth: '140px'
              }}
            >
              {/* Pin indicator */}
              {tab.isPinned && (
                <div className="absolute top-1.5 left-2 w-1 h-1 bg-gray-500 rounded-full" />
              )}
              
              {/* Tab content */}
              <div className="flex items-center min-w-0 flex-1">
                <span className={cn(
                  "text-sm font-normal tracking-tight truncate",
                  tab.isActive ? "text-gray-900" : "text-gray-600"
                )}>
                  {tab.title}
                </span>
              </div>
              
              {/* Close button */}
              {tab.canClose && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTabClose(tab.id);
                  }}
                  className={cn(
                    "ml-1 w-4 h-4 rounded-full flex items-center justify-center transition-all duration-150",
                    "opacity-0 group-hover:opacity-100",
                    "hover:bg-gray-200"
                  )}
                >
                  <X className="w-2.5 h-2.5 text-gray-500" />
                </button>
              )}
            </div>
          );
        })}
      </div>
      
      {/* New Tab Button */}
      {onNewTab && (
        <button
          onClick={onNewTab}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          title="New tab"
        >
          <Plus className="w-4 h-4" />
        </button>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          className="fixed bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1 min-w-[140px]"
          style={{
            left: contextMenu.x,
            top: contextMenu.y
          }}
        >
          <button
            onClick={() => handleContextMenuAction('close', contextMenu.tabId)}
            className="w-full px-3 py-2 text-left text-sm font-normal tracking-tight hover:bg-gray-100 transition-colors"
          >
            Close tab
          </button>
          <button
            onClick={() => handleContextMenuAction('closeOthers', contextMenu.tabId)}
            className="w-full px-3 py-2 text-left text-sm font-normal tracking-tight hover:bg-gray-100 transition-colors"
          >
            Close other tabs
          </button>
          <hr className="my-1 border-gray-200" />
          <button
            onClick={() => handleContextMenuAction('duplicate', contextMenu.tabId)}
            className="w-full px-3 py-2 text-left text-sm font-normal tracking-tight hover:bg-gray-100 transition-colors"
          >
            Duplicate tab
          </button>
          <button
            onClick={() => handleContextMenuAction('pin', contextMenu.tabId)}
            className="w-full px-3 py-2 text-left text-sm font-normal tracking-tight hover:bg-gray-100 transition-colors"
          >
            {tabs.find(t => t.id === contextMenu.tabId)?.isPinned ? 'Unpin tab' : 'Pin tab'}
          </button>
        </div>
      )}
    </div>
  );
};
