import React, { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ContentBlock } from '@/types/workspace';

interface BlockComponentProps {
  block: ContentBlock;
  isEditing: boolean;
  onUpdate: (blockId: string, updates: Partial<ContentBlock>) => void;
  onDelete: (blockId: string) => void;
  onStartEdit: () => void;
  onStopEdit: () => void;
  onCreateBlockAfter?: (type: 'text') => void;
}

// Text Block Component
export const TextBlock: React.FC<BlockComponentProps> = ({ 
  block, isEditing, onUpdate, onStartEdit, onStopEdit, onCreateBlockAfter 
}) => {
  const [value, setValue] = useState(block.content || '');
  const [showCommandHint, setShowCommandHint] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(block.content || '');
  }, [block.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    onUpdate(block.id, { content: newValue });
    
    // Show command hint when empty
    setShowCommandHint(newValue === '');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      onStopEdit();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      // Enter to create new text block (Word-like behavior)
      e.preventDefault();
      onStopEdit();
      if (onCreateBlockAfter) {
        onCreateBlockAfter('text');
      }
    } else if (e.key === 'Enter' && e.shiftKey) {
      // Shift+Enter to create new line - show command hint
      setShowCommandHint(true);
    } else if (e.key === '/' && value === '') {
      // Show block menu when typing '/' in empty block
      e.preventDefault();
      // TODO: Show block command menu
    }

    // Word-like keyboard shortcuts
    if (e.metaKey || e.ctrlKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          console.log('Bold formatting would be applied');
          break;
        case 'i':
          e.preventDefault();
          console.log('Italic formatting would be applied');
          break;
        case 'u':
          e.preventDefault();
          console.log('Underline formatting would be applied');
          break;
        case 'k':
          e.preventDefault();
          console.log('Insert link dialog would open');
          break;
      }
    }
  };

  const handleFocus = () => {
    if (value === '') {
      setShowCommandHint(true);
    }
  };

  const handleBlur = () => {
    setShowCommandHint(false);
    onStopEdit();
  };

  if (isEditing) {
    return (
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          className={cn(
            "w-full min-h-6 p-2 text-sm resize-none bg-transparent",
            "leading-relaxed font-normal",
            "outline-none border-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none",
            "appearance-none focus:appearance-none"
          )}
          placeholder=""
          rows={1}
          style={{ 
            overflow: 'hidden',
            resize: 'none',
            backgroundColor: 'transparent',
            lineHeight: '1.6',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = target.scrollHeight + 'px';
          }}
        />
        {showCommandHint && value === '' && (
          <div className="absolute top-2 left-2 text-gray-400 text-sm pointer-events-none flex items-center gap-2">
            <span>Type '/' for commands, or just start writing...</span>
            <div className="flex items-center gap-1 text-xs bg-gray-100 px-2 py-1 rounded">
              <span>Enter ↵ new block</span>
              <span>•</span>
              <span>Shift ↵ new line</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "min-h-6 p-2 text-sm rounded cursor-text hover:bg-gray-50 transition-colors",
        "leading-relaxed font-normal",
        !value && "text-gray-400"
      )}
      onClick={onStartEdit}
      style={{
        lineHeight: '1.6',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      {value || 'Type something...'}
    </div>
  );
};

// Heading Blocks
export const HeadingBlock: React.FC<BlockComponentProps & { level: 1 | 2 | 3 }> = ({ 
  block, level, isEditing, onUpdate, onStartEdit, onStopEdit, onCreateBlockAfter 
}) => {
  const [value, setValue] = useState(block.content || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(block.content || '');
  }, [block.content]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.setSelectionRange(inputRef.current.value.length, inputRef.current.value.length);
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onUpdate(block.id, { content: e.target.value });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onStopEdit();
      // Create a new text block after the heading
      if (onCreateBlockAfter) {
        onCreateBlockAfter('text');
      }
    } else if (e.key === 'Escape') {
      onStopEdit();
    }
  };

  const classes = {
    1: "text-3xl font-bold py-2",
    2: "text-2xl font-semibold py-2", 
    3: "text-xl font-medium py-1"
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onBlur={onStopEdit}
        onKeyDown={handleKeyDown}
        className={cn(
          classes[level],
          "w-full px-2 bg-transparent",
          "outline-none border-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none",
          "appearance-none focus:appearance-none"
        )}
        placeholder={`Heading ${level}`}
      />
    );
  }

  const HeadingComponent = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';
  
  return React.createElement(
    HeadingComponent,
    {
      className: cn(
        classes[level],
        "outline-none rounded cursor-text hover:bg-gray-50 px-2",
        !value && "text-gray-400"
      ),
      onClick: onStartEdit
    },
    value || `Heading ${level}`
  );
};

// List Block Component
export const ListBlock: React.FC<BlockComponentProps & { ordered?: boolean }> = ({ 
  block, ordered = false, onUpdate, onStartEdit, onStopEdit 
}) => {
  const [items, setItems] = useState<string[]>(
    Array.isArray(block.content) ? block.content : [block.content || '']
  );
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const updateItems = (newItems: string[]) => {
    setItems(newItems);
    onUpdate(block.id, { content: newItems });
  };

  const addItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index + 1, 0, '');
    updateItems(newItems);
    setEditingIndex(index + 1);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      updateItems(newItems);
    }
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    updateItems(newItems);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem(index);
    } else if (e.key === 'Backspace' && items[index] === '' && items.length > 1) {
      e.preventDefault();
      removeItem(index);
      setEditingIndex(index > 0 ? index - 1 : 0);
    }
  };

  const ListTag = ordered ? 'ol' : 'ul';
  
  return (
    <ListTag className={cn(
      "space-y-1 p-2 rounded",
      ordered ? "list-decimal list-inside" : "list-disc list-inside"
    )}>
      {items.map((item, index) => (
        <li key={index} className="group flex items-center gap-2">
          {editingIndex === index ? (
            <input
              type="text"
              value={item}
              onChange={(e) => updateItem(index, e.target.value)}
              onBlur={() => {
                setEditingIndex(null);
                onStopEdit();
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="flex-1 min-h-6 px-2 py-1 bg-transparent outline-none border-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none appearance-none focus:appearance-none"
              autoFocus
              placeholder="List item..."
            />
          ) : (
            <div
              className="flex-1 cursor-text min-h-6 px-2 py-1 rounded hover:bg-gray-50 text-gray-900"
              onClick={() => {
                setEditingIndex(index);
                onStartEdit();
              }}
            >
              {item || 'List item...'}
            </div>
          )}
          <Button
            onClick={() => removeItem(index)}
            className="opacity-0 group-hover:opacity-100 w-5 h-5 p-0"
            variant="ghost"
            size="sm"
          >
            <X className="w-3 h-3" />
          </Button>
        </li>
      ))}
    </ListTag>
  );
};

// Checkbox List Block
export const CheckboxBlock: React.FC<BlockComponentProps> = ({ 
  block, onUpdate, onStartEdit, onStopEdit 
}) => {
  const [items, setItems] = useState<Array<{ text: string; checked: boolean }>>(
    Array.isArray(block.content) ? block.content : [{ text: block.content || '', checked: false }]
  );
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const updateItems = (newItems: Array<{ text: string; checked: boolean }>) => {
    setItems(newItems);
    onUpdate(block.id, { content: newItems });
  };

  const addItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index + 1, 0, { text: '', checked: false });
    updateItems(newItems);
    setEditingIndex(index + 1);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      updateItems(newItems);
    }
  };

  const updateItem = (index: number, updates: Partial<{ text: string; checked: boolean }>) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], ...updates };
    updateItems(newItems);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem(index);
    } else if (e.key === 'Backspace' && items[index].text === '' && items.length > 1) {
      e.preventDefault();
      removeItem(index);
      setEditingIndex(index > 0 ? index - 1 : 0);
    }
  };

  return (
    <div className="space-y-2 p-2 rounded">
      {items.map((item, index) => (
        <div key={index} className="group flex items-center gap-3">
          <input
            type="checkbox"
            checked={item.checked}
            onChange={(e) => updateItem(index, { checked: e.target.checked })}
            className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:outline-none focus:ring-0 focus:border-none focus:shadow-none"
          />
          {editingIndex === index ? (
            <input
              type="text"
              value={item.text}
              onChange={(e) => updateItem(index, { text: e.target.value })}
              onBlur={() => {
                setEditingIndex(null);
                onStopEdit();
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "flex-1 outline-none min-h-6 px-2 py-1 rounded border-none",
                "focus:outline-none focus:ring-0 focus:border-none focus:shadow-none",
                item.checked ? "line-through text-gray-500" : ""
              )}
              style={{ backgroundColor: 'transparent' }}
              autoFocus
              placeholder="Task item..."
            />
          ) : (
            <div
              className={cn(
                "flex-1 cursor-text min-h-6 px-2 py-1 rounded hover:bg-gray-50",
                item.checked ? "line-through text-gray-500" : ""
              )}
              onClick={() => {
                setEditingIndex(index);
                onStartEdit();
              }}
            >
              {item.text || 'Task item...'}
            </div>
          )}
          <Button
            onClick={() => removeItem(index)}
            className="opacity-0 group-hover:opacity-100 w-5 h-5 p-0"
            variant="ghost"
            size="sm"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      ))}
    </div>
  );
};

// Quote Block
export const QuoteBlock: React.FC<BlockComponentProps> = ({ 
  block, isEditing, onUpdate, onStartEdit, onStopEdit 
}) => {
  const [value, setValue] = useState(block.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(block.content || '');
  }, [block.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    onUpdate(block.id, { content: e.target.value });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      onStopEdit();
    }
  };

  if (isEditing) {
    return (
      <div className="border-l-4 border-gray-300 pl-4">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onBlur={onStopEdit}
          onKeyDown={handleKeyDown}
          className="w-full italic text-gray-700 py-2 outline-none rounded resize-none border-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none"
          style={{ backgroundColor: 'transparent' }}
          placeholder="Quote text..."
          rows={2}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = target.scrollHeight + 'px';
          }}
        />
      </div>
    );
  }

  return (
    <blockquote 
      className={cn(
        "border-l-4 border-gray-300 pl-4 italic text-gray-700 py-2 cursor-text rounded hover:bg-gray-50",
        !value && "text-gray-400"
      )}
      onClick={onStartEdit}
    >
      {value || 'Quote text...'}
    </blockquote>
  );
};

// Divider Block
export const DividerBlock: React.FC<BlockComponentProps> = () => {
  return (
    <div className="py-4">
      <hr className="border-gray-200" />
    </div>
  );
};

// Code Block
export const CodeBlock: React.FC<BlockComponentProps> = ({ 
  block, isEditing, onUpdate, onStartEdit, onStopEdit 
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
  }, [isEditing]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate(block.id, { content: e.target.value });
  };

  if (isEditing) {
    return (
      <div className="bg-gray-900 text-white p-4 rounded-lg font-mono text-sm">
        <textarea
          ref={textareaRef}
          value={block.content || ''}
          onChange={handleContentChange}
          onBlur={onStopEdit}
          className="w-full bg-transparent outline-none resize-none min-h-24 focus:outline-none focus:ring-0 focus:border-none focus:shadow-none"
          placeholder="Enter your code..."
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <pre 
      className="bg-gray-900 text-white p-4 rounded-lg font-mono text-sm cursor-text hover:bg-gray-800 transition-colors"
      onClick={onStartEdit}
    >
      <code>{block.content || 'Click to add code...'}</code>
    </pre>
  );
};

// Callout Block
export const CalloutBlock: React.FC<BlockComponentProps> = ({ 
  block, isEditing, onUpdate, onStartEdit, onStopEdit 
}) => {
  const [value, setValue] = useState(block.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(block.content || '');
  }, [block.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    onUpdate(block.id, { content: e.target.value });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      onStopEdit();
    }
  };

  if (isEditing) {
    return (
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onBlur={onStopEdit}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent outline-none resize-none min-h-12 border-none focus:outline-none focus:ring-0 focus:border-none focus:shadow-none"
          placeholder="Callout text..."
          rows={2}
          style={{ 
            overflow: 'hidden',
            resize: 'none'
          }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = target.scrollHeight + 'px';
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg cursor-text hover:bg-blue-100">
      <div onClick={onStartEdit} className={cn(!value && "text-gray-400")}>
        {value || 'Callout text...'}
      </div>
    </div>
  );
};

// Simple Table Block (basic implementation)
export const TableBlock: React.FC<BlockComponentProps> = ({ 
  block
}) => {
  const tableData = block.content || { headers: ['Column 1', 'Column 2'], rows: [['', '']] };
  
  return (
    <div className="p-4 bg-gray-50 rounded border-2 border-dashed border-gray-300 text-center text-gray-500">
      <div className="text-sm font-medium mb-2">Table Block</div>
      <div className="text-xs">Advanced table editing coming soon...</div>
      <div className="mt-2 text-xs text-gray-400">
        {tableData.headers?.length || 0} columns × {tableData.rows?.length || 0} rows
      </div>
    </div>
  );
};

// Placeholder for other advanced blocks
export const PlaceholderBlock: React.FC<BlockComponentProps & { blockType: string }> = ({ 
  blockType 
}) => {
  return (
    <div className="p-4 bg-gray-50 rounded border-2 border-dashed border-gray-300 text-center text-gray-500">
      <div className="text-sm font-medium mb-1">{blockType} Block</div>
      <div className="text-xs">Coming soon...</div>
    </div>
  );
};
