import React, { useState } from 'react';
import { useWorkspace } from '@/store/workspace';
import { AIChatSidePeek } from './AIChatSidePeek';
import { AIChatFloatingButton } from './AIChatFloatingButton';

export const DocumentCanvas: React.FC = () => {
  const { canvasTitle, setCanvasTitle } = useWorkspace();
  const [documentContent, setDocumentContent] = useState('');
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);

  return (
    <div className={`h-full w-full bg-white flex items-center justify-center relative transition-all duration-300 ease-in-out ${
      showAIChatSidePeek ? 'mr-[35vw]' : 'mr-0'
    }`}>
      {/* Main Content Container - 90% width/height, centered */}
      <div className="w-[90%] h-[90%] flex flex-col">
        {/* Project Title Input */}
        <div className="mb-4">
          <input
            type="text"
            value={canvasTitle}
            onChange={(e) => setCanvasTitle(e.target.value)}
            className="heading-primary text-primary-content bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-transparent p-0 w-full placeholder-gray-400"
            placeholder="Project Title"
            autoFocus
          />
        </div>

        {/* Document Canvas - Clean WYSIWYG Editor */}
        <div className="flex-1 bg-white">
          <div className="h-full flex justify-center">
            <div className="max-w-4xl w-full">
              <textarea
                value={documentContent}
                onChange={(e) => setDocumentContent(e.target.value)}
                className="w-full h-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 resize-none text-body-medium text-primary-content leading-relaxed placeholder-gray-400"
                placeholder="Start writing or let AI structure your document content here..."
              />
            </div>
          </div>
        </div>


      </div>

      {/* AI Chat Floating Button and SidePeek */}
      <AIChatFloatingButton onClick={() => setShowAIChatSidePeek(true)} />
      <AIChatSidePeek 
        isOpen={showAIChatSidePeek} 
        onClose={() => setShowAIChatSidePeek(false)}
      />
    </div>
  );
};
