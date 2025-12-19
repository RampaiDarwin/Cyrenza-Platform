import { useState, useEffect } from 'react';
import { useWorkspace } from '@/store/workspace';
import { cn } from '@/lib/utils';
import { 
  Search,
  Plus,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export function CommandMenu() {
  const {
    commandMenuOpen,
    closeCommandMenu,
    currentPage,
    createPage,
    availableActions,
    executeAIAction,
    searchResults,
    search
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const pageActions = [
    { 
      id: 'new-page', 
      label: 'New Page', 
      description: 'Create a new page', 
      icon: Plus,
      category: 'Pages',
      action: () => createPage()
    }
  ];

    // Filter commands based on query
  const filteredCommands = [
    ...pageActions
      .filter(page => 
        page.label.toLowerCase().includes(query.toLowerCase()) ||
        page.description.toLowerCase().includes(query.toLowerCase())
      ),
    
    ...availableActions
      .filter(action => 
        action.label.toLowerCase().includes(query.toLowerCase()) ||
        action.description.toLowerCase().includes(query.toLowerCase())
      )
      .map(action => ({
        ...action,
        category: 'AI Actions',
        icon: Sparkles,
        action: async () => {
          if (currentPage) {
            await executeAIAction(action, { pageId: currentPage.id });
          }
          closeCommandMenu();
        }
      })),
    
    ...searchResults
      .filter(result => result.type === 'page')
      .map(result => ({
        id: result.id,
        label: result.title,
        description: `Navigate to ${result.title}`,
        icon: ArrowRight,
        category: 'Pages',
        action: () => {
          useWorkspace.getState().setCurrentPage(result.id);
          closeCommandMenu();
        }
      }))
  ];

  // Update search when query changes
  useEffect(() => {
    if (query.trim()) {
      search(query);
    }
  }, [query, search]);

  // Reset selection when commands change
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredCommands.length]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!commandMenuOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => 
            prev < filteredCommands.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            filteredCommands[selectedIndex].action();
          }
          break;
        case 'Escape':
          e.preventDefault();
          closeCommandMenu();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [commandMenuOpen, filteredCommands, selectedIndex, closeCommandMenu]);

  if (!commandMenuOpen) return null;

  // Group commands by category
  const groupedCommands = filteredCommands.reduce((groups, command) => {
    const category = command.category || 'Other';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(command);
    return groups;
  }, {} as Record<string, typeof filteredCommands>);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20">
      <div className="bg-white shadow-xl border border-gray-200 w-full max-w-lg mx-4">
        {/* Search Input */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command or search..."
              className="flex-1 text-lg bg-transparent border-none outline-none placeholder-gray-400"
              autoFocus
            />
          </div>
        </div>

        {/* Commands */}
        <div className="max-h-96 overflow-y-auto">
          {Object.keys(groupedCommands).length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 mb-2">
                <Search className="h-8 w-8 mx-auto" />
              </div>
              <p className="text-sm text-gray-600">
                {query ? 'No results found' : 'Type to search for commands, blocks, or pages'}
              </p>
            </div>
          ) : (
            Object.entries(groupedCommands).map(([category, commands]) => (
              <div key={category}>
                <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  {category}
                </div>
                <div className="py-1">
                  {commands.map((command, commandIndex) => {
                    const globalIndex = Object.entries(groupedCommands)
                      .slice(0, Object.keys(groupedCommands).indexOf(category))
                      .reduce((sum, [, cmds]) => sum + cmds.length, 0) + commandIndex;
                    
                    return (
                      <button
                        key={('id' in command ? command.id : undefined) || `${category}-${commandIndex}`}
                        onClick={command.action}
                        className={cn(
                          "w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors",
                          selectedIndex === globalIndex && "bg-blue-50 border-r-2 border-blue-500"
                        )}
                      >
                        <div className="flex-shrink-0">
                          <command.icon className="h-4 w-4 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900">
                            {command.label}
                          </div>
                          {command.description && (
                            <div className="text-xs text-gray-500 truncate">
                              {command.description}
                            </div>
                          )}
                        </div>
                        {selectedIndex === globalIndex && (
                          <div className="flex-shrink-0">
                            <ArrowRight className="h-4 w-4 text-blue-500" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>Esc Close</span>
            </div>
            <div>
              {filteredCommands.length} results
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
