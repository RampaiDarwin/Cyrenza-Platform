import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bot, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/workspace';
// AIEmployeeDemo removed - not used in workspace

interface ProjectDetailHeaderProps {
  project: Project;
  className?: string;
}

export const ProjectDetailHeader: React.FC<ProjectDetailHeaderProps> = ({ 
  project, 
  className 
}) => {
  const [showAIWorkspace, setShowAIWorkspace] = useState(false);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-normal tracking-tighter text-gray-900 mb-2">
            {project.name}
          </h1>
          <p className="text-gray-600 max-w-2xl">
            {project.description}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAIWorkspace(!showAIWorkspace)}
            className={cn(
              "border-gray-200 hover:border-gray-300 transition-colors",
              showAIWorkspace && "bg-blue-50 border-blue-200 text-blue-700"
            )}
          >
            <Bot className="w-4 h-4 mr-2" />
            {showAIWorkspace ? 'Hide AI Workspace' : 'AI Workspace'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            className="border-gray-200 hover:border-gray-300"
          >
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      {/* AI Employee Workspace - Demo removed, not used in workspace */}
      {showAIWorkspace && (
        <div className="border-t border-gray-200 pt-6">
          <p className="text-sm text-gray-500">AI Employee integration placeholder</p>
        </div>
      )}
    </div>
  );
};
