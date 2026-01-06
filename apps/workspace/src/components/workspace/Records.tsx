import { motion } from 'framer-motion';
import { BookOpen, FileText, ArrowLeft, ExternalLink, MoreHorizontal, Trash2, Bold, Italic, Underline, Strikethrough, List, ListOrdered, Link, Quote, Heading1, Heading2, Heading3, Type, Highlighter, ChevronDown, Check, Minus, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Markdown from 'react-markdown';
import { AIChatSidePeek } from './AIChatSidePeek';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { 
  useThemeStore,
  useRecordsStore, 
  type Source,
  type EncyclopediaArticle,
  type Artifact
} from '@/stores';

type RecordsSection = 'artifacts' | 'encyclopedia' | 'sources';

/**
 * Records Component
 * 
 * Records is the central hub for all saved resources, documents, and data.
 * It provides access to:
 * - Artifacts: AI-generated outputs
 * - Encyclopedia: Curated knowledge reference
 * - Sources: Raw input data & references
 * 
 * Note: Vault is now a standalone secure section.
 * Note: Connections moved to Settings for system-level configuration.
 */
export function Records() {
  const [activeSection, setActiveSection] = useState<RecordsSection>('artifacts');
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<EncyclopediaArticle | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [isCreateArticleModalOpen, setIsCreateArticleModalOpen] = useState(false);
  const [newArticleTitle, setNewArticleTitle] = useState('');
  const [isAddSourceModalOpen, setIsAddSourceModalOpen] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [showTypesDropdown, setShowTypesDropdown] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  
  // Floating toolbar state
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const contentEditableRef = useRef<HTMLDivElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const lastSavedArticleId = useRef<string | null>(null);
  
  // Text size state for Encyclopedia - 'small' | 'medium' | 'large'
  const [textSize, setTextSize] = useState<'small' | 'medium' | 'large'>('medium');
  
  // AI Chat side peek state
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  
  // Expanded/Focus view state - hides tabs and shows content full-width
  const [isExpandedView, setIsExpandedView] = useState(false);
  
  // Link modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  // Use records store for data and actions
  const {
    sources,
    articles: encyclopediaArticles,
    artifacts,
    initializeRecords,
    addSource,
    deleteSource,
    createArticle,
    updateArticle,
    deleteArticle: deleteArticleAction
  } = useRecordsStore();
  
  // Source menu state
  const [sourceMenuId, setSourceMenuId] = useState<string | null>(null);
  const sourceMenuRef = useRef<HTMLDivElement>(null);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    type: 'source' | null;
    id: string | null;
    name: string;
  }>({ isOpen: false, type: null, id: null, name: '' });

  // Initialize records data on mount
  useEffect(() => {
    initializeRecords();
  }, [initializeRecords]);

  // Reset search and filters when switching sections
  useEffect(() => {
    setSearchQuery('');
    setSelectedTypes([]);
    setShowTypesDropdown(false);
  }, [activeSection]);

  // Keyboard shortcut for exiting expanded view (Escape key)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpandedView) {
        setIsExpandedView(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpandedView]);

  // Reset expanded view when deselecting items
  useEffect(() => {
    if (!selectedArticle && !selectedArtifact && !selectedSource) {
      setIsExpandedView(false);
    }
  }, [selectedArticle, selectedArtifact, selectedSource]);

  // Track if we're currently applying formatting (to prevent toolbar from closing)
  const isFormattingRef = useRef(false);

  // Filtered encyclopedia articles
  const filteredEncyclopediaArticles = useMemo(() => {
    return encyclopediaArticles.filter(article => {
      const matchesSearch = searchQuery === '' || 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedTypes.length === 0 || 
        selectedTypes.some(type => article.category.toLowerCase().includes(type.toLowerCase()));
      return matchesSearch && matchesType;
    });
  }, [encyclopediaArticles, searchQuery, selectedTypes]);

  // Filtered artifacts
  const filteredArtifacts = useMemo(() => {
    return artifacts.filter(artifact => {
      const matchesSearch = searchQuery === '' || 
        artifact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedTypes.length === 0 || 
        selectedTypes.some(type => artifact.type.toLowerCase().includes(type.toLowerCase()));
      return matchesSearch && matchesType;
    });
  }, [artifacts, searchQuery, selectedTypes]);

  // Close source menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sourceMenuRef.current && !sourceMenuRef.current.contains(e.target as Node)) {
        setSourceMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle source menu actions
  const handleSourceMenuClick = (e: React.MouseEvent, sourceId: string) => {
    e.stopPropagation();
    setSourceMenuId(sourceMenuId === sourceId ? null : sourceId);
  };

  const handleDeleteSource = (e: React.MouseEvent, sourceId: string, sourceName: string) => {
    e.stopPropagation();
    setDeleteModalState({ isOpen: true, type: 'source', id: sourceId, name: sourceName });
    setSourceMenuId(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.id || !deleteModalState.type) return;
    
    if (deleteModalState.type === 'source') {
      await deleteSource(deleteModalState.id);
    }
    
    setDeleteModalState({ isOpen: false, type: null, id: null, name: '' });
  };

  // Debounced auto-save for article content
  const saveArticleContent = useCallback(async (content: string) => {
    if (!selectedArticle) return;
    
    // Clear any pending save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Debounce save by 1 second
    saveTimeoutRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await updateArticle(selectedArticle.id, { 
          content,
          lastUpdated: new Date().toISOString()
        });
        console.log('📝 Article saved:', selectedArticle.id);
      } catch (error) {
        console.error('Failed to save article:', error);
      } finally {
        setIsSaving(false);
      }
    }, 1000);
  }, [selectedArticle, updateArticle]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Handle text selection - save selection/cursor position for formatting commands
  const handleTextSelection = useCallback(() => {
    // Use requestAnimationFrame to ensure selection is fully processed
    requestAnimationFrame(() => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        
        // Only save if selection/cursor is within our content area
        if (contentEditableRef.current?.contains(range.commonAncestorContainer)) {
          // Save the selection/cursor position for formatting commands to use
          savedSelectionRef.current = range.cloneRange();
          
          // Only close highlight menu if there's a text selection
          if (selection.toString().trim().length > 0) {
            setShowHighlightMenu(false);
          }
        }
      }
    });
  }, []);

  // Restore saved selection before applying formatting
  const restoreSelection = useCallback(() => {
    if (savedSelectionRef.current) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current);
      }
    }
  }, []);

  // Format text commands - fixed to restore selection first and keep toolbar open
  const formatText = useCallback((command: string, value?: string) => {
    // Mark that we're formatting to prevent toolbar from closing
    isFormattingRef.current = true;
    
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore the saved selection before executing command
    restoreSelection();
    
    // Execute the command
    document.execCommand(command, false, value);
    
    // Re-save the current selection so toolbar can be used again
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
    
    // Trigger save after format
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    // Hide highlight menu if open, but keep toolbar visible
    setShowHighlightMenu(false);
    
    // Reset formatting flag after a short delay
    setTimeout(() => {
      isFormattingRef.current = false;
    }, 100);
  }, [saveArticleContent, restoreSelection]);

  // Format heading - applies inline styling for partial text, block for full selection
  const formatHeading = useCallback((level: 'h1' | 'h2' | 'h3' | 'p') => {
    // Mark that we're formatting to prevent toolbar from closing
    isFormattingRef.current = true;
    
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      isFormattingRef.current = false;
      return;
    }
    
    const range = selection.getRangeAt(0);
    const selectedText = selection.toString();
    
    // If no text is selected, do nothing
    if (!selectedText.trim()) {
      isFormattingRef.current = false;
      return;
    }
    
    // Check if we're selecting entire block content
    const parentBlock = range.commonAncestorContainer.nodeType === Node.TEXT_NODE
      ? range.commonAncestorContainer.parentElement
      : range.commonAncestorContainer as HTMLElement;
    
    // Find the closest block element
    const blockParent = parentBlock?.closest('p, h1, h2, h3, h4, h5, h6, div, li');
    const isFullBlockSelection = blockParent && 
      blockParent.textContent?.trim() === selectedText.trim();
    
    if (level === 'p') {
      // For "Normal Text", reset formatting
      if (isFullBlockSelection) {
        // Full block: convert to paragraph
        document.execCommand('formatBlock', false, 'p');
      }
      // Remove inline font size styling
      document.execCommand('fontSize', false, '3'); // Reset to default size
      // Remove any custom font styling by using removeFormat selectively
      // We'll use fontSize 3 which is the browser default
    } else if (isFullBlockSelection) {
      // Full block selection: use semantic heading tags
      document.execCommand('formatBlock', false, level);
    } else {
      // Partial selection: apply inline font size styling
      // fontSize command uses 1-7 scale, we'll map our headings
      // h1 = 6 (32px), h2 = 5 (24px), h3 = 4 (18px)
      const fontSizeMap: Record<string, string> = {
        h1: '6',
        h2: '5', 
        h3: '4'
      };
      
      document.execCommand('fontSize', false, fontSizeMap[level]);
      
      // Also make it bold for heading appearance
      document.execCommand('bold', false);
    }
    
    // Re-save the current selection
    if (selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    // Reset formatting flag after a short delay
    setTimeout(() => {
      isFormattingRef.current = false;
    }, 100);
  }, [saveArticleContent, restoreSelection]);

  // Apply highlight color - keep selection after
  const applyHighlight = useCallback((color: string) => {
    // Mark that we're formatting to prevent toolbar from closing
    isFormattingRef.current = true;
    
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    document.execCommand('hiliteColor', false, color);
    
    // Re-save the current selection
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    setShowHighlightMenu(false);
    
    // Reset formatting flag after a short delay
    setTimeout(() => {
      isFormattingRef.current = false;
    }, 100);
  }, [saveArticleContent, restoreSelection]);

  // Remove highlight - keep selection after
  const removeHighlight = useCallback(() => {
    // Mark that we're formatting to prevent toolbar from closing
    isFormattingRef.current = true;
    
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    document.execCommand('hiliteColor', false, 'transparent');
    
    // Re-save the current selection
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    setShowHighlightMenu(false);
    
    // Reset formatting flag after a short delay
    setTimeout(() => {
      isFormattingRef.current = false;
    }, 100);
  }, [saveArticleContent, restoreSelection]);

  // Open Ask Cy with selected text
  const openAskCy = useCallback(() => {
    setShowAIChatSidePeek(true);
  }, []);

  // Get the display title for Encyclopedia
  const getDisplayTitle = () => {
    if (customTitle.trim()) {
      return customTitle;
    }
    return 'Cyrenza Knowledge Encyclopedia';
  };

  // Delete encyclopedia article
  const deleteArticle = async (articleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteArticleAction(articleId);
    setOpenMenuId(null);
  };

  // Create new article
  const createNewArticle = () => {
    setIsCreateArticleModalOpen(true);
  };

  // Handle article creation
  const handleCreateArticle = async () => {
    if (!newArticleTitle.trim()) return;

    try {
      await createArticle({
        title: newArticleTitle,
        category: 'domain-knowledge', // Default category
        content: '',
        summary: '',
        updatedBy: 'User',
        tags: [],
        relatedPages: []
      });
      
      setIsCreateArticleModalOpen(false);
      setNewArticleTitle('');
    } catch (error) {
      console.error('Failed to create article:', error);
    }
  };

  // Open add source modal
  const openAddSourceModal = () => {
    setIsAddSourceModalOpen(true);
  };

  // Handle source creation
  const handleAddSource = async () => {
    if (!newSourceName.trim() || !newSourceUrl.trim()) return;

    try {
      // Extract display URL from full URL
      const displayUrl = new URL(newSourceUrl).hostname;
      
      await addSource({
        title: newSourceName,
        organization: displayUrl,
        url: newSourceUrl,
        displayUrl,
        type: 'Document',
        typeColor: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
        usage: {
          aiEmployee: '',
          task: '',
          extractedData: '',
          citations: 0
        }
      });
      
      setIsAddSourceModalOpen(false);
      setNewSourceName('');
      setNewSourceUrl('');
    } catch (error) {
      console.error('Failed to add source:', error);
    }
  };

  // Section display names
  const sectionNames: Record<RecordsSection, string> = {
    artifacts: 'Artifacts',
    encyclopedia: 'Encyclopedia',
    sources: 'Sources'
  };

  // Section subheadings
  const sectionSubheadings: Record<RecordsSection, string> = {
    artifacts: 'AI-generated outputs',
    encyclopedia: 'Curated knowledge reference',
    sources: 'Raw input data & references'
  };

  return (
    <div className={`h-full overflow-y-auto overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className={`w-full max-w-7xl mx-auto px-4 md:px-6 pb-6 ${isExpandedView ? 'py-4' : 'py-12'}`}>
        
        {/* Header with Title - Hidden in expanded view */}
        {!isExpandedView && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-2xl font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                {sectionNames[activeSection]}
              </h1>
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                {sectionSubheadings[activeSection]}
              </p>
            </div>
          </div>

          {/* Section Tabs */}
          <div className={`flex border-b gap-2 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`}>
            {[
              { key: 'artifacts', label: 'Artifacts' },
              { key: 'encyclopedia', label: 'Encyclopedia' },
              { key: 'sources', label: 'Sources' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key as RecordsSection)}
                className={`px-4 py-2 text-sm font-normal tracking-tighter border-b-2 transition-colors ${
                  activeSection === tab.key
                    ? isDark ? 'border-gray-100 text-gray-100' : 'border-gray-900 text-gray-900'
                    : isDark ? 'border-transparent text-gray-500 hover:text-gray-300' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        )}

        {/* Library Content */}
        <div className={isExpandedView ? '' : 'mt-6'}>

          {/* Sources Section */}
          {activeSection === 'sources' && !selectedSource && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-7xl">
                {/* Header with Add Source Button */}
                <div className="flex items-center justify-between mb-4">
                  <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    External materials and references used by AI employees
                  </p>
                  <button
                    onClick={openAddSourceModal}
                    className={`px-3 py-1 text-xs font-normal tracking-tighter transition-colors ${
                      isDark ? 'text-black bg-white hover:bg-gray-100' : 'text-white bg-gray-900 hover:bg-gray-800'
                    }`}
                  >
                    + Add Source
                  </button>
                </div>

                {/* Sources Cards Grid */}
                <div className="grid md:grid-cols-3 gap-1">
                  {sources.length === 0 ? (
                    <div className={`col-span-3 text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm font-normal tracking-tighter">No sources added yet</p>
                      <p className="text-xs font-normal tracking-tighter mt-1">Click "+ Add Source" to get started</p>
                    </div>
                  ) : sources.map((source) => (
                  <div
                    key={source.id}
                    onClick={() => setSelectedSource(source)}
                    className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg group text-left cursor-pointer ${
                      isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                    }`}
                  >
                    {/* Icon and 3-dot Menu - Absolute position top right */}
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      <FileText className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
                      {/* 3-dot Menu */}
                      <div className="relative" ref={sourceMenuId === source.id ? sourceMenuRef : null}>
                        <button
                          onClick={(e) => handleSourceMenuClick(e, source.id)}
                          className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                            isDark ? 'hover:bg-[#333333]' : 'hover:bg-gray-200'
                          } ${sourceMenuId === source.id ? 'opacity-100' : ''}`}
                        >
                          <MoreHorizontal className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                        </button>
                        {/* Dropdown Menu */}
                        {sourceMenuId === source.id && (
                          <div className={`absolute right-0 top-full mt-1 w-32 py-1 rounded shadow-lg border z-50 ${
                            isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                          }`}>
                            <button
                              onClick={(e) => handleDeleteSource(e, source.id, source.title)}
                              className={`w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter flex items-center gap-2 text-red-500 ${
                                isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'
                              }`}
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Type Badge */}
                    <div className="mb-3">
                      <span className={`text-xs px-2 py-0.5 ${source.typeColor} font-normal tracking-tighter`}>
                        {source.type}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col">
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 text-left line-clamp-2 ${isDark ? 'text-gray-100' : 'text-black'}`}>
                        {source.title}
                      </h3>
                      <p className={`text-xs font-normal tracking-tighter text-left mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {source.organization}
                      </p>
                      <a 
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-blue-600 hover:text-blue-800 font-normal tracking-tighter text-left truncate underline"
                      >
                        {source.displayUrl}
                      </a>
                    </div>

                    {/* Date at bottom */}
                    <div className={`mt-auto pt-3 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-300'}`}>
                      <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        Added {source.dateAdded}
                      </p>
                    </div>
                  </div>
                ))}
                </div>

                {/* Empty State - Hidden when there are sources */}
                {/* <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
                    <FileText className="w-10 h-10 text-gray-400" />
                  </div>
                  <h2 className="heading-tertiary text-gray-900 mb-3">
                    No Sources Yet
                  </h2>
                  <p className="text-body-medium text-gray-500 max-w-md mx-auto mb-4">
                    External materials and references will appear here as AI employees discover and use them.
                  </p>
                </div> */}
              </div>
            </motion.div>
          )}

          {/* Source Detail View */}
          {activeSection === 'sources' && selectedSource && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-7xl">
                {/* Back Button */}
                <button
                  onClick={() => setSelectedSource(null)}
                  className={`flex items-center gap-2 text-sm font-normal tracking-tighter mb-4 transition-colors ${
                    isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sources
                </button>

                {/* Source Header */}
                <div className={`p-6 mb-4 border ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h1 className={`text-2xl font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{selectedSource.title}</h1>
                      <p className={`text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{selectedSource.organization}</p>
                      <a
                        href={selectedSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-normal tracking-tighter underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {selectedSource.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 font-normal tracking-tighter whitespace-nowrap`}>
                        {selectedSource.type}
                      </span>
                      <button
                        onClick={() => setIsExpandedView(!isExpandedView)}
                        className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-400 hover:text-gray-100' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'}`}
                        title={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'}
                      >
                        {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    Added {selectedSource.dateAdded} • {selectedSource.usage.citations} citations
                  </div>
                </div>

                {/* AI Usage Details */}
                <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
                  <h2 className={`text-lg font-normal tracking-tighter mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>How AI Used This Source</h2>
                  
                  <div className="space-y-4">
                    {/* AI Employee */}
                    <div>
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>AI Employee</h3>
                      <p className={`text-sm font-mono ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>{selectedSource.usage.aiEmployee}</p>
                    </div>

                    {/* Task */}
                    <div>
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Task</h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>{selectedSource.usage.task}</p>
                    </div>

                    {/* Extracted Data */}
                    <div>
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Extracted Data & Insights</h3>
                      <div className={`p-4 border ${isDark ? 'bg-[#252525] border-[#3a3a3a]' : 'bg-gray-50 border-gray-200'}`}>
                        <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                          {selectedSource.usage.extractedData}
                        </p>
                      </div>
                    </div>

                    {/* Citations Count */}
                    <div>
                      <h3 className={`text-sm font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Citations</h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                        This source has been referenced {selectedSource.usage.citations} times across different tasks
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Encyclopedia Section */}
          {activeSection === 'encyclopedia' && !selectedArticle && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Search Bar, Categories Filter and Create Button */}
              <div className="flex items-center justify-between mb-6">
                <div className="relative w-64">
                  <input
                    type="text"
                    placeholder="Find in encyclopedia..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all ${
                      isDark 
                        ? 'bg-[#252525] text-gray-100 placeholder-gray-500' 
                        : 'bg-gray-50 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="M21 21l-4.35-4.35"/>
                    </svg>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                      className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
                        isDark 
                          ? 'bg-[#1a1a1a] text-gray-300 hover:bg-[#252525]' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Categories
                      <ChevronDown className={`w-3 h-3 transition-transform ${showTypesDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    {showTypesDropdown && (
                      <div className={`absolute right-0 mt-1 w-36 py-1 border shadow-lg z-10 ${
                        isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                      }`}>
                        {['Articles', 'Guides', 'References', 'How-to', 'Concepts'].map((type) => (
                          <button
                            key={type}
                            onClick={() => {
                              setSelectedTypes(prev => 
                                prev.includes(type) 
                                  ? prev.filter(t => t !== type)
                                  : [...prev, type]
                              );
                            }}
                            className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors ${
                              isDark 
                                ? 'text-gray-300 hover:bg-[#252525]' 
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            {type}
                            {selectedTypes.includes(type) && (
                              <Check className="w-3 h-3" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={createNewArticle}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs transition-colors font-normal tracking-tighter ${
                      isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14m-7-7h14"/>
                    </svg>
                    Create Article
                  </button>
                </div>
              </div>

              {/* Wiki Introduction Card */}
              <div className={`relative p-4 border min-h-[200px] flex flex-col hover:shadow-lg transition-all duration-300 mb-1 ${
                isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2 py-1 font-normal tracking-tighter ${
                    isDark ? 'text-gray-100 border-[#3a3a3a] bg-[#252525]' : 'text-black border-white bg-white'
                  }`}>
                    KNOWLEDGE BASE
                  </span>
                  <BookOpen className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
                </div>
                
                <div className="mb-3 flex-1">
                  <h2 
                    className={`text-lg font-normal tracking-tighter cursor-pointer mb-1 ${isDark ? 'text-gray-100' : 'text-black'}`}
                    contentEditable={true}
                    suppressContentEditableWarning={true}
                    onBlur={(e) => {
                      const newTitle = e.currentTarget.textContent?.trim() || '';
                      if (newTitle && newTitle !== getDisplayTitle()) {
                        setCustomTitle(newTitle);
                        localStorage.setItem('encyclopediaCustomTitle', newTitle);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        e.currentTarget.blur();
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        e.currentTarget.textContent = getDisplayTitle();
                        e.currentTarget.blur();
                      }
                    }}
                    style={{ outline: 'none' }}
                  >
                    {getDisplayTitle()}
                  </h2>
                  <p className={`text-sm font-normal tracking-tighter leading-relaxed break-words ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    Living encyclopedia that grows automatically with your AI Workforce. Curated knowledge reference with wiki-style articles, domain-specific knowledge, and how-to guides.
                  </p>
                </div>
                
                <div className="mt-auto pt-2">
                  <div className="flex flex-wrap gap-1 mb-2">
                    <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                      isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                    }`}>
                      platform
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                      isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                    }`}>
                      intelligence
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-normal tracking-tighter ${
                      isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                    }`}>
                      AI Workforce
                    </span>
                  </div>
                  <div className={`flex items-center justify-between text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    <span className="font-normal tracking-tighter">AI Workforce</span>
                    <span className="font-normal tracking-tighter">Updated Daily</span>
                  </div>
                </div>
              </div>

              {/* Encyclopedia Articles Grid */}
              {filteredEncyclopediaArticles.length === 0 ? (
                <div className={`text-center py-20 border ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
                  <div className={`inline-flex items-center justify-center w-16 h-16 mb-4 ${isDark ? 'bg-[#252525]' : 'bg-white'}`}>
                    <BookOpen className={`w-8 h-8 ${isDark ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <h3 className={`text-lg font-normal tracking-tighter mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {searchQuery || selectedTypes.length > 0 ? 'No Matching Articles' : 'No Articles Yet'}
                  </h3>
                  <p className={`text-sm font-normal tracking-tighter max-w-md mx-auto ${isDark ? 'text-gray-200' : 'text-gray-600'}`}>
                    {searchQuery || selectedTypes.length > 0 
                      ? 'Try adjusting your search or filters to find articles.'
                      : 'Encyclopedia articles will appear here as your AI Workforce generates curated knowledge and reference materials.'}
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-1">
                  {filteredEncyclopediaArticles.map((article) => (
                  <div
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    className={`relative p-4 border min-h-[200px] flex flex-col hover:shadow-lg transition-all duration-300 cursor-pointer ${
                      isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                    }`}
                  >
                    {/* Category Badge and Menu */}
                    <div className="flex items-start justify-between mb-3">
                      <span className={`text-xs px-2 py-1 font-normal tracking-tighter uppercase ${
                        isDark ? 'text-white border-[#3a3a3a] bg-[#252525]' : 'text-black border-white bg-white'
                      }`}>
                        {article.category}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === article.id ? null : article.id);
                        }}
                        className={`p-1 rounded transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                      >
                        <MoreHorizontal className={`w-4 h-4 ${isDark ? 'text-white' : 'text-gray-600'}`} />
                      </button>
                      
                      {/* Delete Dropdown */}
                      {openMenuId === article.id && (
                        <div className={`absolute right-4 top-12 shadow-lg rounded z-10 min-w-[120px] border py-1 ${
                          isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                        }`}>
                          <button
                            onClick={(e) => deleteArticle(article.id, e)}
                            className={`w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter text-red-500 flex items-center gap-2 transition-colors ${
                              isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {/* Icon */}
                    <div className="mb-3">
                      <BookOpen className={`w-4 h-4 ${isDark ? 'text-white' : 'text-gray-700'}`} />
                    </div>
                    
                    {/* Title and Summary */}
                    <div className="flex-1">
                      <h3 className={`heading-quaternary mb-2 ${isDark ? 'text-white' : 'text-black'}`}>{article.title}</h3>
                      <p className={`text-xs line-clamp-3 ${isDark ? 'text-gray-200' : 'text-gray-600'}`}>{article.summary}</p>
                    </div>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mt-3 mb-3">
                      {article.tags.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className={`text-xs px-2 py-0.5 border ${
                          isDark ? 'bg-[#252525] border-[#3a3a3a] text-white' : 'bg-white border-gray-200 text-gray-700'
                        }`}>
                          {tag}
                        </span>
                      ))}
                      {article.tags.length > 2 && (
                        <span className={`text-xs px-2 py-0.5 ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                          +{article.tags.length - 2} more
                        </span>
                      )}
                    </div>
                    
                    {/* Footer with metadata */}
                    <div className={`flex items-center justify-between text-xs pt-3 border-t ${isDark ? 'text-gray-200 border-[#3a3a3a]' : 'text-gray-500 border-gray-300'}`}>
                      <span>{article.updatedBy}</span>
                      <span>{new Date(article.lastUpdated).toLocaleDateString()}</span>
                    </div>
                  </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Encyclopedia Article Detail View - Wiki Style from Resources */}
          {activeSection === 'encyclopedia' && selectedArticle && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`h-full flex flex-col transition-all duration-300 ${isDark ? 'bg-[#121212]' : 'bg-white'} ${showAIChatSidePeek ? 'mr-[500px]' : ''}`}
            >
              {/* Sticky Header - Back button, Title on left | Date, Type on right + Toolbar */}
              <div className={`sticky top-0 z-10 px-4 sm:px-6 lg:px-8 pt-6 pb-4 border-b ${isDark ? 'bg-[#121212] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
                {/* Row 1: Navigation and metadata */}
                <div className="flex items-center justify-between w-full mb-3">
                  {/* Left: Back button and Title */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => {
                        lastSavedArticleId.current = null;
                        setSelectedArticle(null);
                      }}
                      className={`inline-flex items-center text-sm transition-colors font-normal tracking-tighter ${isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                      ← Back
                    </button>
                    <div className={`w-px h-5 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    <h1 className={`text-lg font-medium tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {selectedArticle.title}
                    </h1>
                  </div>
                  
                  {/* Right: Date, Article Type, and Expand button */}
                  <div className={`flex items-center gap-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span className="font-normal tracking-tighter">Last updated {new Date(selectedArticle.lastUpdated).toLocaleDateString()}</span>
                    <span className={`px-2 py-0.5 font-normal tracking-tighter uppercase ${isDark ? 'bg-[#252525] text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      {selectedArticle.category}
                    </span>
                    <button
                      onClick={() => setIsExpandedView(!isExpandedView)}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-400 hover:text-gray-100' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'}`}
                      title={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'}
                    >
                      {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                
                {/* Row 2: Formatting Toolbar - Always visible */}
                <div className="flex items-center justify-center">
                  {/* Formatting tools */}
                  <div 
                    className="flex items-center gap-0.5"
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    {/* Normal Text button */}
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatHeading('p'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Normal Text"
                    >
                      <Type className="w-3.5 h-3.5" />
                    </button>
                    {/* Heading buttons */}
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatHeading('h1'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Heading 1"
                    >
                      <Heading1 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatHeading('h2'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Heading 2"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatHeading('h3'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Heading 3"
                    >
                      <Heading3 className="w-3.5 h-3.5" />
                    </button>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('bold'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Bold (Ctrl+B)"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('italic'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Italic (Ctrl+I)"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('underline'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Underline (Ctrl+U)"
                    >
                      <Underline className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('strikeThrough'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Strikethrough"
                    >
                      <Strikethrough className="w-3.5 h-3.5" />
                    </button>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    {/* Highlight button with dropdown */}
                    <div className="relative">
                      <button
                        onMouseDown={(e) => { e.preventDefault(); setShowHighlightMenu(!showHighlightMenu); }}
                        className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                        title="Highlight"
                      >
                        <Highlighter className="w-3.5 h-3.5" />
                      </button>
                      {showHighlightMenu && (
                        <div 
                          className={`absolute top-full left-0 mt-1 p-1.5 rounded shadow-lg border flex gap-1 z-50 ${isDark ? 'bg-[#252525] border-[#3a3a3a]' : 'bg-white border-gray-200'}`}
                          onMouseDown={(e) => e.preventDefault()}
                        >
                          <button
                            onMouseDown={(e) => { e.preventDefault(); applyHighlight('#fef08a'); }}
                            className="w-5 h-5 rounded bg-yellow-200 hover:ring-2 ring-yellow-400"
                            title="Yellow"
                          />
                          <button
                            onMouseDown={(e) => { e.preventDefault(); applyHighlight('#bbf7d0'); }}
                            className="w-5 h-5 rounded bg-green-200 hover:ring-2 ring-green-400"
                            title="Green"
                          />
                          <button
                            onMouseDown={(e) => { e.preventDefault(); applyHighlight('#bfdbfe'); }}
                            className="w-5 h-5 rounded bg-blue-200 hover:ring-2 ring-blue-400"
                            title="Blue"
                          />
                          <button
                            onMouseDown={(e) => { e.preventDefault(); applyHighlight('#fbcfe8'); }}
                            className="w-5 h-5 rounded bg-pink-200 hover:ring-2 ring-pink-400"
                            title="Pink"
                          />
                          <button
                            onMouseDown={(e) => { e.preventDefault(); applyHighlight('#fecaca'); }}
                            className="w-5 h-5 rounded bg-red-200 hover:ring-2 ring-red-400"
                            title="Red"
                          />
                          <button
                            onMouseDown={(e) => { e.preventDefault(); removeHighlight(); }}
                            className={`w-5 h-5 rounded border flex items-center justify-center text-xs ${isDark ? 'border-[#3a3a3a] text-gray-400' : 'border-gray-300 text-gray-500'}`}
                            title="Remove Highlight"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('insertUnorderedList'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('insertOrderedList'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Numbered List"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                    </button>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    <button
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsLinkModalOpen(true);
                      }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Insert Link"
                    >
                      <Link className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); formatText('formatBlock', 'blockquote'); }}
                      className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Quote"
                    >
                      <Quote className="w-3.5 h-3.5" />
                    </button>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    {/* Ask Cy button */}
                    <button
                      onMouseDown={(e) => { e.preventDefault(); openAskCy(); }}
                      className={`p-1.5 rounded transition-colors flex items-center gap-1 ${isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Ask Cy"
                    >
                      <span className="text-xs font-normal tracking-tighter">Ask Cy</span>
                    </button>
                    <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    {/* Text Size Control */}
                    <button
                      onClick={() => setTextSize(prev => prev === 'large' ? 'medium' : prev === 'medium' ? 'small' : 'small')}
                      disabled={textSize === 'small'}
                      className={`p-1.5 rounded transition-colors ${textSize === 'small' ? 'opacity-30 cursor-not-allowed' : isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Decrease text size"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className={`text-[10px] font-medium tracking-tighter min-w-[14px] text-center ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      {textSize === 'small' ? 'S' : textSize === 'medium' ? 'M' : 'L'}
                    </span>
                    <button
                      onClick={() => setTextSize(prev => prev === 'small' ? 'medium' : prev === 'medium' ? 'large' : 'large')}
                      disabled={textSize === 'large'}
                      className={`p-1.5 rounded transition-colors ${textSize === 'large' ? 'opacity-30 cursor-not-allowed' : isDark ? 'hover:bg-[#2a2a2a] text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}
                      title="Increase text size"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content Area - Clean & Minimal */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-3xl mx-auto">
                  {/* Summary */}
                  <div className="mb-8">
                    <p className={`leading-relaxed font-normal tracking-tighter ${textSize === 'small' ? 'text-sm' : textSize === 'medium' ? 'text-base' : 'text-lg'} ${isDark ? 'text-gray-200' : 'text-gray-600'}`}>
                      {selectedArticle.summary}
                    </p>
                  </div>

                  {/* Content - Editable */}
                  <div className={`max-w-none ${isDark ? '' : ''}`}>
                    <article>
                      <div 
                        ref={(el) => {
                          contentEditableRef.current = el;
                          // Only set innerHTML when article changes, not on every render
                          if (el && selectedArticle && lastSavedArticleId.current !== selectedArticle.id) {
                            el.innerHTML = selectedArticle.content;
                            lastSavedArticleId.current = selectedArticle.id;
                          }
                        }}
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        data-content-editable="true"
                        className={`focus:outline-none min-h-[300px] leading-relaxed tracking-tighter font-normal
                          ${textSize === 'small' ? 'text-sm' : textSize === 'medium' ? 'text-base' : 'text-lg'}
                          ${textSize === 'small' 
                            ? '[&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h4]:text-sm [&_h5]:text-xs [&_h6]:text-xs' 
                            : textSize === 'medium'
                            ? '[&_h1]:text-2xl [&_h2]:text-xl [&_h3]:text-lg [&_h4]:text-base [&_h5]:text-sm [&_h6]:text-sm'
                            : '[&_h1]:text-3xl [&_h2]:text-2xl [&_h3]:text-xl [&_h4]:text-lg [&_h5]:text-base [&_h6]:text-base'}
                          [&_h1]:font-medium [&_h1]:tracking-tighter [&_h1]:mb-3 [&_h1]:mt-6
                          [&_h2]:font-medium [&_h2]:tracking-tighter [&_h2]:mb-2 [&_h2]:mt-5
                          [&_h3]:font-medium [&_h3]:tracking-tighter [&_h3]:mb-2 [&_h3]:mt-4
                          [&_h4]:font-medium [&_h4]:tracking-tighter [&_h4]:mb-1 [&_h4]:mt-3
                          [&_h5]:font-medium [&_h5]:tracking-tighter [&_h5]:mb-1 [&_h5]:mt-2
                          [&_h6]:font-medium [&_h6]:tracking-tighter [&_h6]:mb-1 [&_h6]:mt-2
                          [&_p]:mb-3 [&_p]:leading-relaxed [&_p]:tracking-tighter
                          [&_ul]:mb-3 [&_ul]:ml-5 [&_ul]:list-disc [&_ul]:leading-relaxed [&_ul]:tracking-tighter
                          [&_ol]:mb-3 [&_ol]:ml-5 [&_ol]:list-decimal [&_ol]:leading-relaxed [&_ol]:tracking-tighter
                          [&_li]:mb-1 [&_li]:leading-relaxed [&_li]:tracking-tighter
                          [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4 [&_blockquote]:tracking-tighter
                          [&_a]:underline [&_a]:text-blue-400
                          [&_*]:!color-inherit [&_span[style*="color"]]:!text-inherit
                          ${isDark ? 'text-gray-100 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_h4]:text-white [&_h5]:text-white [&_h6]:text-white [&_p]:text-gray-100 [&_li]:text-gray-100 [&_strong]:text-white [&_b]:text-white [&_blockquote]:border-gray-500' : 'text-gray-700 [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900 [&_h4]:text-gray-800 [&_h5]:text-gray-800 [&_h6]:text-gray-800 [&_p]:text-gray-700 [&_li]:text-gray-700 [&_blockquote]:border-gray-300'}`}
                        onClick={handleTextSelection}
                        onMouseUp={handleTextSelection}
                        onKeyUp={() => {
                          handleTextSelection();
                          // Auto-save on typing
                          if (contentEditableRef.current) {
                            saveArticleContent(contentEditableRef.current.innerHTML);
                          }
                        }}
                        onInput={() => {
                          // Auto-save on any input
                          if (contentEditableRef.current) {
                            saveArticleContent(contentEditableRef.current.innerHTML);
                          }
                        }}
                        onPaste={(e) => {
                          // Intercept paste to handle content properly
                          e.preventDefault();
                          
                          // Try to get HTML first (from rich text sources)
                          let html = e.clipboardData.getData('text/html');
                          const plainText = e.clipboardData.getData('text/plain');
                          
                          if (html) {
                            // Clean HTML: remove inline color and font-family styles but keep formatting
                            const tempDiv = document.createElement('div');
                            tempDiv.innerHTML = html;
                            
                            // Remove all style attributes that contain color or font-family
                            tempDiv.querySelectorAll('[style]').forEach(el => {
                              const style = el.getAttribute('style') || '';
                              // Remove color, background, and font-family styles
                              const cleanedStyle = style
                                .split(';')
                                .filter(s => !s.includes('color') && !s.includes('background') && !s.includes('font-family') && !s.includes('font-size') && !s.includes('letter-spacing'))
                                .join(';');
                              if (cleanedStyle.trim()) {
                                el.setAttribute('style', cleanedStyle);
                              } else {
                                el.removeAttribute('style');
                              }
                            });
                            
                            // Remove font tags (often contain color and font-face)
                            tempDiv.querySelectorAll('font').forEach(el => {
                              el.replaceWith(...el.childNodes);
                            });
                            
                            // Remove span elements that only contain styling (no semantic meaning)
                            tempDiv.querySelectorAll('span').forEach(el => {
                              if (!el.getAttribute('class') && !el.textContent?.trim()) {
                                el.replaceWith(...el.childNodes);
                              }
                            });
                            
                            // Insert cleaned HTML
                            const selection = window.getSelection();
                            if (selection && selection.rangeCount > 0) {
                              const range = selection.getRangeAt(0);
                              range.deleteContents();
                              const fragment = range.createContextualFragment(tempDiv.innerHTML);
                              range.insertNode(fragment);
                              range.collapse(false);
                            }
                          } else {
                            // Plain text - convert markdown to HTML
                            // First, handle lists before other replacements
                            const lines = plainText.split('\n');
                            let processedLines: string[] = [];
                            let inUnorderedList = false;
                            let inOrderedList = false;
                            
                            for (let i = 0; i < lines.length; i++) {
                              const line = lines[i];
                              const unorderedMatch = line.match(/^[\s]*[-*+]\s+(.+)$/);
                              const orderedMatch = line.match(/^[\s]*(\d+)[.)]\s+(.+)$/);
                              
                              if (unorderedMatch) {
                                // Unordered list item
                                if (inOrderedList) {
                                  processedLines.push('</ol>');
                                  inOrderedList = false;
                                }
                                if (!inUnorderedList) {
                                  processedLines.push('<ul>');
                                  inUnorderedList = true;
                                }
                                processedLines.push(`<li>${unorderedMatch[1]}</li>`);
                              } else if (orderedMatch) {
                                // Ordered list item
                                if (inUnorderedList) {
                                  processedLines.push('</ul>');
                                  inUnorderedList = false;
                                }
                                if (!inOrderedList) {
                                  processedLines.push('<ol>');
                                  inOrderedList = true;
                                }
                                processedLines.push(`<li>${orderedMatch[2]}</li>`);
                              } else {
                                // Close any open lists
                                if (inUnorderedList) {
                                  processedLines.push('</ul>');
                                  inUnorderedList = false;
                                }
                                if (inOrderedList) {
                                  processedLines.push('</ol>');
                                  inOrderedList = false;
                                }
                                processedLines.push(line);
                              }
                            }
                            
                            // Close any remaining open lists
                            if (inUnorderedList) processedLines.push('</ul>');
                            if (inOrderedList) processedLines.push('</ol>');
                            
                            let processedText = processedLines.join('\n')
                              // Headers
                              .replace(/^### (.+)$/gm, '<h3>$1</h3>')
                              .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                              .replace(/^# (.+)$/gm, '<h1>$1</h1>')
                              // Bold and italic
                              .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
                              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                              // Only convert single asterisks to em if not part of a list marker
                              .replace(/(?<![*-])\*([^*\n]+)\*(?![*])/g, '<em>$1</em>')
                              // Links
                              .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
                              // Line breaks for non-list content (preserve paragraphs)
                              .replace(/\n\n/g, '</p><p>')
                              .replace(/(?<!>)\n(?!<)/g, '<br>');
                            
                            // Wrap in paragraph if it contains paragraph breaks and isn't just a list
                            if (processedText.includes('</p><p>') && !processedText.startsWith('<ul>') && !processedText.startsWith('<ol>')) {
                              processedText = '<p>' + processedText + '</p>';
                            }
                            
                            const selection = window.getSelection();
                            if (selection && selection.rangeCount > 0) {
                              const range = selection.getRangeAt(0);
                              range.deleteContents();
                              const fragment = range.createContextualFragment(processedText);
                              range.insertNode(fragment);
                              range.collapse(false);
                            }
                          }
                          
                          // Trigger save
                          if (contentEditableRef.current) {
                            saveArticleContent(contentEditableRef.current.innerHTML);
                          }
                        }}
                        onBlur={() => {
                          // Just close the highlight menu on blur
                          setShowHighlightMenu(false);
                        }}
                      />
                    </article>
                  </div>

                  {/* Saving indicator */}
                  {isSaving && (
                    <div className={`fixed bottom-4 right-4 px-3 py-1.5 rounded text-xs font-normal tracking-tighter ${isDark ? 'bg-[#252525] text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      Saving...
                    </div>
                  )}

                  {/* Tags */}
                  {selectedArticle.tags.length > 0 && (
                    <div className={`mt-8 pt-6 border-t ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`}>
                      <div className="flex flex-wrap gap-2">
                        {selectedArticle.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`text-xs px-2 py-1 font-normal tracking-tighter ${isDark ? 'bg-[#252525] text-gray-200' : 'bg-gray-100 text-gray-600'}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Chat Side Peek for Articles */}
              <AIChatSidePeek
                isOpen={showAIChatSidePeek}
                onClose={() => setShowAIChatSidePeek(false)}
              />
            </motion.div>
          )}

          {/* Artifacts Section */}
          {activeSection === 'artifacts' && !selectedArtifact && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Search Bar and Types Filter */}
              <div className="flex items-center justify-between mb-6">
                <div className="relative w-full md:w-[calc(33.333%-2px)]">
                  <input
                    type="text"
                    placeholder="Find artifacts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all ${
                      isDark 
                        ? 'bg-[#252525] text-gray-100 placeholder-gray-500' 
                        : 'bg-gray-50 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="M21 21l-4.35-4.35"/>
                    </svg>
                  </div>
                </div>
                <div className="relative">
                  <button
                    onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
                      isDark 
                        ? 'bg-[#1a1a1a] text-gray-300 hover:bg-[#252525]' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Types
                    <ChevronDown className={`w-3 h-3 transition-transform ${showTypesDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  {showTypesDropdown && (
                    <div className={`absolute right-0 mt-1 w-36 py-1 border shadow-lg z-10 ${
                      isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                    }`}>
                      {['Reports', 'Analysis', 'Summaries', 'Insights', 'Recommendations'].map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            setSelectedTypes(prev => 
                              prev.includes(type) 
                                ? prev.filter(t => t !== type)
                                : [...prev, type]
                            );
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors ${
                            isDark 
                              ? 'text-gray-300 hover:bg-[#252525]' 
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {type}
                          {selectedTypes.includes(type) && (
                            <Check className="w-3 h-3" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="max-w-7xl">
                {/* Header */}
                <div className="mb-4">
                  <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    AI-generated outputs, analysis, and strategic intelligence
                  </p>
                </div>

                {/* Introduction Card */}
                <div className={`relative h-48 p-6 mb-1 group hover:shadow-lg transition-all duration-300 flex flex-col border ${
                  isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                }`}>
                  {/* Badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs px-2 py-1 font-normal tracking-tighter ${
                      isDark ? 'text-gray-100 border-[#3a3a3a] bg-[#252525]' : 'text-black border-white bg-white'
                    }`}>
                      AI-GENERATED OUTPUTS
                    </span>
                  </div>

                  {/* Title - Editable */}
                  <h3
                    className={`text-lg font-normal tracking-tighter mb-3 cursor-pointer outline-none ${isDark ? 'text-gray-100' : 'text-black'}`}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newTitle = e.currentTarget.textContent || '';
                      console.log('📝 Artifacts title updated:', newTitle);
                    }}
                  >
                    Artifacts—AI Work Products
                  </h3>

                  {/* Description */}
                  <p className={`text-sm font-normal tracking-tighter leading-relaxed mb-4 break-words ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    Where Cyrenza's analysis and creative intelligence live. AI-generated reports, summaries, recommendations, insights, anomalies detected, and strategic intelligence objects.
                  </p>

                  {/* Tags & Footer */}
                  <div className={`mt-auto flex items-center justify-between text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    <div className="flex gap-1.5">
                      <span className={`px-2 py-0.5 font-normal tracking-tighter ${
                        isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                      }`}>AI Analysis</span>
                      <span className={`px-2 py-0.5 font-normal tracking-tighter ${
                        isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                      }`}>Intelligence</span>
                      <span className={`px-2 py-0.5 font-normal tracking-tighter ${
                        isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-white'
                      }`}>Reusable</span>
                    </div>
                    <div className="flex items-center gap-3 font-normal tracking-tighter">
                      <span>AI Workforce</span>
                      <span>•</span>
                      <span>Live Updates</span>
                    </div>
                  </div>
                </div>

                {/* Empty State or Artifacts Grid */}
                {filteredArtifacts.length === 0 ? (
                  <div className={`text-center py-20 border ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
                    <div className={`inline-flex items-center justify-center w-16 h-16 mb-4 ${isDark ? 'bg-[#252525]' : 'bg-white'}`}>
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className={`text-lg font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                      {searchQuery || selectedTypes.length > 0 ? 'No Matching Artifacts' : 'No Artifacts Yet'}
                    </h3>
                    <p className={`text-sm font-normal tracking-tighter max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {searchQuery || selectedTypes.length > 0 
                        ? 'Try adjusting your search or filters to find artifacts.'
                        : 'AI-generated outputs will appear here when AI employees complete analyses, generate reports, or create strategic intelligence objects.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-1.5">
                    {filteredArtifacts.map((artifact) => (
                      <div
                        key={artifact.id}
                        onClick={() => setSelectedArtifact(artifact)}
                        className={`relative min-h-[200px] p-4 cursor-pointer group hover:shadow-lg transition-all duration-300 flex flex-col border ${
                          isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                        }`}
                      >
                        {/* Type Badge */}
                        <div className="absolute top-4 right-4">
                          <FileText className="w-4 h-4 text-gray-400" />
                        </div>

                        {/* Type Label */}
                        <div className="mb-2">
                          <span className={`text-xs px-2 py-0.5 font-normal tracking-tighter capitalize ${
                            isDark ? 'text-gray-400 border-[#3a3a3a] bg-[#252525]' : 'text-gray-600 border-white bg-white'
                          }`}>
                            {artifact.type}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className={`text-sm font-normal tracking-tighter mb-2 line-clamp-2 pr-6 ${isDark ? 'text-gray-100' : 'text-black'}`}>
                          {artifact.title}
                        </h3>

                        {/* AI Employee */}
                        <p className={`text-xs font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Created by: {artifact.createdBy.replace('CY_', '').replace(/_/g, ' ')}
                        </p>

                        {/* Content Preview */}
                        <p className={`text-xs font-normal tracking-tighter leading-relaxed line-clamp-3 flex-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                          {artifact.content}
                        </p>

                        {/* Footer */}
                        <div className={`flex items-center justify-between text-xs mt-3 pt-3 border-t ${isDark ? 'text-gray-500 border-[#3a3a3a]' : 'text-gray-500 border-gray-200'}`}>
                          <span className="font-normal tracking-tighter">
                            {new Date(artifact.createdAt).toLocaleDateString()}
                          </span>
                          <span className="font-normal tracking-tighter">
                            {artifact.sources.length} sources
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Artifact Detail View */}
          {activeSection === 'artifacts' && selectedArtifact && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`transition-all duration-300 h-full flex flex-col ${showAIChatSidePeek ? 'mr-[500px]' : ''}`}
            >
              {/* Sticky Header */}
              <div className={`sticky top-0 z-10 pb-4 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
                <div className="max-w-4xl mx-auto">
                  {/* Back Button */}
                  <button
                    onClick={() => setSelectedArtifact(null)}
                    className={`flex items-center gap-2 text-sm mb-4 font-normal tracking-tighter transition-colors ${
                      isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Artifacts
                  </button>

                  {/* Type Label */}
                  <span className={`text-xs font-normal tracking-tighter uppercase ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    {selectedArtifact.type}
                  </span>

                  {/* Title and Action Buttons */}
                  <div className="flex items-start justify-between gap-4 mt-2 mb-3">
                    <h1 className={`text-2xl font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                      {selectedArtifact.title}
                    </h1>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsExpandedView(!isExpandedView)}
                        className={`flex-shrink-0 p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#2a2a2a] text-gray-400 hover:text-gray-100' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'}`}
                        title={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'}
                      >
                        {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setShowAIChatSidePeek(true)}
                        className={`flex-shrink-0 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors ${
                          isDark 
                            ? 'bg-[#252525] text-gray-300 hover:bg-[#3a3a3a] hover:text-white' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                        }`}
                      >
                        Ask Cy
                      </button>
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className={`flex items-center gap-4 text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    <span>{selectedArtifact.createdBy.replace('CY_', '').replace(/_/g, ' ')}</span>
                    <span>•</span>
                    <span>{new Date(selectedArtifact.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    {selectedArtifact.sources.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{selectedArtifact.sources.length} sources</span>
                      </>
                    )}
                  </div>

                  {/* Divider */}
                  <div className={`border-t mt-4 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`} />
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto pt-4">
                  {/* Prompt - Clickable to link back to conversation */}
                  {selectedArtifact.linkedContext.prompt && (
                    <div className="mb-6">
                      <p className={`text-xs font-normal tracking-tighter uppercase mb-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        Prompt
                      </p>
                      <button
                        onClick={() => {
                          // Navigate to conversation if available
                          if (selectedArtifact.conversationId) {
                            // TODO: Navigate to conversation
                            console.log('Navigate to conversation:', selectedArtifact.conversationId);
                          }
                        }}
                        className={`text-left text-sm font-normal tracking-tighter leading-relaxed transition-colors group ${
                          selectedArtifact.conversationId 
                            ? 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer' 
                            : isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}
                      >
                        {selectedArtifact.linkedContext.prompt}
                        {selectedArtifact.conversationId && (
                          <span className="ml-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity text-blue-500">
                            → View conversation
                          </span>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Content */}
                  <div className="mb-8">
                    <div className={`max-w-none`}>
                      <Markdown
                      components={{
                        h2: ({ children }) => (
                          <h2 className={`text-xl font-medium tracking-tighter mt-5 mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className={`text-lg font-medium tracking-tighter mt-4 mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                            {children}
                          </h3>
                        ),
                        h4: ({ children }) => (
                          <h4 className={`text-base font-medium tracking-tighter mt-3 mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                            {children}
                          </h4>
                        ),
                        p: ({ children }) => (
                          <p className={`text-sm font-normal tracking-tighter leading-relaxed mb-3 ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className={`text-sm font-normal tracking-tighter leading-relaxed mb-3 ml-4 list-disc ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className={`text-sm font-normal tracking-tighter leading-relaxed mb-3 ml-4 list-decimal ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className={`mb-1 tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>{children}</li>
                        ),
                        strong: ({ children }) => (
                          <strong className={`font-medium tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {children}
                          </strong>
                        ),
                        a: ({ href, children }) => (
                          <a 
                            href={href} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-500 underline underline-offset-2 tracking-tighter"
                          >
                            {children}
                          </a>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className={`border-l-2 pl-4 italic my-4 tracking-tighter ${isDark ? 'border-gray-500 text-gray-300' : 'border-gray-300 text-gray-600'}`}>
                            {children}
                          </blockquote>
                        ),
                        code: ({ className, children }) => {
                          const isInline = !className;
                          if (isInline) {
                            return (
                              <code className={`px-1.5 py-0.5 text-sm font-mono rounded ${isDark ? 'bg-[#2a2a2a] text-gray-200' : 'bg-gray-100 text-gray-800'}`}>
                                {children}
                              </code>
                            );
                          }
                          return (
                            <code className={`block text-sm font-mono ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                              {children}
                            </code>
                          );
                        },
                        pre: ({ children }) => (
                          <pre className={`p-4 my-4 overflow-x-auto text-sm font-mono rounded ${isDark ? 'bg-[#1a1a1a] border border-[#2a2a2a]' : 'bg-gray-50 border border-gray-200'}`}>
                            {children}
                          </pre>
                        ),
                      }}
                    >
                      {selectedArtifact.content}
                    </Markdown>
                  </div>
                </div>

                {/* Divider */}
                <div className={`border-t mb-6 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`} />

                {/* Sources - Links with hover preview */}
                {selectedArtifact.sources.length > 0 && (
                  <div className="mb-6">
                    <p className={`text-xs font-normal tracking-tighter uppercase mb-3 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      Sources
                    </p>
                    <ul className="space-y-2">
                      {selectedArtifact.sources.map((source, index) => {
                        // Check if source looks like a URL or file
                        const isUrl = source.startsWith('http') || source.includes('.com') || source.includes('.org');
                        const isFile = source.includes('.pdf') || source.includes('.xlsx') || source.includes('.doc');
                        
                        return (
                          <li key={index} className="relative group">
                            {isUrl ? (
                              <a
                                href={source.startsWith('http') ? source : `https://${source}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 text-sm font-normal tracking-tighter transition-colors ${
                                  isDark 
                                    ? 'text-gray-300 hover:text-blue-400 underline underline-offset-2 decoration-gray-600 hover:decoration-blue-400' 
                                    : 'text-gray-700 hover:text-blue-600 underline underline-offset-2 decoration-gray-300 hover:decoration-blue-500'
                                }`}
                              >
                                {source}
                                <ExternalLink className="w-3 h-3 opacity-50" />
                              </a>
                            ) : isFile ? (
                              <span className={`inline-flex items-center gap-1.5 text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                <FileText className="w-3 h-3" />
                                {source}
                              </span>
                            ) : (
                              <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                {source}
                              </span>
                            )}
                            
                            {/* Hover preview tooltip for URLs */}
                            {isUrl && (() => {
                              // Extract domain info for preview
                              const urlObj = (() => {
                                try {
                                  return new URL(source.startsWith('http') ? source : `https://${source}`);
                                } catch {
                                  return null;
                                }
                              })();
                              const domain = urlObj?.hostname?.replace('www.', '') || source;
                              const faviconUrl = urlObj ? `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=64` : null;
                              
                              return (
                                <div className={`absolute left-0 top-full mt-2 w-64 p-3 border shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 ${
                                  isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                                }`}>
                                  <div className="flex items-start gap-3">
                                    {/* Favicon */}
                                    <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center ${isDark ? 'bg-[#252525]' : 'bg-gray-100'}`}>
                                      {faviconUrl ? (
                                        <img 
                                          src={faviconUrl} 
                                          alt="" 
                                          className="w-6 h-6"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                          }}
                                        />
                                      ) : (
                                        <ExternalLink className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                                      )}
                                    </div>
                                    
                                    {/* Domain info */}
                                    <div className="flex-1 min-w-0">
                                      <p className={`text-sm font-medium tracking-tighter truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                                        {domain}
                                      </p>
                                      <p className={`text-xs font-normal tracking-tighter truncate mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                        {source}
                                      </p>
                                    </div>
                                  </div>
                                  
                                  {/* Click hint */}
                                  <div className={`mt-2 pt-2 border-t flex items-center gap-1.5 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-100'}`}>
                                    <ExternalLink className={`w-3 h-3 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                                    <span className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                      Click to open in new tab
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Tags - UI badges */}
                {selectedArtifact.tags.length > 0 && (
                  <div className="mb-6">
                    <p className={`text-xs font-normal tracking-tighter uppercase mb-3 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      Tags
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedArtifact.tags.map((tag, index) => (
                        <span
                          key={index}
                          className={`px-2 py-0.5 text-xs font-normal tracking-tighter transition-colors cursor-default ${
                            isDark 
                              ? 'bg-[#252525] text-gray-400 hover:bg-[#3a3a3a] hover:text-gray-300' 
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-700'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Linked Context - Only Task and Project, no conversation ID */}
                {(selectedArtifact.linkedContext.taskId || selectedArtifact.linkedContext.projectId) && (
                  <div className="mb-6">
                    <p className={`text-xs font-normal tracking-tighter uppercase mb-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      References
                    </p>
                    <div className={`text-sm font-normal tracking-tighter space-y-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {selectedArtifact.linkedContext.taskId && <p>Task: {selectedArtifact.linkedContext.taskId}</p>}
                      {selectedArtifact.linkedContext.projectId && <p>Project: {selectedArtifact.linkedContext.projectId}</p>}
                    </div>
                  </div>
                )}
                </div>
              </div>

              {/* AI Chat Side Peek for Artifacts */}
              <AIChatSidePeek
                isOpen={showAIChatSidePeek}
                onClose={() => setShowAIChatSidePeek(false)}
              />
            </motion.div>
          )}
        </div>

      </div>

      {/* Create Article Modal */}
      <Dialog open={isCreateArticleModalOpen} onOpenChange={setIsCreateArticleModalOpen}>
        <DialogContent className={`sm:max-w-[425px] ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
          <DialogHeader>
            <DialogTitle className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Create Encyclopedia Article</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <input
              type="text"
              placeholder="Enter article title"
              value={newArticleTitle}
              onChange={(e) => setNewArticleTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newArticleTitle.trim()) {
                  handleCreateArticle();
                }
              }}
              className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                isDark ? 'border-[#3a3a3a] focus:border-gray-100 text-gray-100 placeholder:text-gray-500' : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400'
              }`}
              autoFocus
            />
            <p className={`text-xs mt-2 font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              Category will be automatically detected from the title
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsCreateArticleModalOpen(false);
                setNewArticleTitle('');
              }}
              className={`px-3 py-1.5 text-sm transition-colors font-normal tracking-tighter ${
                isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleCreateArticle}
              disabled={!newArticleTitle.trim()}
              className={`px-3 py-1.5 text-sm transition-colors font-normal tracking-tighter ${
                isDark 
                  ? 'bg-white text-black hover:bg-gray-100 disabled:bg-[#3a3a3a] disabled:text-gray-500' 
                  : 'bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-300'
              } disabled:cursor-not-allowed`}
            >
              Create
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Source Modal */}
      <Dialog open={isAddSourceModalOpen} onOpenChange={setIsAddSourceModalOpen}>
        <DialogContent className={`sm:max-w-[425px] ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
          <DialogHeader>
            <DialogTitle className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Add Source</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <input
              type="text"
              placeholder="Source name"
              value={newSourceName}
              onChange={(e) => setNewSourceName(e.target.value)}
              className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                isDark ? 'border-[#3a3a3a] focus:border-gray-100 text-gray-100 placeholder:text-gray-500' : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400'
              }`}
            />
            <input
              type="url"
              placeholder="Source URL"
              value={newSourceUrl}
              onChange={(e) => setNewSourceUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newSourceName.trim() && newSourceUrl.trim()) {
                  handleAddSource();
                }
              }}
              className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                isDark ? 'border-[#3a3a3a] focus:border-gray-100 text-gray-100 placeholder:text-gray-500' : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400'
              }`}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsAddSourceModalOpen(false);
                setNewSourceName('');
                setNewSourceUrl('');
              }}
              className={`px-3 py-1 text-xs font-normal tracking-tighter transition-colors border ${
                isDark ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleAddSource}
              disabled={!newSourceName.trim() || !newSourceUrl.trim()}
              className={`px-3 py-1 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark 
                  ? 'bg-white text-black hover:bg-gray-100' 
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              Add
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Insert Link Modal */}
      <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
        <DialogContent className={`sm:max-w-[400px] ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
          <DialogHeader>
            <DialogTitle className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Insert Link</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <input
              type="url"
              placeholder="Enter URL (e.g., https://example.com)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && linkUrl.trim()) {
                  formatText('createLink', linkUrl);
                  setIsLinkModalOpen(false);
                  setLinkUrl('');
                }
              }}
              className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                isDark ? 'border-[#3a3a3a] focus:border-gray-100 text-gray-100 placeholder:text-gray-500' : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400'
              }`}
              autoFocus
            />
            <p className={`text-xs mt-2 font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              The link will be applied to your selected text
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsLinkModalOpen(false);
                setLinkUrl('');
              }}
              className={`px-3 py-1.5 text-sm transition-colors font-normal tracking-tighter ${
                isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (linkUrl.trim()) {
                  formatText('createLink', linkUrl);
                  setIsLinkModalOpen(false);
                  setLinkUrl('');
                }
              }}
              disabled={!linkUrl.trim()}
              className={`px-3 py-1.5 text-sm transition-colors font-normal tracking-tighter ${
                isDark 
                  ? 'bg-white text-black hover:bg-gray-100 disabled:bg-[#3a3a3a] disabled:text-gray-500' 
                  : 'bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-300'
              } disabled:cursor-not-allowed`}
            >
              Insert
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, type: null, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Source"
        description="This action cannot be undone."
        itemName={deleteModalState.name}
        confirmLabel="Delete"
      />
    </div>
  );
}
