import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Type, 
  List, 
  CheckSquare, 
  Quote, 
  Minus, 
  Table, 
  Clock, 
  Kanban, 
  Image, 
  Video, 
  File, 
  Link, 
  BarChart, 
  LineChart, 
  PieChart, 
  Calendar,
  Code,
  Calculator,
  ChevronRight,
  AlertCircle,
  Grid3X3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ContentBlock, ContentBlockType, ProjectTab } from '@/types/workspace';
import {
  TextBlock,
  HeadingBlock,
  ListBlock,
  CheckboxBlock,
  QuoteBlock,
  DividerBlock,
  CodeBlock,
  CalloutBlock,
  TableBlock,
  PlaceholderBlock
} from './blocks/BlockComponents';
import { DocumentOutline } from './DocumentOutline';
import { StylePanel } from './StylePanel';

interface RichContentEditorProps {
  tab: ProjectTab;
  onUpdateTab: (tabId: string, updates: { blocks?: ContentBlock[] }) => void;
  showOutline?: boolean;
  showStyles?: boolean;
  focusMode?: boolean;
}

export const RichContentEditor: React.FC<RichContentEditorProps> = ({
  tab,
  onUpdateTab,
  showOutline = false,
  showStyles = false,
  focusMode = false
}) => {
  const [blocks, setBlocks] = useState<ContentBlock[]>(tab.blocks || []);
  const [showBlockMenu, setShowBlockMenu] = useState<string | null>(null);
  const [editingBlock, setEditingBlock] = useState<string | null>(null);
  
  // New state for Word + Notion hybrid features
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [currentStyle, setCurrentStyle] = useState<any>(null);

  const blockMenuRef = useRef<HTMLDivElement>(null);

  const blockTypes: Array<{
    type: ContentBlockType;
    icon: React.ReactNode;
    label: string;
    description: string;
    category: 'basic' | 'media' | 'database' | 'advanced';
  }> = [
    // Basic blocks
    { type: 'text', icon: <Type className="w-4 h-4" />, label: 'Text', description: 'Just start writing with plain text', category: 'basic' },
    { type: 'heading1', icon: <Type className="w-4 h-4" />, label: 'Heading 1', description: 'Big section heading', category: 'basic' },
    { type: 'heading2', icon: <Type className="w-4 h-4" />, label: 'Heading 2', description: 'Medium section heading', category: 'basic' },
    { type: 'heading3', icon: <Type className="w-4 h-4" />, label: 'Heading 3', description: 'Small section heading', category: 'basic' },
    { type: 'bulleted-list', icon: <List className="w-4 h-4" />, label: 'Bulleted list', description: 'Create a simple bulleted list', category: 'basic' },
    { type: 'numbered-list', icon: <List className="w-4 h-4" />, label: 'Numbered list', description: 'Create a list with numbering', category: 'basic' },
    { type: 'checkbox', icon: <CheckSquare className="w-4 h-4" />, label: 'To-do list', description: 'Track tasks with checkboxes', category: 'basic' },
    { type: 'quote', icon: <Quote className="w-4 h-4" />, label: 'Quote', description: 'Capture a quote', category: 'basic' },
    { type: 'divider', icon: <Minus className="w-4 h-4" />, label: 'Divider', description: 'Visually divide blocks', category: 'basic' },
    { type: 'callout', icon: <AlertCircle className="w-4 h-4" />, label: 'Callout', description: 'Make writing stand out', category: 'basic' },
    { type: 'toggle', icon: <ChevronRight className="w-4 h-4" />, label: 'Toggle', description: 'Create a toggle list', category: 'basic' },
    { type: 'code', icon: <Code className="w-4 h-4" />, label: 'Code', description: 'Capture a code snippet', category: 'basic' },
    
    // Media blocks
    { type: 'image', icon: <Image className="w-4 h-4" />, label: 'Image', description: 'Upload or embed an image', category: 'media' },
    { type: 'video', icon: <Video className="w-4 h-4" />, label: 'Video', description: 'Upload or embed a video', category: 'media' },
    { type: 'file', icon: <File className="w-4 h-4" />, label: 'File', description: 'Upload a file', category: 'media' },
    { type: 'link-preview', icon: <Link className="w-4 h-4" />, label: 'Web bookmark', description: 'Save a link as a visual bookmark', category: 'media' },
    { type: 'embed', icon: <Link className="w-4 h-4" />, label: 'Embed', description: 'Embed from 500+ apps', category: 'media' },
    
    // Database blocks
    { type: 'table', icon: <Table className="w-4 h-4" />, label: 'Table', description: 'Add a table to organize data', category: 'database' },
    { type: 'board', icon: <Kanban className="w-4 h-4" />, label: 'Board view', description: 'Kanban board to organize items', category: 'database' },
    { type: 'list-view', icon: <List className="w-4 h-4" />, label: 'List view', description: 'Simple list to organize items', category: 'database' },
    { type: 'timeline', icon: <Clock className="w-4 h-4" />, label: 'Timeline', description: 'Visualize project timeline', category: 'database' },
    { type: 'calendar', icon: <Calendar className="w-4 h-4" />, label: 'Calendar', description: 'Calendar view for dates', category: 'database' },
    { type: 'gallery', icon: <Grid3X3 className="w-4 h-4" />, label: 'Gallery', description: 'Gallery of images', category: 'database' },
    
    // Advanced blocks
    { type: 'chart-bar', icon: <BarChart className="w-4 h-4" />, label: 'Bar chart', description: 'Visualize data with bars', category: 'advanced' },
    { type: 'chart-line', icon: <LineChart className="w-4 h-4" />, label: 'Line chart', description: 'Show trends over time', category: 'advanced' },
    { type: 'chart-pie', icon: <PieChart className="w-4 h-4" />, label: 'Pie chart', description: 'Show parts of a whole', category: 'advanced' },
    { type: 'math', icon: <Calculator className="w-4 h-4" />, label: 'Math equation', description: 'Display mathematical notation', category: 'advanced' },
  ];

  const addBlock = (type: ContentBlockType, afterId?: string) => {
    const newBlock: ContentBlock = {
      id: generateId(),
      type,
      content: getDefaultContent(type),
      properties: {},
      children: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const newBlocks = [...blocks];
    if (afterId) {
      const afterIndex = blocks.findIndex(b => b.id === afterId);
      newBlocks.splice(afterIndex + 1, 0, newBlock);
    } else {
      newBlocks.push(newBlock);
    }

    // For certain block types, automatically add a text block after them
    const shouldAddTextBlock = ['heading1', 'heading2', 'heading3', 'divider', 'quote'].includes(type);
    
    if (shouldAddTextBlock) {
      const textBlock: ContentBlock = {
        id: generateId(),
        type: 'text',
        content: '',
        properties: {},
        children: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      if (afterId) {
        const afterIndex = blocks.findIndex(b => b.id === afterId);
        newBlocks.splice(afterIndex + 2, 0, textBlock); // Insert after the new block
      } else {
        newBlocks.push(textBlock);
      }
      
      setBlocks(newBlocks);
      onUpdateTab(tab.id, { blocks: newBlocks });
      setShowBlockMenu(null);
      setEditingBlock(textBlock.id); // Focus the new text block
      return textBlock.id;
    } else {
      setBlocks(newBlocks);
      onUpdateTab(tab.id, { blocks: newBlocks });
      setShowBlockMenu(null);
      setEditingBlock(newBlock.id);
      return newBlock.id;
    }
  };

  const updateBlock = (blockId: string, updates: Partial<ContentBlock>) => {
    const newBlocks = blocks.map(block => 
      block.id === blockId 
        ? { ...block, ...updates, updatedAt: new Date() }
        : block
    );
    setBlocks(newBlocks);
    onUpdateTab(tab.id, { blocks: newBlocks });
  };

  const deleteBlock = (blockId: string) => {
    const newBlocks = blocks.filter(block => block.id !== blockId);
    setBlocks(newBlocks);
    onUpdateTab(tab.id, { blocks: newBlocks });
  };

  const getDefaultContent = (type: ContentBlockType): any => {
    switch (type) {
      case 'text':
        return '';
      case 'heading1':
      case 'heading2':
      case 'heading3':
        return '';
      case 'bulleted-list':
      case 'numbered-list':
        return [''];
      case 'checkbox':
        return [{ text: '', checked: false }];
      case 'quote':
        return '';
      case 'table':
        return {
          headers: ['Column 1', 'Column 2'],
          rows: [['', '']]
        };
      case 'chart-bar':
      case 'chart-line':
      case 'chart-pie':
        return {
          title: 'Chart Title',
          data: [],
          labels: []
        };
      default:
        return '';
    }
  };

  const createBlockAfter = (blockId: string, type: ContentBlockType = 'text') => {
    const blockIndex = blocks.findIndex(b => b.id === blockId);
    const newBlock: ContentBlock = {
      id: generateId(),
      type,
      content: '',
      properties: {},
      children: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const newBlocks = [...blocks];
    newBlocks.splice(blockIndex + 1, 0, newBlock);
    
    setBlocks(newBlocks);
    onUpdateTab(tab.id, { blocks: newBlocks });
    setEditingBlock(newBlock.id);
  };

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  // New handler functions for Word + Notion features
  const handleStyleChange = (style: any) => {
    setCurrentStyle(style);
    // Apply style to current block or selection
  };

  const navigateToBlock = (blockId: string) => {
    setActiveBlockId(blockId);
    // Scroll to block
    const element = document.getElementById(`block-${blockId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const categories = {
    basic: 'Basic blocks',
    media: 'Media',
    database: 'Database',
    advanced: 'Advanced'
  };

  return (
    <div className={cn("relative rich-content-editor", focusMode && "max-w-4xl mx-auto")}>
      {/* Document Structure & Style Panels */}
      <DocumentOutline
        blocks={blocks}
        isVisible={showOutline}
        onToggle={() => {}} // Controlled by parent
        onNavigateToBlock={navigateToBlock}
        activeBlockId={activeBlockId || undefined}
      />
      
      <StylePanel
        isVisible={showStyles}
        onToggle={() => {}} // Controlled by parent
        currentStyle={currentStyle}
        onStyleChange={handleStyleChange}
      />

      {/* Main Editor Content */}
      <div className={cn(
        "space-y-1 transition-all duration-300 relative",
        focusMode && "pt-8 pb-20"
      )}>
        {blocks.length === 0 ? (
          <EmptyState onAddBlock={() => addBlock('text')} />
        ) : (
          blocks.map((block) => (
            <div 
              key={block.id} 
              id={`block-${block.id}`}
              className={cn(
                "group relative"
              )}
            >
              <BlockRenderer 
                block={block}
                isEditing={editingBlock === block.id}
                onUpdate={updateBlock}
                onDelete={deleteBlock}
                onStartEdit={() => {
                  setEditingBlock(block.id);
                  setActiveBlockId(block.id);
                }}
                onStopEdit={() => setEditingBlock(null)}
                onCreateBlockAfter={(type) => createBlockAfter(block.id, type)}
              />
              
              {/* Notion-style hover controls */}
              <div className="absolute -left-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                {/* Drag handle */}
                <button className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-grab">
                  ⋮⋮
                </button>
                
                {/* Add block button */}
                <Button
                  onClick={() => setShowBlockMenu(block.id)}
                  className="w-6 h-6 p-0 bg-white hover:bg-gray-100 text-gray-500 border border-gray-200 rounded"
                  variant="ghost"
                  size="sm"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>

              {/* Block menu */}
              {showBlockMenu === block.id && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setShowBlockMenu(null)}
                  />
                  <div 
                    ref={blockMenuRef}
                    className="absolute left-0 top-8 w-80 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto"
                  >
                    {Object.entries(categories).map(([categoryKey, categoryLabel]) => (
                      <div key={categoryKey}>
                        <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {categoryLabel}
                        </div>
                        {blockTypes
                          .filter(blockType => blockType.category === categoryKey)
                          .map(blockType => (
                            <button
                              key={blockType.type}
                              onClick={() => addBlock(blockType.type, block.id)}
                              className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
                            >
                              {blockType.icon}
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {blockType.label}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {blockType.description}
                                </div>
                              </div>
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};// Empty state component - Word/Notion inspired
const EmptyState: React.FC<{ onAddBlock: () => void }> = ({ onAddBlock }) => {
  return (
    <div className="py-4">
      <div 
        className="text-gray-400 text-base cursor-text hover:text-gray-600 transition-colors min-h-6"
        onClick={onAddBlock}
      >
        Type '/' for commands, or just start writing...
      </div>
    </div>
  );
};

// Block renderer component
const BlockRenderer: React.FC<{
  block: ContentBlock;
  isEditing: boolean;
  onUpdate: (blockId: string, updates: Partial<ContentBlock>) => void;
  onDelete: (blockId: string) => void;
  onStartEdit: () => void;
  onStopEdit: () => void;
  onCreateBlockAfter?: (type: ContentBlockType) => void;
}> = ({ block, isEditing, onUpdate, onDelete, onStartEdit, onStopEdit, onCreateBlockAfter }) => {
  
  const renderBlock = () => {
    const props = { block, isEditing, onUpdate, onDelete, onStartEdit, onStopEdit, onCreateBlockAfter };
    
    switch (block.type) {
      case 'text':
        return <TextBlock {...props} />;
      
      case 'heading1':
        return <HeadingBlock {...props} level={1} />;
      
      case 'heading2':
        return <HeadingBlock {...props} level={2} />;
      
      case 'heading3':
        return <HeadingBlock {...props} level={3} />;
      
      case 'bulleted-list':
        return <ListBlock {...props} ordered={false} />;
      
      case 'numbered-list':
        return <ListBlock {...props} ordered={true} />;
      
      case 'checkbox':
        return <CheckboxBlock {...props} />;
      
      case 'quote':
        return <QuoteBlock {...props} />;
      
      case 'divider':
        return <DividerBlock {...props} />;
      
      case 'code':
        return <CodeBlock {...props} />;
      
      case 'callout':
        return <CalloutBlock {...props} />;
      
      case 'table':
        return <TableBlock {...props} />;
      
      // Advanced blocks - show placeholders for now
      case 'image':
        return <PlaceholderBlock {...props} blockType="Image" />;
      
      case 'video':
        return <PlaceholderBlock {...props} blockType="Video" />;
      
      case 'file':
        return <PlaceholderBlock {...props} blockType="File" />;
      
      case 'link-preview':
        return <PlaceholderBlock {...props} blockType="Link Preview" />;
      
      case 'embed':
        return <PlaceholderBlock {...props} blockType="Embed" />;
      
      case 'board':
        return <PlaceholderBlock {...props} blockType="Board View" />;
      
      case 'list-view':
        return <PlaceholderBlock {...props} blockType="List View" />;
      
      case 'timeline':
        return <PlaceholderBlock {...props} blockType="Timeline" />;
      
      case 'calendar':
        return <PlaceholderBlock {...props} blockType="Calendar" />;
      
      case 'gallery':
        return <PlaceholderBlock {...props} blockType="Gallery" />;
      
      case 'chart-bar':
        return <PlaceholderBlock {...props} blockType="Bar Chart" />;
      
      case 'chart-line':
        return <PlaceholderBlock {...props} blockType="Line Chart" />;
      
      case 'chart-pie':
        return <PlaceholderBlock {...props} blockType="Pie Chart" />;
      
      case 'math':
        return <PlaceholderBlock {...props} blockType="Math Equation" />;
      
      case 'toggle':
        return <PlaceholderBlock {...props} blockType="Toggle List" />;
      
      default:
        return <PlaceholderBlock {...props} blockType={block.type} />;
    }
  };

  return (
    <div className={cn(
      "relative group rounded transition-colors",
      isEditing && ""
    )}>
      {renderBlock()}
      
      {/* Block actions */}
      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          onClick={() => onDelete(block.id)}
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0 text-gray-400 hover:text-red-600"
        >
          ×
        </Button>
      </div>
    </div>
  );
};
