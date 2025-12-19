import { useState } from 'react';
import { useWorkspace } from '@/store/workspace';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';

interface ProjectPageProps {
  projectId: string;
}

interface ProjectPageData {
  id: string;
  name: string;
  isEmpty: boolean;
  content?: any;
}

export default function ProjectPageNew({ projectId }: ProjectPageProps) {
  const { projects } = useWorkspace();
  
  const project = projects[projectId];

  // Page management state
  const [projectPages, setProjectPages] = useState<ProjectPageData[]>([
    { id: '1', name: 'Overview', isEmpty: false },
    { id: '2', name: 'Tasks', isEmpty: true },
    { id: '3', name: 'Documentation', isEmpty: true }
  ]);
  const currentPageIndex = 0; // Always show first page

  const currentPage = projectPages[currentPageIndex];

  // AI Chat Side Peek state
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);

  return (
    <div className={`h-full bg-gray-50 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 transition-all duration-300 ease-in-out ${
      showAIChatSidePeek ? 'mr-[35vw]' : 'mr-0'
    }`}>
      <div className="min-h-full bg-white rounded-lg shadow-sm border border-gray-200 m-4">

        {/* Main Content - Notion Style */}
        {currentPage.isEmpty ? (
          /* Compact Empty State */
          <div className="flex flex-col items-center justify-center min-h-full text-center px-6">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {currentPage.name} is empty
            </h3>
            <p className="text-gray-500 mb-6 max-w-sm text-sm">
              Start writing, or press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">+</kbd> to add content
            </p>
            <button 
              onClick={() => {
                const updatedPages = [...projectPages];
                updatedPages[currentPageIndex] = { ...currentPage, isEmpty: false };
                setProjectPages(updatedPages);
              }}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors text-sm"
            >
              Start writing
            </button>
          </div>
        ) : (
          /* Project Content Area */
          <div className="h-full max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg border border-gray-200 h-full">
              <div className="p-8">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  {project?.name || 'Project'}
                </h3>
                <p className="text-gray-600 mb-8">
                  {project?.description || 'No description available.'}
                </p>
                <div className="text-center text-gray-500">
                  <p>Project content will be displayed here.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Chat Floating Button and SidePeek */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
      />
    </div>
  );
}
