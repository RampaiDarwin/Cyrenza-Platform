import React, { useState } from 'react';
import { 
  Palette, 
  AlignLeft,
  AlignCenter,
  AlignRight,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StylePanelProps {
  isVisible: boolean;
  onToggle: () => void;
  currentStyle?: DocumentStyle;
  onStyleChange: (style: DocumentStyle) => void;
}

interface DocumentStyle {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  textColor: string;
  backgroundColor: string;
  marginTop: number;
  marginBottom: number;
  paddingHorizontal: number;
}

const defaultStyles: Record<string, DocumentStyle> = {
  'Normal': {
    fontFamily: 'system-ui',
    fontSize: 16,
    lineHeight: 1.5,
    textAlign: 'left',
    textColor: '#000000',
    backgroundColor: 'transparent',
    marginTop: 0,
    marginBottom: 8,
    paddingHorizontal: 0,
  },
  'Heading 1': {
    fontFamily: 'system-ui',
    fontSize: 32,
    lineHeight: 1.2,
    textAlign: 'left',
    textColor: '#000000',
    backgroundColor: 'transparent',
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 0,
  },
  'Heading 2': {
    fontFamily: 'system-ui',
    fontSize: 24,
    lineHeight: 1.3,
    textAlign: 'left',
    textColor: '#000000',
    backgroundColor: 'transparent',
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 0,
  },
  'Heading 3': {
    fontFamily: 'system-ui',
    fontSize: 20,
    lineHeight: 1.4,
    textAlign: 'left',
    textColor: '#000000',
    backgroundColor: 'transparent',
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 0,
  },
  'Quote': {
    fontFamily: 'system-ui',
    fontSize: 16,
    lineHeight: 1.6,
    textAlign: 'left',
    textColor: '#666666',
    backgroundColor: '#f8f9fa',
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  'Code': {
    fontFamily: 'Monaco, Consolas, monospace',
    fontSize: 14,
    lineHeight: 1.4,
    textAlign: 'left',
    textColor: '#000000',
    backgroundColor: '#f1f3f4',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 12,
  }
};

export const StylePanel: React.FC<StylePanelProps> = ({
  isVisible,
  onToggle,
  currentStyle,
  onStyleChange
}) => {
  const [selectedStyleName, setSelectedStyleName] = useState('Normal');

  if (!isVisible) {
    return null;
  }

  return (
    <div className="absolute top-10 right-0 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-800">Document Styles</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-6 w-6 p-0 hover:bg-gray-100"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      {/* Quick Styles */}
      <div className="p-3 border-b border-gray-100">
        <h4 className="text-xs font-medium text-gray-600 mb-2">Quick Styles</h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(defaultStyles).map(([name, style]) => (
            <button
              key={name}
              onClick={() => {
                setSelectedStyleName(name);
                onStyleChange(style);
              }}
              className={cn(
                "p-2 text-left rounded border hover:bg-gray-50 transition-colors",
                selectedStyleName === name && "border-black bg-gray-50"
              )}
            >
              <div className="text-xs font-medium truncate">{name}</div>
              <div 
                className="text-xs text-gray-500 truncate mt-1"
                style={{ 
                  fontSize: Math.min(style.fontSize * 0.6, 12),
                  fontFamily: style.fontFamily === 'Monaco, Consolas, monospace' ? 'monospace' : 'inherit'
                }}
              >
                {style.fontFamily.includes('Monaco') ? 'Monospace' : 'System'} • {style.fontSize}px
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Text Alignment */}
      <div className="p-3 border-b border-gray-100">
        <h4 className="text-xs font-medium text-gray-600 mb-2">Text Alignment</h4>
        <div className="flex gap-1">
          {[
            { value: 'left', icon: AlignLeft, label: 'Left' },
            { value: 'center', icon: AlignCenter, label: 'Center' },
            { value: 'right', icon: AlignRight, label: 'Right' },
          ].map(({ value, icon: Icon, label }) => (
            <Button
              key={value}
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 w-8 p-0",
                currentStyle?.textAlign === value && "bg-gray-100"
              )}
              onClick={() => {
                if (currentStyle) {
                  onStyleChange({ ...currentStyle, textAlign: value as any });
                }
              }}
              title={label}
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="p-3">
        <h4 className="text-xs font-medium text-gray-600 mb-2">Typography</h4>
        <div className="space-y-2">
          {/* Font Size */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">Font Size</span>
            <select 
              className="text-xs border border-gray-200 rounded px-2 py-1"
              value={currentStyle?.fontSize || 16}
              onChange={(e) => {
                if (currentStyle) {
                  onStyleChange({ ...currentStyle, fontSize: parseInt(e.target.value) });
                }
              }}
            >
              {[10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48].map(size => (
                <option key={size} value={size}>{size}px</option>
              ))}
            </select>
          </div>

          {/* Line Height */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">Line Height</span>
            <select 
              className="text-xs border border-gray-200 rounded px-2 py-1"
              value={currentStyle?.lineHeight || 1.5}
              onChange={(e) => {
                if (currentStyle) {
                  onStyleChange({ ...currentStyle, lineHeight: parseFloat(e.target.value) });
                }
              }}
            >
              {[1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2.0].map(height => (
                <option key={height} value={height}>{height}</option>
              ))}
            </select>
          </div>

          {/* Text Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">Text Color</span>
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded border border-gray-200"
                style={{ backgroundColor: currentStyle?.textColor || '#000000' }}
              />
              <input
                type="color"
                value={currentStyle?.textColor || '#000000'}
                onChange={(e) => {
                  if (currentStyle) {
                    onStyleChange({ ...currentStyle, textColor: e.target.value });
                  }
                }}
                className="w-8 h-6 border-0 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
