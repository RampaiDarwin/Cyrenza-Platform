import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Plus, X, Edit, MoreHorizontal, Upload, Trash2, Sparkles, Download, Copy, Navigation, Palette, Focus,
  Briefcase, Target, Building, Rocket, Zap, Wrench, BarChart3, Lightbulb, Trophy, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project, ProjectTab } from '@/types/workspace';
import { RichContentEditor } from './RichContentEditor';
import { useWorkspace } from '@/store/workspace';

// Helper function to get icon component from icon name
const getIconComponent = (iconName: string) => {
  // Emoji to icon name mapping for backwards compatibility
  const emojiToIconMap: Record<string, string> = {
    '': 'briefcase',
    '': 'target', 
    '💼': 'briefcase',
    '': 'rocket',
    '⚡': 'zap',
    '🔧': 'wrench',
    '📊': 'chart',
    '': 'lightbulb',
    '🏆': 'trophy',
    '🌟': 'star',
    '🏢': 'building'
  };
  
  const iconMap: Record<string, React.ComponentType<any>> = {
    briefcase: Briefcase,
    target: Target,
    building: Building,
    rocket: Rocket,
    zap: Zap,
    wrench: Wrench,
    chart: BarChart3,
    lightbulb: Lightbulb,
    trophy: Trophy,
    star: Star
  };
  
  // Convert emoji to icon name if needed
  const normalizedIconName = emojiToIconMap[iconName] || iconName.toLowerCase();
  return iconMap[normalizedIconName] || Briefcase;
};

interface ProjectDetailViewProps {
  project: Project;
  onBack: () => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project: initialProject,
  onBack
}) => {
  const { projects, addProjectTab, updateProjectTab, deleteProjectTab, deleteProject } = useWorkspace();
  
  // Get the most up-to-date project from the store
  const project = projects[initialProject?.id] || initialProject;
  
  const [activeTabId, setActiveTabId] = useState<string>(() => {
    // Set the first tab as active by default
    return project?.customTabs?.[0]?.id || '';
  });
  const [isAddingTab, setIsAddingTab] = useState(false);
  const [newTabName, setNewTabName] = useState('');
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTabName, setEditingTabName] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Document control states
  const [showOutline, setShowOutline] = useState(false);
  const [showStyles, setShowStyles] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  // Update active tab when project changes or tabs are modified
  useEffect(() => {
    const tabs = project?.customTabs || [];
    // If no active tab is set, or the active tab no longer exists, set the first available tab
    if (!activeTabId || !tabs.find(tab => tab.id === activeTabId)) {
      if (tabs.length > 0) {
        setActiveTabId(tabs[0].id);
      }
    }
  }, [project?.customTabs, activeTabId]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showMenu && !(event.target as Element)?.closest('.menu-container')) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  // Safety check - if project is undefined/null, render error state
  if (!project) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">Project not found</h2>
          <p className="text-sm text-gray-600 mb-4">The requested project could not be loaded.</p>
          <Button 
            onClick={() => {
              console.log('Back button clicked in error state');
              onBack();
            }} 
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const tabs = project.customTabs || [];

  const handleAddTab = () => {
    if (newTabName.trim()) {
      const newTabId = addProjectTab(project.id, newTabName.trim());
      setNewTabName('');
      setIsAddingTab(false);
      
      // Set the newly added tab as active
      if (newTabId) {
        setActiveTabId(newTabId);
      }
    }
  };

  const handleAddTabKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTab();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsAddingTab(false);
      setNewTabName('');
    }
  };

  const handleEditTab = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
      setEditingTabId(tabId);
      setEditingTabName(tab.name);
    }
  };

  const handleSaveTabName = () => {
    if (editingTabId && editingTabName.trim()) {
      updateProjectTab(project.id, editingTabId, { name: editingTabName.trim() });
      setEditingTabId(null);
      setEditingTabName('');
    }
  };

  const handleEditTabKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveTabName();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setEditingTabId(null);
      setEditingTabName('');
    }
  };

  // Menu actions
  const handleImportProject = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.cyrenza';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const text = await file.text();
          const importedData = JSON.parse(text);
          // Here you would handle the imported project data
          console.log('Importing project:', importedData);
          alert('Project import feature coming soon!');
        } catch (error) {
          alert('Error importing project file');
        }
      }
    };
    input.click();
    setShowMenu(false);
  };

  const handleExportProject = () => {
    const projectData = {
      ...project,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.cyrenza`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const handleDuplicateProject = () => {
    // This would create a copy of the project
    console.log('Duplicating project:', project);
    alert('Project duplication feature coming soon!');
    setShowMenu(false);
  };

  const handleGetAISuggestions = () => {
    // This would trigger AI suggestions for the project
    console.log('Getting AI suggestions for project:', project);
    alert('AI suggestions feature coming soon!');
    setShowMenu(false);
  };

  const handleDeleteProject = () => {
    if (showDeleteConfirm) {
      deleteProject(project.id);
      onBack(); // Go back to projects list
    } else {
      setShowDeleteConfirm(true);
      setShowMenu(false);
    }
  };

  const handleDeleteTab = (tabId: string) => {
    // Allow deletion of any tab, but only if there's more than one tab
    if (tabs.length > 1) {
      deleteProjectTab(project.id, tabId);
      // If we're deleting the active tab, switch to the first remaining tab
      if (activeTabId === tabId) {
        const remainingTabs = tabs.filter(t => t.id !== tabId);
        if (remainingTabs.length > 0) {
          setActiveTabId(remainingTabs[0].id);
        }
      }
    }
  };

  const activeTab = tabs.find(tab => tab.id === activeTabId);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Document Header */}
      <div className="px-12 py-2">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div></div>
            <Button 
              onClick={onBack}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
          
          <div className="mb-2">
            <div className="flex items-center gap-3 mb-1">
              {project.icon && (
                <span className="text-xl">
                  {React.createElement(getIconComponent(project.icon), { size: 24 })}
                </span>
              )}
              <h1 className="text-2xl font-normal tracking-tighter text-gray-900 leading-tight">{project.name}</h1>
            </div>
            <p className="text-base font-normal tracking-tighter text-gray-700 mb-6">{project.description}</p>
          </div>

          {/* Custom Tab Navigation */}
          <nav className="border-b border-gray-200 mt-1">
            <div className="flex gap-0 items-center">
              {tabs.map((tab) => (
                <div key={tab.id} className="relative group">
                  {editingTabId === tab.id ? (
                    <div className="flex items-center px-2 py-1.5">
                      <input
                        type="text"
                        value={editingTabName}
                        onChange={(e) => setEditingTabName(e.target.value)}
                        onKeyDown={handleEditTabKeyDown}
                        onBlur={() => {
                          // Only save if there's content, otherwise cancel
                          if (editingTabName.trim()) {
                            handleSaveTabName();
                          } else {
                            setEditingTabId(null);
                            setEditingTabName('');
                          }
                        }}
                        className="text-sm font-normal tracking-tighter bg-transparent border-none outline-none min-w-20 focus:ring-0 focus:border-none focus:outline-none"
                        style={{ boxShadow: 'none', border: 'none', outline: 'none' }}
                        autoFocus
                        onFocus={(e) => e.target.select()}
                      />
                    </div>
                  ) : (
                    <>
                <button
                        onClick={() => setActiveTabId(tab.id)}
                  className={cn(
                          "px-2 py-1.5 text-sm font-normal tracking-tighter border-b-2 transition-colors flex items-center gap-1",
                          activeTabId === tab.id
                      ? "border-gray-900 text-gray-900 bg-gray-50"
                      : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300"
                  )}
                >
                        {tab.icon && (
                          <span className="mr-1">
                            {React.createElement(getIconComponent(tab.icon), { size: 16 })}
                          </span>
                        )}
                  {tab.name}
                </button>
                      
                      {/* Tab Controls - positioned as overlay */}
                      <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center bg-white rounded shadow-sm border border-gray-200 z-10">
                        <button
                          onClick={() => handleEditTab(tab.id)}
                          className="p-1 hover:bg-gray-100 rounded-l text-gray-400 hover:text-gray-600"
                          title="Rename tab"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        {tabs.length > 1 && (
                          <button
                            onClick={() => handleDeleteTab(tab.id)}
                            className="p-1 hover:bg-red-100 rounded-r text-gray-400 hover:text-red-600"
                            title="Delete tab"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
              
              {/* Add Tab Button */}
              {isAddingTab ? (
                <div className="flex items-center px-2 py-1.5">
                  <input
                    type="text"
                    value={newTabName}
                    onChange={(e) => setNewTabName(e.target.value)}
                    onKeyDown={handleAddTabKeyDown}
                    onBlur={() => {
                      // Only save if there's content, otherwise cancel
                      if (newTabName.trim()) {
                        handleAddTab();
                      } else {
                        setIsAddingTab(false);
                        setNewTabName('');
                      }
                    }}
                    placeholder="Tab name"
                    className="text-sm font-normal tracking-tighter bg-transparent border-none outline-none min-w-20 placeholder-gray-400 focus:ring-0 focus:border-none focus:outline-none"
                    style={{ boxShadow: 'none', border: 'none', outline: 'none' }}
                    autoFocus
                  />
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingTab(true)}
                  className="px-2 py-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Add new tab"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          </nav>
        </div>
      </div>

      {/* Document Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-12 py-2">
          {/* Project Actions Menu */}
          <div className="flex justify-end items-center gap-1 mb-2">
            {/* Document Controls */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowOutline(!showOutline)}
              className={cn(
                "text-gray-600 hover:text-gray-900 p-2",
                showOutline && "bg-gray-100"
              )}
              title="Document Outline"
            >
              <Navigation className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowStyles(!showStyles)}
              className={cn(
                "text-gray-600 hover:text-gray-900 p-2",
                showStyles && "bg-gray-100"
              )}
              title="Document Styles"
            >
              <Palette className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFocusMode(!focusMode)}
              className={cn(
                "text-gray-600 hover:text-gray-900 p-2",
                focusMode && "bg-gray-100"
              )}
              title={focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
            >
              <Focus className="w-4 h-4" />
            </Button>
            
            {/* Project Options Menu */}
            <div className="relative menu-container">
              <Button 
                onClick={() => setShowMenu(!showMenu)}
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-gray-900 p-2"
                title="Project options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
              
              {showMenu && (
                <>
                  {/* Backdrop to close menu */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowMenu(false)}
                  />
                  
                  {/* Menu dropdown */}
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                    <button
                      onClick={handleImportProject}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <Upload className="w-4 h-4" />
                      Import Project
                    </button>
                    
                    <button
                      onClick={handleExportProject}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <Download className="w-4 h-4" />
                      Export Project
                    </button>
                    
                    <button
                      onClick={handleDuplicateProject}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate Project
                    </button>
                    
                    <div className="border-t border-gray-100 my-1" />
                    
                    <button
                      onClick={handleGetAISuggestions}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <Sparkles className="w-4 h-4" />
                      Cy AI Suggestions
                    </button>
                    
                    <div className="border-t border-gray-100 my-1" />
                    
                    <button
                      onClick={handleDeleteProject}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Project
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="py-8">
            {activeTab ? (
              <CustomTabContent 
                project={project} 
                tab={activeTab}
                showOutline={showOutline}
                showStyles={showStyles}
                focusMode={focusMode}
              />
            ) : tabs.length === 0 ? (
              <EmptyProjectState onAddTab={() => setIsAddingTab(true)} />
            ) : (
              <div className="text-center text-gray-500 py-12">
                Select a tab to view content
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowDeleteConfirm(false)}
          />
          
          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white shadow-xl border border-gray-200 p-6 max-w-md mx-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
        </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Project</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone</p>
    </div>
              </div>
              
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete "<strong>{project.name}</strong>"? 
                All project data, tabs, and content will be permanently lost.
              </p>
              
              <div className="flex gap-3 justify-end">
                <Button 
                  onClick={() => setShowDeleteConfirm(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDeleteProject}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete Project
                </Button>
        </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Reusable component for custom tab content
const CustomTabContent: React.FC<{ 
  project: Project; 
  tab: ProjectTab;
  showOutline: boolean;
  showStyles: boolean;
  focusMode: boolean;
}> = ({ project, tab, showOutline, showStyles, focusMode }) => {
  const { projects, updateProjectTab } = useWorkspace();
  
  // Get the most up-to-date tab from the store
  const currentProject = projects[project.id] || project;
  const currentTab = currentProject?.customTabs?.find(t => t.id === tab.id) || tab;

  return (
    <div className="space-y-8">
      <section>
        <div className="min-h-96">
          <RichContentEditor
            tab={currentTab}
            onUpdateTab={(tabId, updates) => {
              updateProjectTab(project.id, tabId, updates);
            }}
            showOutline={showOutline}
            showStyles={showStyles}
            focusMode={focusMode}
          />
        </div>
      </section>
    </div>
  );
};

// Empty state when no tabs exist
const EmptyProjectState: React.FC<{ onAddTab: () => void }> = ({ onAddTab }) => {
  return (
    <div className="text-center py-12">
      <div className="mb-4">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Plus className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">No tabs yet</h3>
        <p className="text-sm text-gray-600 mb-6">
          Create your first tab to start organizing your project content
        </p>
        <Button onClick={onAddTab} variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Add your first tab
        </Button>
        </div>
    </div>
  );
};
