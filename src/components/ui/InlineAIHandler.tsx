import { useEffect, useState, useRef } from 'react';
import { InlineAIChat } from './inline-ai-chat';
import { useWorkspace } from '@/store/workspace';

interface InlinePosition {
  x: number;
  y: number;
  element: HTMLElement;
}

export function InlineAIHandler() {
  const [showInlineAI, setShowInlineAI] = useState(false);
  const [position, setPosition] = useState<InlinePosition | null>(null);
  const [activeElement, setActiveElement] = useState<HTMLElement | null>(null);
  const { createTaskFromChat } = useWorkspace();
  const aiChatRef = useRef<HTMLDivElement>(null);

  const getCaretPosition = (element: HTMLElement) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    return {
      x: rect.left,
      y: rect.bottom + window.scrollY,
      element
    };
  };

  const isEditableElement = (element: HTMLElement): boolean => {
    const tagName = element.tagName.toLowerCase();
    const isContentEditable = element.contentEditable === 'true';
    const isInput = tagName === 'input' && (element as HTMLInputElement).type === 'text';
    const isTextArea = tagName === 'textarea';
    
    return isContentEditable || isInput || isTextArea;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      
      // Only trigger on Cmd+P when focused on editable elements
      if ((e.metaKey || e.ctrlKey) && e.key === 'p' && isEditableElement(target)) {
        e.preventDefault();
        e.stopPropagation();
        
        const caretPos = getCaretPosition(target);
        if (caretPos) {
          setPosition(caretPos);
          setActiveElement(target);
          setShowInlineAI(true);
        }
      }

      // Escape to close
      if (e.key === 'Escape' && showInlineAI) {
        e.preventDefault();
        setShowInlineAI(false);
        setPosition(null);
        setActiveElement(null);
      }
    };

    // Handle clicks outside to close
    const handleClickOutside = (e: MouseEvent) => {
      if (showInlineAI && aiChatRef.current && !aiChatRef.current.contains(e.target as Node)) {
        setShowInlineAI(false);
        setPosition(null);
        setActiveElement(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showInlineAI]);

  const handleAIMessage = async (message: string) => {
    try {
      // If we have an active element, insert the AI response/task into it
      if (activeElement) {
        const isInput = activeElement.tagName.toLowerCase() === 'input';
        const isTextArea = activeElement.tagName.toLowerCase() === 'textarea';
        
        if (isInput || isTextArea) {
          const inputElement = activeElement as HTMLInputElement | HTMLTextAreaElement;
          const currentValue = inputElement.value;
          const cursorPos = inputElement.selectionStart || 0;
          
          // Insert AI response at cursor position
          const newValue = currentValue.slice(0, cursorPos) + 
                          `[AI: ${message}]` + 
                          currentValue.slice(cursorPos);
          
          inputElement.value = newValue;
          inputElement.focus();
          inputElement.setSelectionRange(cursorPos + message.length + 6, cursorPos + message.length + 6);
        } else if (activeElement.contentEditable === 'true') {
          // For contentEditable elements
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const aiNode = document.createTextNode(`[AI: ${message}]`);
            range.insertNode(aiNode);
            range.setStartAfter(aiNode);
            range.setEndAfter(aiNode);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
      }
      
      // Also create a task in the background
      await createTaskFromChat(message, 'strategic-advisor');
      
      // Close the inline AI chat
      setShowInlineAI(false);
      setPosition(null);
      setActiveElement(null);
    } catch (error) {
      console.error('Failed to handle AI message:', error);
    }
  };

  if (!showInlineAI || !position) return null;

  return (
    <div 
      ref={aiChatRef}
      className="fixed z-50 bg-white border border-gray-200 shadow-lg p-3"
      style={{
        left: `${position.x}px`,
        top: `${position.y + 5}px`, // Small offset below cursor
        minWidth: '300px',
        maxWidth: '400px'
      }}
    >
      <div className="mb-2">
        <span className="text-xs text-gray-500 font-medium">AI Assistant</span>
      </div>
      
      <InlineAIChat 
        onMessage={handleAIMessage}
        placeholder="Ask AI or create task..."
        className="w-full"
        autoFocus
      />
      
      <div className="mt-2 text-xs text-gray-400 flex justify-between">
        <span>⌘P in text</span>
        <span>Esc to close</span>
      </div>
    </div>
  );
}
