import React, { useEffect, useCallback, useState } from 'react';
import { motion } from 'framer-motion';

// Keyboard shortcuts configuration
export interface KeyboardShortcut {
  id: string;
  keys: string[];
  description: string;
  action: () => void;
  category: 'navigation' | 'panels' | 'editing' | 'ai' | 'project';
  enabled?: boolean;
}

interface KeyboardNavigationProps {
  shortcuts: KeyboardShortcut[];
  onShortcutTrigger?: (shortcutId: string) => void;
  showHelp?: boolean;
  onToggleHelp?: () => void;
}

export const KeyboardNavigation: React.FC<KeyboardNavigationProps> = ({
  shortcuts,
  onShortcutTrigger,
  showHelp = false,
  onToggleHelp
}) => {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);

  // Handle keydown events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    if (event.target instanceof HTMLInputElement || 
        event.target instanceof HTMLTextAreaElement || 
        event.target instanceof HTMLSelectElement) {
      return;
    }

    const key = event.key.toLowerCase();
    const modifierKeys = [];
    
    if (event.ctrlKey || event.metaKey) modifierKeys.push('cmd');
    if (event.shiftKey) modifierKeys.push('shift');
    if (event.altKey) modifierKeys.push('alt');
    
    const currentKeys = [...modifierKeys, key];
    
    // Update pressed keys state
    setPressedKeys(new Set([...pressedKeys, ...currentKeys]));

    // Check for matching shortcuts
    const matchingShortcut = shortcuts.find(shortcut => {
      if (shortcut.enabled === false) return false;
      
      const shortcutKeys = shortcut.keys.map(k => k.toLowerCase());
      return shortcutKeys.length === currentKeys.length &&
             shortcutKeys.every(k => currentKeys.includes(k));
    });

    if (matchingShortcut) {
      event.preventDefault();
      event.stopPropagation();
      
      matchingShortcut.action();
      setLastTriggered(matchingShortcut.id);
      
      if (onShortcutTrigger) {
        onShortcutTrigger(matchingShortcut.id);
      }

      // Clear last triggered after animation
      setTimeout(() => setLastTriggered(null), 1000);
    }
  }, [shortcuts, pressedKeys, onShortcutTrigger]);

  // Handle keyup events
  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    setPressedKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(key);
      if (!event.ctrlKey && !event.metaKey) newSet.delete('cmd');
      if (!event.shiftKey) newSet.delete('shift');
      if (!event.altKey) newSet.delete('alt');
      return newSet;
    });
  }, []);

  // Setup event listeners
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Format key combination for display
  const formatKeys = (keys: string[]) => {
    return keys.map(key => {
      switch (key.toLowerCase()) {
        case 'cmd': return '⌘';
        case 'ctrl': return 'Ctrl';
        case 'shift': return '⇧';
        case 'alt': return '⌥';
        case 'enter': return '↵';
        case 'escape': return 'Esc';
        case ' ': return 'Space';
        case 'arrowup': return '↑';
        case 'arrowdown': return '↓';
        case 'arrowleft': return '←';
        case 'arrowright': return '→';
        default: return key.toUpperCase();
      }
    }).join(' + ');
  };

  // Group shortcuts by category
  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) acc[shortcut.category] = [];
    acc[shortcut.category].push(shortcut);
    return acc;
  }, {} as Record<string, KeyboardShortcut[]>);

  const categoryLabels = {
    navigation: 'Navigation',
    panels: 'Panels & Views',
    editing: 'Editing',
    ai: 'AI Features',
    project: 'Project Actions'
  };

  if (!showHelp) {
    return (
      <>
        {/* Floating shortcut indicator */}
        {lastTriggered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="fixed bottom-4 right-4 bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg z-50"
          >
            <div className="text-xs">
              {shortcuts.find(s => s.id === lastTriggered)?.description}
            </div>
          </motion.div>
        )}
      </>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onToggleHelp}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-white rounded-lg shadow-xl border border-gray-200 p-6 max-w-2xl max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6">
          <h2 className="text-xl font-normal tracking-tighter text-gray-900 mb-2">
            Keyboard Shortcuts
          </h2>
          <p className="text-sm text-gray-600">
            Power-user experience with keyboard navigation
          </p>
        </div>

        <div className="space-y-6">
          {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
            <div key={category}>
              <h3 className="text-sm font-medium text-gray-900 mb-3 border-b border-gray-200 pb-2">
                {categoryLabels[category as keyof typeof categoryLabels]}
              </h3>
              
              <div className="space-y-2">
                {categoryShortcuts.map(shortcut => (
                  <div 
                    key={shortcut.id}
                    className={`flex items-center justify-between p-2 rounded-md transition-colors ${
                      shortcut.id === lastTriggered ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-sm text-gray-700">{shortcut.description}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, index) => (
                        <React.Fragment key={key}>
                          <kbd className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded font-mono">
                            {formatKeys([key])}
                          </kbd>
                          {index < shortcut.keys.length - 1 && (
                            <span className="text-gray-400 text-xs">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <button
            onClick={onToggleHelp}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Press <kbd className="px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded font-mono">?</kbd> to toggle this help
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Hook for managing keyboard shortcuts
export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[]) => {
  const [showHelp, setShowHelp] = useState(false);

  const defaultShortcuts: KeyboardShortcut[] = [
    {
      id: 'toggle-help',
      keys: ['?'],
      description: 'Show/hide keyboard shortcuts',
      category: 'navigation',
      action: () => setShowHelp(!showHelp)
    },
    {
      id: 'escape',
      keys: ['Escape'],
      description: 'Close modals and panels',
      category: 'navigation',
      action: () => setShowHelp(false)
    }
  ];

  const allShortcuts = [...defaultShortcuts, ...shortcuts];

  return {
    shortcuts: allShortcuts,
    showHelp,
    setShowHelp,
    KeyboardNavigationComponent: (
      <KeyboardNavigation
        shortcuts={allShortcuts}
        showHelp={showHelp}
        onToggleHelp={() => setShowHelp(!showHelp)}
      />
    )
  };
};
