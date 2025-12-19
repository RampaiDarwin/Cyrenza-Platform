import React from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Highlighter,
  Palette,
  Link,
  MoreHorizontal,
  Type,
  List,
  ListOrdered,
  Quote,
  Minus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FormattingToolbarProps {
  isVisible: boolean;
  position?: { x: number; y: number };
  onFormat: (format: string, value?: string) => void;
  activeFormats?: Set<string>;
}

export const FormattingToolbar: React.FC<FormattingToolbarProps> = ({
  isVisible,
  position,
  onFormat,
  activeFormats = new Set()
}) => {
  if (!isVisible) return null;

  const formatButtons = [
    // Text formatting
    { icon: Bold, format: 'bold', tooltip: 'Bold (Ctrl+B)' },
    { icon: Italic, format: 'italic', tooltip: 'Italic (Ctrl+I)' },
    { icon: Underline, format: 'underline', tooltip: 'Underline (Ctrl+U)' },
    { icon: Strikethrough, format: 'strikethrough', tooltip: 'Strikethrough' },
    
    // Separator
    { separator: true },
    
    // Alignment
    { icon: AlignLeft, format: 'align-left', tooltip: 'Align Left' },
    { icon: AlignCenter, format: 'align-center', tooltip: 'Align Center' },
    { icon: AlignRight, format: 'align-right', tooltip: 'Align Right' },
    { icon: AlignJustify, format: 'align-justify', tooltip: 'Justify' },
    
    // Separator
    { separator: true },
    
    // Styling
    { icon: Highlighter, format: 'highlight', tooltip: 'Highlight' },
    { icon: Palette, format: 'color', tooltip: 'Text Color' },
    { icon: Link, format: 'link', tooltip: 'Insert Link (Ctrl+K)' },
    
    // Separator
    { separator: true },
    
    // Block types
    { icon: Type, format: 'heading', tooltip: 'Heading' },
    { icon: List, format: 'bullet-list', tooltip: 'Bullet List' },
    { icon: ListOrdered, format: 'number-list', tooltip: 'Numbered List' },
    { icon: Quote, format: 'quote', tooltip: 'Quote' },
    { icon: Minus, format: 'divider', tooltip: 'Divider' },
  ];

  const style = position ? {
    position: 'absolute' as const,
    top: position.y - 50,
    left: position.x,
    zIndex: 1000,
  } : {};

  return (
    <div 
      className={cn(
        "flex items-center gap-1 p-2 bg-white border border-gray-200 rounded-lg shadow-lg",
        "animate-in fade-in-0 zoom-in-95 duration-200"
      )}
      style={style}
    >
      {formatButtons.map((button, index) => {
        if (button.separator) {
          return (
            <div 
              key={`sep-${index}`} 
              className="w-px h-6 bg-gray-200 mx-1" 
            />
          );
        }

        const Icon = button.icon!;
        const isActive = activeFormats.has(button.format!);

        return (
          <Button
            key={button.format}
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 w-8 p-0 hover:bg-gray-100 transition-colors",
              isActive && "bg-gray-100 text-black"
            )}
            onClick={() => onFormat(button.format!)}
            title={button.tooltip}
          >
            <Icon className="h-4 w-4" />
          </Button>
        );
      })}
      
      {/* More options */}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        title="More formatting options"
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </div>
  );
};
