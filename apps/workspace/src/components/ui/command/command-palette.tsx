import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MessageCircle, 
  FolderLock, 
  Waypoints, 
  Settings, 
  FileText,
  BookOpen,
  Database,
  Sun,
  Moon,
  Command
} from 'lucide-react';
import { LuLibraryBig } from 'react-icons/lu';
import { useUIStore, useChatStore } from '@/stores';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category: 'navigation' | 'actions' | 'settings';
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);
  const startNewChat = useChatStore((state) => state.createConversation);
  const resolvedTheme = useUIStore((state) => state.resolvedTheme);
  const setTheme = useUIStore((state) => state.setTheme);
  const isDark = resolvedTheme === 'dark';

  // Define all available commands
  const commands: CommandItem[] = useMemo(() => [
    // Navigation
    {
      id: 'new-session',
      label: 'New Session',
      description: 'Start a new AI chat session',
      icon: <MessageCircle className="w-4 h-4" />,
      shortcut: '⌘N',
      action: () => { startNewChat(); setCurrentRoute('session'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-vault',
      label: 'Go to Vault',
      description: 'Open secure document storage',
      icon: <FolderLock className="w-4 h-4" />,
      action: () => { setCurrentRoute('vault'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-workflows',
      label: 'Go to Workflows',
      description: 'View and manage workflows',
      icon: <Waypoints className="w-4 h-4" />,
      action: () => { setCurrentRoute('workflows'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-records',
      label: 'Go to Records',
      description: 'Browse artifacts, encyclopedia, and sources',
      icon: <LuLibraryBig className="w-4 h-4" />,
      action: () => { setCurrentRoute('records'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-settings',
      label: 'Go to Settings',
      description: 'Manage account and preferences',
      icon: <Settings className="w-4 h-4" />,
      action: () => { setCurrentRoute('settings'); onClose(); },
      category: 'navigation'
    },
    // Records sub-navigation
    {
      id: 'go-artifacts',
      label: 'Go to Artifacts',
      description: 'AI-generated outputs',
      icon: <FileText className="w-4 h-4" />,
      action: () => { setCurrentRoute('records'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-encyclopedia',
      label: 'Go to Encyclopedia',
      description: 'Curated knowledge reference',
      icon: <BookOpen className="w-4 h-4" />,
      action: () => { setCurrentRoute('records'); onClose(); },
      category: 'navigation'
    },
    {
      id: 'go-sources',
      label: 'Go to Sources',
      description: 'Raw input data & references',
      icon: <Database className="w-4 h-4" />,
      action: () => { setCurrentRoute('records'); onClose(); },
      category: 'navigation'
    },
    // Settings/Actions
    {
      id: 'toggle-theme',
      label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      description: 'Toggle between light and dark theme',
      icon: isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      action: () => { setTheme(isDark ? 'light' : 'dark'); onClose(); },
      category: 'settings'
    },
  ], [isDark, startNewChat, setCurrentRoute, setTheme, onClose]);

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    
    const lowerQuery = query.toLowerCase();
    return commands.filter(cmd => 
      cmd.label.toLowerCase().includes(lowerQuery) ||
      cmd.description?.toLowerCase().includes(lowerQuery)
    );
  }, [commands, query]);

  // Group commands by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {
      navigation: [],
      actions: [],
      settings: []
    };
    
    filteredCommands.forEach(cmd => {
      groups[cmd.category].push(cmd);
    });
    
    return groups;
  }, [filteredCommands]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(i => Math.max(i - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            filteredCommands[selectedIndex].action();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const categoryLabels: Record<string, string> = {
    navigation: 'Navigation',
    actions: 'Actions',
    settings: 'Settings'
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/50 z-[100]"
            onClick={onClose}
          />
          
          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-[101] rounded-xl shadow-2xl overflow-hidden bg-popover border border-border"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent border-none outline-none text-sm font-normal tracking-tighter text-foreground placeholder:text-muted-foreground"
              />
              <kbd className="px-1.5 py-0.5 text-xs rounded font-normal tracking-tighter bg-muted text-muted-foreground">
                esc
              </kbd>
            </div>
            
            {/* Commands List */}
            <div ref={listRef} className="max-h-[320px] overflow-y-auto py-2">
              {filteredCommands.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm font-normal tracking-tighter text-muted-foreground">
                  No commands found
                </div>
              ) : (
                Object.entries(groupedCommands).map(([category, items]) => {
                  if (items.length === 0) return null;
                  
                  return (
                    <div key={category}>
                      <div className="px-4 py-1.5 text-xs font-medium tracking-tighter uppercase text-muted-foreground">
                        {categoryLabels[category]}
                      </div>
                      {items.map((cmd) => {
                        flatIndex++;
                        const isSelected = flatIndex === selectedIndex;
                        
                        return (
                          <button
                            key={cmd.id}
                            data-index={flatIndex}
                            onClick={cmd.action}
                            onMouseEnter={() => setSelectedIndex(flatIndex)}
                            className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${
                              isSelected ? 'bg-accent' : ''
                            }`}
                          >
                            <span className="text-muted-foreground">
                              {cmd.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-normal tracking-tighter text-foreground">
                                {cmd.label}
                              </div>
                              {cmd.description && (
                                <div className="text-xs font-normal tracking-tighter truncate text-muted-foreground">
                                  {cmd.description}
                                </div>
                              )}
                            </div>
                            {cmd.shortcut && (
                              <kbd className="px-1.5 py-0.5 text-xs rounded font-normal tracking-tighter bg-muted text-muted-foreground">
                                {cmd.shortcut}
                              </kbd>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Footer Hint */}
            <div className="px-4 py-2 border-t border-border flex items-center gap-4 text-xs font-normal tracking-tighter text-muted-foreground">
              <span className="flex items-center gap-1">
                <Command className="w-3 h-3" /> K to open
              </span>
              <span>↑↓ to navigate</span>
              <span>↵ to select</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
