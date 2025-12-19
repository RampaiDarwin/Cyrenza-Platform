import React, { useState, useEffect, ComponentType } from 'react';
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Rocket, 
  Users, 
  Calendar, 
  LayoutGrid, 
  LayoutList,
  Columns3 
} from 'lucide-react';
import { projectsService } from '@/services';
import { useWorkspace } from '@/store/workspace';
import { BlankCanvas } from './BlankCanvas';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';
import type { Project } from '@/types/services.types';


type ViewType = 'grid' | 'list' | 'kanban';

// Extended project type for component display
interface ProjectDisplay extends Omit<Project, 'status'> {
  status: 'planning' | 'in-progress' | 'completed' | 'review';
  icon: ComponentType<{ className?: string }>;
  collaborators: number;
  category: string;
  priority: string;
  aiEmployee: string | null;
  tasks: number;
}export const Canvas: React.FC = () => {
  const { currentWorkspace: workspace } = useWorkspace();
  const [showBlankCanvas, setShowBlankCanvas] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentView, setCurrentView] = useState<ViewType>('grid');
  const [projects, setProjects] = useState<ProjectDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  const [isAIChatFloating, setIsAIChatFloating] = useState(false);

    // Map backend status to component display status
  const mapStatus = (backendStatus: 'active' | 'completed' | 'archived'): 'planning' | 'in-progress' | 'completed' | 'review' => {
    switch (backendStatus) {
      case 'active':
        return 'in-progress';
      case 'completed':
        return 'completed';
      case 'archived':
        return 'completed';
      default:
        return 'planning';
    }
  };

  // Transform backend Project to component ProjectDisplay
  const transformProject = (project: Project): ProjectDisplay => ({
    ...project,
    status: mapStatus(project.status),
    icon: Rocket,
    collaborators: 0,
    category: (project as any).metadata?.category || 'General',
    priority: (project as any).metadata?.priority || 'medium',
    aiEmployee: (project as any).metadata?.aiEmployee || null,
    tasks: 0
  });

  // Load projects from backend
  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log('🎨 Loading projects from backend...');
        
        // Use new unified service pattern
        const response = await projectsService.list({
          team_id: workspace?.id || undefined,
          status: 'active',
        });
        
        console.log(' Projects loaded:', response);
        
        // Extract projects from service response
        const projectsData = response.success && response.data ? response.data : [];
        
        // Transform backend projects to display format
        const transformedProjects = projectsData.map(transformProject);
        setProjects(transformedProjects);
      } catch (err) {
        console.error(' Failed to load projects:', err);
        setError('Failed to load projects. Please try again.');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [workspace?.id]); // Add workspace?.id as dependency

  const handleNewCanvasClick = () => {
    setShowBlankCanvas(true);
  };

  const handleProjectClick = (projectId: string) => {
    console.log('Opening project:', projectId);
    // In real app, this would navigate to the project or open it
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % (projects.length + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + (projects.length + 1)) % (projects.length + 1));
  };

  // If user clicked "New Canvas", show the Blank Canvas
  if (showBlankCanvas) {
    return <BlankCanvas />;
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 font-normal tracking-tighter">Loading projects...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="text-center">
          <p className="text-red-600 font-normal tracking-tighter mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-black text-white font-normal tracking-tighter hover:bg-gray-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // All items in carousel (projects + create new card)
  const allItems = [
    // Create New Canvas card
    {
      id: 'new',
      type: 'create',
      component: (
        <button 
          onClick={handleNewCanvasClick}
          className="relative p-4 border w-80 h-[280px] flex flex-col bg-white border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-200 group"
        >
          {/* Type Badge and Icon */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs px-2 py-1 text-black border border-gray-200 bg-gray-50 font-normal tracking-tighter">
              NEW CANVAS
            </span>
            <div className="flex items-center justify-center w-8 h-8">
              <Plus className="w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Main Content */}
          <div className="mb-3 flex-1 overflow-hidden">
            <div className="text-center">
              <h3 className="text-lg font-normal tracking-tighter text-black mb-2 line-clamp-2">
                Create New Canvas
              </h3>
              <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed line-clamp-3">
                Start a new project workspace with templates, tools, and AI employees
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto pt-2 h-[80px] flex flex-col justify-between">
            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-2 min-h-[24px]">
              <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 border border-gray-200 font-normal tracking-tighter">
                template
              </span>
              <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 border border-white font-normal tracking-tighter">
                new project
              </span>
            </div>
            
            {/* Meta Info */}
            <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
              <span className="font-normal tracking-tighter truncate">
                Canvas Template
              </span>
              <span className="font-normal tracking-tighter">
                Quick Start
              </span>
            </div>
          </div>
        </button>
      )
    },
    // Existing projects
    ...projects.map((project: ProjectDisplay) => {
      const statusConfig: Record<string, { label: string; color: string }> = {
        active: { label: 'Active', color: 'bg-green-100 text-green-800' },
        archived: { label: 'Archived', color: 'bg-gray-100 text-gray-800' },
        template: { label: 'Template', color: 'bg-blue-100 text-blue-800' }
      };

      const priorityConfig: Record<string, string> = {
        high: 'bg-red-100 text-red-800',
        medium: 'bg-orange-100 text-orange-800',
        low: 'bg-green-100 text-green-800'
      };

      const IconComponent = project.icon || Rocket;

      return {
        id: project.id,
        type: 'project',
        component: (
          <div
            key={project.id}
            onClick={() => handleProjectClick(String(project.id))}
            className="relative p-4 border w-80 h-[280px] flex flex-col bg-[#F5F5F5] border-[#F5F5F5] hover:shadow-lg cursor-pointer group transition-all duration-200"
          >
            {/* Type Badge and Icon */}
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs px-2 py-1 text-black border border-white bg-white font-normal tracking-tighter">
                PROJECT
              </span>
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                <IconComponent className="w-4 h-4 text-gray-700" />
              </div>
            </div>

            {/* Main Content */}
            <div className="mb-3 flex-1 min-h-[120px] max-h-[120px] overflow-hidden">
              <h3 className="text-lg font-normal tracking-tighter text-black mb-1 line-clamp-2">
                {project.name}
              </h3>
              <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed break-words line-clamp-2">
                {project.description}
              </p>
              
              {/* Team and Progress Info */}
              <div className="mt-2">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{project.collaborators} members</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{project.tasks} tasks</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-2 h-[80px] flex flex-col justify-between">
              {/* Status and Priority Tags */}
              <div className="flex flex-wrap gap-1 mb-2 min-h-[24px]">
                <span className="px-2 py-0.5 text-xs bg-white text-gray-600 border border-white font-normal tracking-tighter">
                  {project.category?.toLowerCase()}
                </span>
                <span className={`px-2 py-0.5 text-xs border border-white font-normal tracking-tighter ${priorityConfig[project.priority] || 'bg-green-100 text-green-800'}`}>
                  {project.priority} priority
                </span>
                <span className={`px-2 py-0.5 text-xs border border-white font-normal tracking-tighter ${statusConfig[project.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                  {statusConfig[project.status]?.label || project.status}
                </span>
              </div>
              
              {/* Meta Info */}
              <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
                <span className="font-normal tracking-tighter truncate">
                  {project.aiEmployee || 'AI Employee'}
                </span>
                <span className="font-normal tracking-tighter">
                  {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        )
      };
    })
  ];

  // Default Canvas view with carousel
  return (
    <div className={`h-full w-full bg-white flex items-center justify-center transition-all duration-300 ease-in-out ${
      showAIChatSidePeek && !isAIChatFloating ? 'mr-[35vw]' : 'mr-0'
    }`}>
      {/* AI Chat Floating Button and SidePeek */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
        onFloatingChange={setIsAIChatFloating}
      />
      
      {/* Main Content Container - 80% width/height, centered */}
      <div className="w-[80%] h-[80%] flex flex-col">
        {/* Project Carousel Section */}
        <div className="flex flex-col gap-4">
          {/* Section Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-normal tracking-tighter text-gray-900">Projects & Canvases</h2>
            </div>
            
            <div className="flex items-center gap-4">
              {/* View Switcher */}
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded">
                <button
                  onClick={() => setCurrentView('grid')}
                  className={`p-1.5 transition-colors ${
                    currentView === 'grid'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentView('list')}
                  className={`p-1.5 transition-colors ${
                    currentView === 'list'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="List View"
                >
                  <LayoutList className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentView('kanban')}
                  className={`p-1.5 transition-colors ${
                    currentView === 'kanban'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="Kanban View"
                >
                  <Columns3 className="w-4 h-4" />
                </button>
              </div>

              {/* Carousel Controls - Only show in grid view when needed */}
              {currentView === 'grid' && allItems.length > 2 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={prevSlide}
                    className="w-8 h-8 border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center transition-colors"
                    disabled={allItems.length <= 2}
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="w-8 h-8 border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center transition-colors"
                    disabled={allItems.length <= 2}
                  >
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Content Views */}
          {currentView === 'grid' && (
            // Grid/Carousel View
            <div className="relative overflow-hidden">
              <div 
                className="flex transition-transform duration-300 ease-in-out gap-1"
                style={{ 
                  transform: `translateX(-${currentSlide * (320 + 4)}px)` // 320px card width (w-80) + 4px gap
                }}
              >
                {allItems.map((item) => (
                  <div key={item.id} className="flex-shrink-0">
                    {item.component}
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView === 'list' && (
            // List View
            <div className="bg-white border border-gray-200">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 bg-gray-50 text-xs font-normal text-gray-700 tracking-tighter">
                <div className="col-span-4">PROJECT NAME</div>
                <div className="col-span-2">TYPE</div>
                <div className="col-span-2">STATUS</div>
                <div className="col-span-1">TEAM</div>
                <div className="col-span-1">TASKS</div>
                <div className="col-span-1">PRIORITY</div>
                <div className="col-span-1">DATE</div>
              </div>
              
              {/* New Canvas Row */}
              <button 
                onClick={handleNewCanvasClick}
                className="w-full grid grid-cols-12 gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left group"
              >
                <div className="col-span-4">
                  <span className="text-sm font-normal tracking-tighter text-gray-900">Create New Canvas</span>
                </div>
                <div className="col-span-2 text-xs text-gray-500 tracking-tighter">Canvas Template</div>
                <div className="col-span-2">
                  <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 border border-white font-normal tracking-tighter">
                    new project
                  </span>
                </div>
                <div className="col-span-1 text-xs text-gray-500 tracking-tighter">-</div>
                <div className="col-span-1 text-xs text-gray-500 tracking-tighter">-</div>
                <div className="col-span-1 text-xs text-gray-500 tracking-tighter">-</div>
                <div className="col-span-1 text-xs text-gray-500 tracking-tighter">Quick Start</div>
              </button>

              {/* Project Rows */}
              {projects.map((project: ProjectDisplay) => (
                <button
                  key={project.id}
                  onClick={() => handleProjectClick(String(project.id))}
                  className="w-full grid grid-cols-12 gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className="col-span-4">
                    <div className="text-sm font-normal tracking-tighter text-gray-900">{project.name}</div>
                    <div className="text-xs text-gray-500 tracking-tighter line-clamp-1">{project.description}</div>
                  </div>
                  <div className="col-span-2 text-xs text-gray-500 tracking-tighter">{project.status}</div>
                  <div className="col-span-2">
                    <span className={`px-2 py-0.5 text-xs border border-white font-normal tracking-tighter ${
                      project.status === 'completed' ? 'bg-green-100 text-green-800' :
                      project.status === 'in-progress' ? 'bg-orange-100 text-orange-800' :
                      project.status === 'planning' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="col-span-1 text-xs text-gray-500 tracking-tighter">{project.collaborators}</div>
                  <div className="col-span-1 text-xs text-gray-500 tracking-tighter">{project.tasks}</div>
                  <div className="col-span-1">
                    <span className={`px-2 py-0.5 text-xs border border-white font-normal tracking-tighter ${
                      project.priority === 'high' ? 'bg-red-100 text-red-800' : 
                      project.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {project.priority}
                    </span>
                  </div>
                  <div className="col-span-1 text-xs text-gray-500 tracking-tighter">
                    {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </button>
              ))}
            </div>
          )}

          {currentView === 'kanban' && (
            // Kanban View
            <div className="grid grid-cols-4 gap-4">
              {/* Planning Column */}
              <div className="bg-gray-50 border border-gray-200">
                <div className="p-3 border-b border-gray-200 bg-white">
                  <h3 className="text-sm font-normal tracking-tighter text-gray-900">Planning</h3>
                  <span className="text-xs font-normal tracking-tighter text-gray-500">
                    {projects.filter(p => p.status === 'planning').length}
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  {projects.filter(p => p.status === 'planning').map((project) => {
                    const IconComponent = project.icon || Rocket;
                    return (
                    <button
                      key={project.id}
                      onClick={() => handleProjectClick(String(project.id))}
                      className="w-full p-3 bg-white border border-gray-100 hover:shadow-sm transition-all text-left group rounded-sm"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <IconComponent className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 line-clamp-2">{project.name}</h4>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 tracking-tighter line-clamp-2 mb-2">{project.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                          project.priority === 'high' ? 'bg-red-100 text-red-800' : 
                          project.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {project.priority}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Users className="w-3 h-3" />
                          <span>{project.collaborators}</span>
                        </div>
                      </div>
                    </button>
                  );
                  })}
                </div>
              </div>

              {/* In Progress Column */}
              <div className="bg-orange-50 border border-orange-200">
                <div className="p-3 border-b border-orange-200 bg-white">
                  <h3 className="text-sm font-normal tracking-tighter text-gray-900">In Progress</h3>
                  <span className="text-xs font-normal tracking-tighter text-gray-500">
                    {projects.filter(p => p.status === 'in-progress').length}
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  {projects.filter(p => p.status === 'in-progress').map((project) => {
                    const IconComponent = project.icon || Rocket;
                    return (
                    <button
                      key={project.id}
                      onClick={() => handleProjectClick(String(project.id))}
                      className="w-full p-3 bg-white border border-gray-100 hover:shadow-sm transition-all text-left group rounded-sm"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <IconComponent className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 line-clamp-2">{project.name}</h4>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 tracking-tighter line-clamp-2 mb-2">{project.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                          project.priority === 'high' ? 'bg-red-100 text-red-800' : 
                          project.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {project.priority}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Users className="w-3 h-3" />
                          <span>{project.collaborators}</span>
                        </div>
                      </div>
                    </button>
                  );
                  })}
                </div>
              </div>

              {/* Review Column */}
              <div className="bg-purple-50 border border-purple-200">
                <div className="p-3 border-b border-purple-200 bg-white">
                  <h3 className="text-sm font-normal tracking-tighter text-gray-900">Review</h3>
                  <span className="text-xs font-normal tracking-tighter text-gray-500">
                    {projects.filter(p => p.status === 'review').length}
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  {projects.filter(p => p.status === 'review').map((project) => {
                    const IconComponent = project.icon || Rocket;
                    return (
                    <button
                      key={project.id}
                      onClick={() => handleProjectClick(String(project.id))}
                      className="w-full p-3 bg-white border border-gray-100 hover:shadow-sm transition-all text-left group rounded-sm"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <IconComponent className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 line-clamp-2">{project.name}</h4>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 tracking-tighter line-clamp-2 mb-2">{project.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                          project.priority === 'high' ? 'bg-red-100 text-red-800' : 
                          project.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {project.priority}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Users className="w-3 h-3" />
                          <span>{project.collaborators}</span>
                        </div>
                      </div>
                    </button>
                  );
                  })}
                </div>
              </div>

              {/* Completed Column */}
              <div className="bg-green-50 border border-green-200">
                <div className="p-3 border-b border-green-200 bg-white">
                  <h3 className="text-sm font-normal tracking-tighter text-gray-900">Completed</h3>
                  <span className="text-xs font-normal tracking-tighter text-gray-500">
                    {projects.filter(p => p.status === 'completed').length}
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  <button 
                    onClick={handleNewCanvasClick}
                    className="w-full p-3 bg-white border border-gray-100 hover:shadow-sm transition-all text-left group rounded-sm border-dashed"
                  >
                    <div className="flex items-center justify-center py-4">
                      <Plus className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm font-normal tracking-tighter text-gray-500">Add New Project</span>
                    </div>
                  </button>
                  {projects.filter(p => p.status === 'completed').map((project) => {
                    const IconComponent = project.icon || Rocket;
                    return (
                    <button
                      key={project.id}
                      onClick={() => handleProjectClick(String(project.id))}
                      className="w-full p-3 bg-white border border-gray-100 hover:shadow-sm transition-all text-left group rounded-sm"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <IconComponent className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 line-clamp-2">{project.name}</h4>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 tracking-tighter line-clamp-2 mb-2">{project.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                          project.priority === 'high' ? 'bg-red-100 text-red-800' : 
                          project.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {project.priority}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Users className="w-3 h-3" />
                          <span>{project.collaborators}</span>
                        </div>
                      </div>
                    </button>
                  );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
