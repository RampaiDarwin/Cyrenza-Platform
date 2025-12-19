import React, { useRef, useEffect } from 'react';
import { PencilIcon } from '@heroicons/react/24/outline';

export interface EditableContentProps {
  content: string;
  fieldKey: string;
  title: string;
  isTextarea?: boolean;
  editingField: string | null;
  editContent: string;
  onStartEdit: (field: string, currentContent: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onEditChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
}

export const EditableContent: React.FC<EditableContentProps> = ({
  content,
  fieldKey,
  isTextarea = false,
  editingField,
  editContent,
  onStartEdit,
  onSave,
  onCancel,
  onEditChange
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isEditing = editingField === fieldKey;

  // Auto-focus and resize when entering edit mode
  useEffect(() => {
    if (isEditing) {
      if (isTextarea && textareaRef.current) {
        textareaRef.current.focus();
        // Auto-resize textarea to fit content
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.max(120, textareaRef.current.scrollHeight)}px`;
      } else if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select(); // Select all text for quick editing
      }
    }
  }, [isEditing, isTextarea]);

  // Handle keyboard shortcuts like Notion
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      // Cmd/Ctrl + Enter to save
      onSave();
    }
  };

  // Auto-save on blur (when clicking outside)
  const handleBlur = () => {
    onSave();
  };

  // Auto-resize textarea as user types
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onEditChange(e);
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.max(120, e.target.scrollHeight)}px`;
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.*?)__/g, '<em>$1</em>')
      .replace(/^- (.+)$/gm, '• $1')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="group relative">
      {/* Don't show title since it's already shown in the section headers */}
      {!isEditing && (
        <button
          onClick={() => onStartEdit(fieldKey, content)}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md z-10"
          title="Click to edit"
        >
          <PencilIcon className="w-4 h-4" />
        </button>
      )}
      
      {isEditing ? (
        <div className="space-y-3">
          {isTextarea ? (
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              className="w-full p-3 border-0 outline-none resize-none transition-all duration-200 bg-transparent"
              placeholder="Start typing..."
              style={{ minHeight: '120px' }}
            />
          ) : (
            <input
              ref={inputRef}
              type="text"
              value={editContent}
              onChange={onEditChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              className="w-full p-3 border-0 outline-none transition-all duration-200 bg-transparent"
              placeholder="Enter content..."
            />
          )}
        </div>
      ) : (
        <div 
          className="text-gray-700 leading-relaxed cursor-text hover:bg-gray-50 rounded-lg p-2 -m-2 transition-all duration-200 min-h-[2rem]"
          onClick={() => onStartEdit(fieldKey, content)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              onStartEdit(fieldKey, content);
            }
          }}
        >
          {content ? (
            <div dangerouslySetInnerHTML={{ __html: formatContent(content) }} />
          ) : (
            <span className="text-gray-400 italic">Click to add content...</span>
          )}
        </div>
      )}
    </div>
  );
};
