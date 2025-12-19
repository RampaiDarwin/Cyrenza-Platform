import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  History,
  GitBranch,
  Eye,
  RotateCcw,
  FileText,
  Edit,
  Plus
} from 'lucide-react';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface VersionEntry {
  id: string;
  version: string;
  timestamp: string;
  author: string;
  type: 'task' | 'config' | 'workflow' | 'data';
  changes: string[];
  description: string;
  size: string;
  restored?: boolean;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  isOpen,
  onClose
}) => {
  const [selectedType, setSelectedType] = useState<'all' | 'task' | 'config' | 'workflow' | 'data'>('all');

  // Mock version history data
  const versionHistory: VersionEntry[] = [
    {
      id: '1',
      version: 'v2.4.1',
      timestamp: '2 hours ago',
      author: 'System',
      type: 'task',
      changes: [
        'Updated task completion algorithm',
        'Improved error handling',
        'Added new output format options'
      ],
      description: 'Enhanced task processing capabilities with better error recovery',
      size: '2.1 MB'
    },
    {
      id: '2',
      version: 'v2.4.0',
      timestamp: '1 day ago',
      author: 'Admin',
      type: 'config',
      changes: [
        'Modified tool selection criteria',
        'Updated notification settings',
        'Changed default timeout values'
      ],
      description: 'Configuration updates for improved performance',
      size: '1.8 MB'
    },
    {
      id: '3',
      version: 'v2.3.5',
      timestamp: '3 days ago',
      author: 'System',
      type: 'workflow',
      changes: [
        'Added new workflow template',
        'Fixed workflow execution bug',
        'Improved parallel processing'
      ],
      description: 'Workflow system enhancements and bug fixes',
      size: '3.2 MB',
      restored: true
    },
    {
      id: '4',
      version: 'v2.3.4',
      timestamp: '1 week ago',
      author: 'Admin',
      type: 'data',
      changes: [
        'Updated knowledge base',
        'Added new training data',
        'Improved response accuracy'
      ],
      description: 'Knowledge base update with new training data',
      size: '15.7 MB'
    },
    {
      id: '5',
      version: 'v2.3.3',
      timestamp: '2 weeks ago',
      author: 'System',
      type: 'task',
      changes: [
        'Fixed task scheduling issue',
        'Updated priority calculation',
        'Added task dependency handling'
      ],
      description: 'Task management system improvements',
      size: '1.9 MB'
    }
  ];

  const filteredHistory = versionHistory.filter(entry => 
    selectedType === 'all' || entry.type === selectedType
  );

  const getTypeColor = (type: VersionEntry['type']) => {
    switch (type) {
      case 'task': return 'bg-blue-100 text-blue-700';
      case 'config': return 'bg-purple-100 text-purple-700';
      case 'workflow': return 'bg-green-100 text-green-700';
      case 'data': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeIcon = (type: VersionEntry['type']) => {
    switch (type) {
      case 'task': return FileText;
      case 'config': return Edit;
      case 'workflow': return GitBranch;
      case 'data': return Plus;
      default: return FileText;
    }
  };

  const handleRestore = (versionId: string) => {
    console.log('Restoring version:', versionId);
    // Handle version restore logic here
  };

  const handlePreview = (versionId: string) => {
    console.log('Previewing version:', versionId);
    // Handle version preview logic here
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-normal tracking-tighter">
            <History className="w-4 h-4" />
            Version History
          </DialogTitle>
        </DialogHeader>

        {/* Compact Filter */}
        <div className="mb-4">
          <select 
            value={selectedType} 
            onChange={(e) => setSelectedType(e.target.value as typeof selectedType)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-normal tracking-tighter"
          >
            <option value="all">All Types</option>
            <option value="task">Tasks</option>
            <option value="config">Config</option>
            <option value="workflow">Workflows</option>
            <option value="data">Data</option>
          </select>
        </div>

        {/* Compact Version List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {filteredHistory.map((entry, index) => {
            const TypeIcon = getTypeIcon(entry.type);
            const isLatest = index === 0;
            
            return (
              <div 
                key={entry.id} 
                className={`border rounded-lg p-3 text-sm ${
                  entry.restored ? 'border-green-300 bg-green-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TypeIcon className="w-4 h-4 text-gray-600" />
                    <span className="font-normal tracking-tighter">{entry.version}</span>
                    {isLatest && (
                      <Badge className="bg-blue-100 text-blue-700 text-xs font-normal tracking-tighter">Current</Badge>
                    )}
                    {entry.restored && (
                      <Badge className="bg-green-100 text-green-700 text-xs font-normal tracking-tighter">Restored</Badge>
                    )}
                  </div>
                  <Badge className={`text-xs font-normal tracking-tighter ${getTypeColor(entry.type)}`}>
                    {entry.type}
                  </Badge>
                </div>
                
                <p className="text-gray-600 mb-2 font-normal tracking-tighter">{entry.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="font-normal tracking-tighter">{entry.timestamp} • {entry.author}</span>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handlePreview(entry.id)}
                      className="h-6 px-2 text-xs font-normal tracking-tighter"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                    {!isLatest && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleRestore(entry.id)}
                        className="h-6 px-2 text-xs font-normal tracking-tighter"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredHistory.length === 0 && (
          <div className="text-center py-6">
            <History className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-600 font-normal tracking-tighter">No version history found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
