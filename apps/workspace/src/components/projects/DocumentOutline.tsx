import React from 'react';
import { 
  FileText, 
  ChevronRight, 
  Hash,
  List,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ContentBlock } from '@/types/workspace';

interface DocumentOutlineProps {
  blocks: ContentBlock[];
  isVisible: boolean;
  onToggle: () => void;
  onNavigateToBlock: (blockId: string) => void;
  activeBlockId?: string;
}

interface OutlineItem {
  id: string;
  title: string;
  level: number;
  type: string;
  children: OutlineItem[];
}

export const DocumentOutline: React.FC<DocumentOutlineProps> = ({
  blocks,
  isVisible,
  onToggle,
  onNavigateToBlock,
  activeBlockId
}) => {
  // Generate outline from blocks
  const generateOutline = (blocks: ContentBlock[]): OutlineItem[] => {
    const outline: OutlineItem[] = [];
    
    blocks.forEach(block => {
      if (block.type.startsWith('heading')) {
        const level = parseInt(block.type.replace('heading', ''));
        const title = block.content || 'Untitled';
        
        outline.push({
          id: block.id,
          title: title.substring(0, 50) + (title.length > 50 ? '...' : ''),
          level,
          type: block.type,
          children: []
        });
      } else if (block.type === 'table' || block.type === 'kanban' || block.type === 'timeline') {
        outline.push({
          id: block.id,
          title: `${block.type.charAt(0).toUpperCase() + block.type.slice(1)} Block`,
          level: 0,
          type: block.type,
          children: []
        });
      }
    });
    
    return outline;
  };

  const outlineItems = generateOutline(blocks);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="absolute top-10 right-0 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-800">Document Outline</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-6 w-6 p-0 hover:bg-gray-100"
        >
          <ChevronRight className="h-3 w-3" />
        </Button>
      </div>

      {/* Outline Content */}
      <div className="flex-1 overflow-y-auto p-2">
        {outlineItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Eye className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-xs">Add headings to see document structure</p>
          </div>
        ) : (
          <div className="space-y-1">
            {outlineItems.map((item) => (
              <OutlineItemComponent
                key={item.id}
                item={item}
                isActive={activeBlockId === item.id}
                onNavigate={onNavigateToBlock}
              />
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="border-t border-gray-100 p-2 text-xs text-gray-500">
        <div className="flex justify-between">
          <span>{blocks.length} blocks</span>
          <span>{outlineItems.length} headings</span>
        </div>
      </div>
    </div>
  );
};

const OutlineItemComponent: React.FC<{
  item: OutlineItem;
  isActive: boolean;
  onNavigate: (blockId: string) => void;
}> = ({ item, isActive, onNavigate }) => {
  const getIcon = (type: string) => {
    if (type.startsWith('heading')) return Hash;
    if (type === 'table') return List;
    return FileText;
  };

  const Icon = getIcon(item.type);
  const indentLevel = item.type.startsWith('heading') ? item.level - 1 : 0;

  return (
    <button
      onClick={() => onNavigate(item.id)}
      className={cn(
        "w-full text-left p-2 rounded text-xs hover:bg-gray-50 transition-colors",
        "flex items-center gap-2",
        isActive && "bg-gray-100 text-black font-medium"
      )}
      style={{ paddingLeft: `${8 + indentLevel * 12}px` }}
    >
      <Icon className="h-3 w-3 text-gray-400 flex-shrink-0" />
      <span className="truncate">{item.title}</span>
    </button>
  );
};
