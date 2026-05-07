
import { BookOpen, FileText, ArrowLeft, ExternalLink, MoreHorizontal, Trash2, Bold, Italic, Underline, Strikethrough, List, ListOrdered, Link, ChevronDown, ChevronRight, ChevronLeft, ChevronUp, Check, Maximize2, Minimize2, AlignLeft, AlignCenter, AlignRight, Copy, Undo2, Redo2, FileOutput, Plus, Lightbulb, Tag, X, Loader2, Eye, EyeOff } from 'lucide-react';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Markdown from 'react-markdown';
import { AIChatSidePeek } from './AIChatSidePeek';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { 
  useSourcesStore,
  useArtifactsStore,
  useEncyclopediaStore,
} from '@/stores';
import {
  type Source,
  type Artifact,
  type EncyclopediaArticle,
  type RecordsSection,
  adaptSource,
  adaptArtifact,
  adaptEntry,
  getTypeIndicatorColor,
  getFaviconUrl,
} from './records/types';

/**
 * Strip HTML tags from a string and return plain text
 * Used for displaying article summaries as clean text
 */
const stripHtmlTags = (html: string): string => {
  if (!html) return '';
  // Create a temporary element to parse HTML
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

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
  const [openArtifactMenuId, setOpenArtifactMenuId] = useState<string | null>(null);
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
  const [showHeadingMenu, setShowHeadingMenu] = useState(false);
  const [showToolbarOverflow, setShowToolbarOverflow] = useState(false);
  const [currentHeading, setCurrentHeading] = useState('Paragraph');
  const [copied, setCopied] = useState(false);
  const contentEditableRef = useRef<HTMLDivElement>(null);
  const suggestionsContentRef = useRef<HTMLDivElement>(null);
  const toolbarOverflowRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const lastSavedArticleId = useRef<string | null>(null);
  
  // AI Chat side peek state
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  
  // Expanded/Focus view state - hides tabs and shows content full-width
  const [isExpandedView, setIsExpandedView] = useState(false);
  
  // Link modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  
  // Note: Theme is now handled via CSS variables (bg-background, bg-card, etc.)
  
  // Placeholder functions for breadcrumb - these would come from a navigation context
  const setBreadcrumbTrail = useCallback((_items: { label: string; route?: string; onClick?: () => void }[]) => {}, []);
  const clearBreadcrumbTrail = useCallback(() => {}, []);
  const breadcrumbResetTrigger = 0;
  const setCurrentRoute = useCallback((_route: string) => {}, []);
  
  // Sources store - adapt to component-compatible types
  const sourcesMap = useSourcesStore((state) => state.sources);
  const rawSources = useMemo(() => Array.from(sourcesMap.values()), [sourcesMap]);
  const sources = useMemo(() => rawSources.map(adaptSource), [rawSources]);
  const fetchSources = useSourcesStore((state) => state.fetchSources);
  const createSource = useSourcesStore((state) => state.createSource);
  const deleteSourceFn = useSourcesStore((state) => state.deleteSource);
  
  // Artifacts store - adapt to component-compatible types
  const artifactsMap = useArtifactsStore((state) => state.artifacts);
  const rawArtifacts = useMemo(() => Array.from(artifactsMap.values()), [artifactsMap]);
  const artifacts = useMemo(() => rawArtifacts.map(adaptArtifact), [rawArtifacts]);
  const fetchArtifacts = useArtifactsStore((state) => state.fetchArtifacts);
  const deleteArtifactFn = useArtifactsStore((state) => state.deleteArtifact);
  
  // Encyclopedia store - adapt entries to component-compatible article types
  const entriesMap = useEncyclopediaStore((state) => state.entries);
  const rawEntries = useMemo(() => Array.from(entriesMap.values()), [entriesMap]);
  const encyclopediaArticles = useMemo(() => rawEntries.map(adaptEntry), [rawEntries]);
  const fetchEntries = useEncyclopediaStore((state) => state.fetchEntries);
  const createEntry = useEncyclopediaStore((state) => state.createEntry);
  const updateEntryFn = useEncyclopediaStore((state) => state.updateEntry);
  const deleteEntryFn = useEncyclopediaStore((state) => state.deleteEntry);
  const suggestionsMap = useEncyclopediaStore((state) => state.suggestions);
  const pendingSuggestionCount = useEncyclopediaStore((state) => state.pendingSuggestionCount);
  const fetchSuggestions = useEncyclopediaStore((state) => state.fetchSuggestions);
  const resolveSuggestion = useEncyclopediaStore((state) => state.resolveSuggestion);
  const fetchPendingSuggestionCount = useEncyclopediaStore((state) => state.fetchPendingSuggestionCount);
  
  // Wrapper for adding source with old interface
  const addSource = useCallback(async (data: { name: string; url: string }) => {
    await createSource({ name: data.name, url: data.url, type: 'webpage' });
  }, [createSource]);
  
  // Initialize records data on mount
  useEffect(() => {
    fetchSources();
    fetchArtifacts();
    fetchEntries();
    fetchPendingSuggestionCount();
  }, [fetchSources, fetchArtifacts, fetchEntries, fetchPendingSuggestionCount]);
  
  // Suggestion resolve state
  const [resolvingIds, setResolvingIds] = useState<Set<string>>(new Set());
  const [recentlyAcceptedIds, setRecentlyAcceptedIds] = useState<Set<string>>(new Set());
  // Suggestion navigation state
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  const [showEditsOnly, setShowEditsOnly] = useState(false);
  
  const handleResolveSuggestion = useCallback(async (entryId: string, suggestionId: string, action: 'accept' | 'reject') => {
    setResolvingIds(prev => new Set(prev).add(suggestionId));
    try {
      if (action === 'accept') {
        // Show accepted flash before removing
        setRecentlyAcceptedIds(prev => new Set(prev).add(suggestionId));
      }
      await resolveSuggestion(entryId, suggestionId, action);
      // Brief delay so user sees the accepted state
      if (action === 'accept') {
        await new Promise(r => setTimeout(r, 1200));
      }
    } catch {
      // Error logged in store — suggestion stays in list as visual feedback
    } finally {
      setResolvingIds(prev => {
        const next = new Set(prev);
        next.delete(suggestionId);
        return next;
      });
      setRecentlyAcceptedIds(prev => {
        const next = new Set(prev);
        next.delete(suggestionId);
        return next;
      });
    }
  }, [resolveSuggestion]);

  const handleResolveAll = useCallback(async (entryId: string, suggestions: {suggestion_id: string}[], action: 'accept' | 'reject') => {
    for (const s of suggestions) {
      await handleResolveSuggestion(entryId, s.suggestion_id, action);
    }
  }, [handleResolveSuggestion]);
  
  // Keep selectedArticle in sync with the store — prevents stale snapshots
  useEffect(() => {
    if (selectedArticle) {
      const storeEntry = entriesMap.get(selectedArticle.id);
      if (storeEntry) {
        const fresh = adaptEntry(storeEntry);
        // Only update if content actually changed (avoids infinite loops)
        if (fresh.content !== selectedArticle.content || fresh.title !== selectedArticle.title || fresh.summary !== selectedArticle.summary) {
          setSelectedArticle(fresh);
        }
      }
    }
  }, [entriesMap, selectedArticle?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset lastSavedArticleId when deselecting article so re-entering re-initializes contentEditable
  useEffect(() => {
    if (!selectedArticle) {
      lastSavedArticleId.current = null;
    }
  }, [selectedArticle]);

  // Sync contentEditable when selectedArticle content changes (e.g. after suggestion accept)
  useEffect(() => {
    if (selectedArticle && contentEditableRef.current && lastSavedArticleId.current === selectedArticle.id) {
      // Only sync if user is NOT currently focused (editing) — avoid overwriting mid-edit
      const activeEl = document.activeElement;
      if (activeEl !== contentEditableRef.current) {
        const storeContent = selectedArticle.content || '<p><br></p>';
        if (contentEditableRef.current.innerHTML !== storeContent) {
          contentEditableRef.current.innerHTML = storeContent;
        }
      }
    }
  }, [selectedArticle?.content]);

  // Reset suggestion navigation when switching articles
  useEffect(() => {
    setCurrentSuggestionIndex(0);
    setShowEditsOnly(false);
  }, [selectedArticle?.id]);

  // Scroll to active suggestion when paging through
  useEffect(() => {
    requestAnimationFrame(() => {
      const active = suggestionsContentRef.current?.querySelector('.cy-sg-active');
      if (active) {
        active.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }, [currentSuggestionIndex]);

  // Fetch suggestions when an article is selected
  useEffect(() => {
    if (selectedArticle) {
      fetchSuggestions(selectedArticle.id);
    }
  }, [selectedArticle, fetchSuggestions]);
  
  // Source menu state
  const [sourceMenuId, setSourceMenuId] = useState<string | null>(null);
  const sourceMenuRef = useRef<HTMLDivElement>(null);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    type: 'source' | 'article' | 'artifact' | null;
    id: string | null;
    name: string;
  }>({ isOpen: false, type: null, id: null, name: '' });
  
  // Context menu state for right-click
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    type: 'article' | 'artifact' | 'source' | null;
    id: string;
    name: string;
  }>({ visible: false, x: 0, y: 0, type: null, id: '', name: '' });
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Clear breadcrumbs on unmount
  useEffect(() => {
    return () => {
      clearBreadcrumbTrail();
    };
  }, [clearBreadcrumbTrail]);

  // Listen for breadcrumb reset from header navigation
  useEffect(() => {
    if (breadcrumbResetTrigger > 0) {
      setSelectedSource(null);
      setSelectedArticle(null);
      setSelectedArtifact(null);
    }
  }, [breadcrumbResetTrigger]);

  // Update breadcrumb when selection or section changes
  useEffect(() => {
    // Get section label
    const sectionLabels: Record<RecordsSection, string> = {
      'artifacts': 'Artifacts',
      'encyclopedia': 'Encyclopedia',
      'sources': 'Sources'
    };
    const sectionLabel = sectionLabels[activeSection];
    
    if (selectedSource) {
      setBreadcrumbTrail([
        { label: sectionLabel, onClick: () => setSelectedSource(null) },
        { label: selectedSource.title || 'Source' }
      ]);
    } else if (selectedArticle) {
      setBreadcrumbTrail([
        { label: sectionLabel, onClick: () => setSelectedArticle(null) },
        { label: selectedArticle.title || 'Article' }
      ]);
    } else if (selectedArtifact) {
      setBreadcrumbTrail([
        { label: sectionLabel, onClick: () => setSelectedArtifact(null) },
        { label: selectedArtifact.title || 'Artifact' }
      ]);
    } else {
      // Just show the section name when no item is selected
      setBreadcrumbTrail([{ label: sectionLabel }]);
    }
  }, [selectedSource, selectedArticle, selectedArtifact, activeSection, setBreadcrumbTrail]);

  // Reset search and filters when switching sections
  useEffect(() => {
    setSearchQuery('');
    setSelectedTypes([]);
    setShowTypesDropdown(false);
  }, [activeSection]);

  // Keyboard shortcut for exiting expanded view (Escape key) and Delete
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to exit expanded view or close context menu
      if (e.key === 'Escape') {
        if (contextMenu.visible) {
          setContextMenu(prev => ({ ...prev, visible: false }));
        } else if (isExpandedView) {
          setIsExpandedView(false);
        }
      }
      
      // Delete or Backspace to delete selected items (disabled - too easy to accidentally trigger)
      // Users should use the context menu or delete button instead
      /*
      if ((e.key === 'Delete' || e.key === 'Backspace')) {
        const target = e.target as HTMLElement;
        const isInInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
        // Also check if we're viewing article/artifact/source detail (any of them selected means we're in detail view)
        const isInDetailView = selectedArticle || selectedArtifact || selectedSource;
        if (isInInput || isInDetailView) return;
        
        if (selectedArticle) {
          e.preventDefault();
          setDeleteModalState({ isOpen: true, type: 'article', id: selectedArticle.id, name: selectedArticle.title });
        } else if (selectedArtifact) {
          e.preventDefault();
          // Artifacts are read-only outputs, show message or skip
        } else if (selectedSource) {
          e.preventDefault();
          setDeleteModalState({ isOpen: true, type: 'source', id: selectedSource.id, name: selectedSource.title });
        }
      }
      */
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpandedView, contextMenu.visible, selectedArticle, selectedArtifact, selectedSource]);

  // Reset expanded view when deselecting items
  useEffect(() => {
    if (!selectedArticle && !selectedArtifact && !selectedSource) {
      setIsExpandedView(false);
    }
  }, [selectedArticle, selectedArtifact, selectedSource]);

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
      // Close context menu on click outside
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu(prev => ({ ...prev, visible: false }));
      }
      // Close artifact menu on click outside
      setOpenArtifactMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Context menu handler for right-click
  const handleContextMenu = useCallback((
    e: React.MouseEvent,
    type: 'article' | 'artifact' | 'source',
    id: string,
    name: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type,
      id,
      name
    });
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
    
    try {
      if (deleteModalState.type === 'source') {
        await deleteSourceFn(deleteModalState.id);
        if (selectedSource?.id === deleteModalState.id) {
          setSelectedSource(null);
        }
      } else if (deleteModalState.type === 'article') {
        await deleteEntryFn(deleteModalState.id);
        if (selectedArticle?.id === deleteModalState.id) {
          setSelectedArticle(null);
        }
      } else if (deleteModalState.type === 'artifact') {
        await deleteArtifactFn(deleteModalState.id);
        if (selectedArtifact?.id === deleteModalState.id) {
          setSelectedArtifact(null);
        }
      }
    } catch (error) {
      console.warn('Failed to delete item:', (error as Error).message);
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
        await updateEntryFn(selectedArticle.id, { 
          content
        });
        console.log('📝 Entry saved:', selectedArticle.id);
      } catch (error) {
        console.error('Failed to save entry:', error);
      } finally {
        setIsSaving(false);
      }
    }, 1000);
  }, [selectedArticle, updateEntryFn]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Save selection before toolbar button steals focus
  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  }, []);

  // Format text commands - uses execCommand for all formatting
  const formatText = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentEditableRef.current?.focus();
    
    // Trigger save after format
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
  }, [saveArticleContent]);

  // Format heading - simplified approach
  const formatHeading = useCallback((level: 'h1' | 'h2' | 'h3' | 'p') => {
    if (level === 'p') {
      document.execCommand('formatBlock', false, 'p');
    } else {
      document.execCommand('formatBlock', false, level);
    }
    contentEditableRef.current?.focus();
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
  }, [saveArticleContent]);

  // Detect current block format at cursor position and update toolbar
  const detectCurrentFormat = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    let node: Node | null = selection.anchorNode;
    
    // Walk up to find the block-level parent
    while (node && node !== contentEditableRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = (node as Element).tagName.toLowerCase();
        if (tagName === 'h1') {
          setCurrentHeading('Heading 1');
          return;
        } else if (tagName === 'h2') {
          setCurrentHeading('Heading 2');
          return;
        } else if (tagName === 'h3') {
          setCurrentHeading('Heading 3');
          return;
        } else if (tagName === 'p') {
          setCurrentHeading('Paragraph');
          return;
        }
      }
      node = node.parentNode;
    }
    
    // Default to paragraph if no block element found
    setCurrentHeading('Paragraph');
  }, []);

  // Handle Enter key to always create paragraph on new line
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      let node: Node | null = selection.anchorNode;
      let isInHeading = false;
      
      // Check if cursor is in a heading
      while (node && node !== contentEditableRef.current) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const tagName = (node as Element).tagName.toLowerCase();
          if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
            isInHeading = true;
            break;
          }
        }
        node = node.parentNode;
      }
      
      // If in a heading, prevent default and insert a paragraph
      if (isInHeading) {
        e.preventDefault();
        
        // Insert a new paragraph after the current block
        const range = selection.getRangeAt(0);
        range.deleteContents();
        
        // Create a new paragraph
        const p = document.createElement('p');
        p.innerHTML = '<br>';
        
        // Find the heading element and insert paragraph after it
        let headingElement: Element | null = null;
        node = selection.anchorNode;
        while (node && node !== contentEditableRef.current) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const tagName = (node as Element).tagName.toLowerCase();
            if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
              headingElement = node as Element;
              break;
            }
          }
          node = node.parentNode;
        }
        
        if (headingElement && headingElement.parentNode) {
          headingElement.parentNode.insertBefore(p, headingElement.nextSibling);
          
          // Move cursor to the new paragraph
          const newRange = document.createRange();
          newRange.setStart(p, 0);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
        }
        
        // Update toolbar to show Paragraph
        setCurrentHeading('Paragraph');
        
        // Trigger save
        if (contentEditableRef.current) {
          saveArticleContent(contentEditableRef.current.innerHTML);
        }
      }
    }
  }, [saveArticleContent]);

  // Delete encyclopedia entry
  const deleteArticle = async (articleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteEntryFn(articleId);
    } catch (error) {
      console.warn('Failed to delete article:', (error as Error).message);
    }
    setOpenMenuId(null);
  };

  // Create new entry
  const createNewArticle = () => {
    setIsCreateArticleModalOpen(true);
  };

  // Handle entry creation
  const handleCreateArticle = async () => {
    if (!newArticleTitle.trim()) return;

    try {
      await createEntry({
        title: newArticleTitle,
        content: '<p><br></p>', // Start with paragraph style
        summary: '',
        category: 'concept', // Default to concept category
        tags: [],
      });
      
      setIsCreateArticleModalOpen(false);
      setNewArticleTitle('');
    } catch (error) {
      console.error('Failed to create entry:', error);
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
      await addSource({
        name: newSourceName,
        url: newSourceUrl
      });
      
      setIsAddSourceModalOpen(false);
      setNewSourceName('');
      setNewSourceUrl('');
    } catch (error) {
      console.error('Failed to add source:', error);
    }
  };

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className={`w-full max-w-7xl mx-auto px-4 md:px-6 pb-6 ${isExpandedView ? 'py-4' : 'py-12'}`}>
        
        {/* Section Tabs - Hidden in expanded view */}
        {!isExpandedView && (
        <div className="mb-4">
          {/* Section Tabs */}
          <div className="flex border-b gap-2 border-border">
            {[
              { key: 'artifacts', label: 'Artifacts' },
              { key: 'encyclopedia', label: 'Encyclopedia' },
              { key: 'sources', label: 'Sources' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key as RecordsSection)}
                className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 transition-colors ${
                  activeSection === tab.key
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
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
            <div>
              <div className="max-w-7xl">
                {/* Header with Add Source Button */}
                <div className="flex items-center justify-end mb-4">
                  <button
                    onClick={openAddSourceModal}
                    className="px-3 py-1 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
                  >
                    + Add Source
                  </button>
                </div>

                {/* Sources Cards Grid */}
                <div className="grid md:grid-cols-3 gap-1">
                  {sources.length === 0 ? (
                    <div className="col-span-3 text-center py-20 border bg-card border-border">
                      <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                        <Link className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="heading-quaternary mb-2 text-foreground">
                        No Sources Yet
                      </h3>
                      <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                        Add references and materials to your knowledge base. External documents and links will appear here.
                      </p>
                      <button
                        onClick={openAddSourceModal}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
                      >
                        <Plus className="w-3 h-3" />
                        Add Source
                      </button>
                    </div>
                  ) : sources.map((source) => (
                  <div
                    key={source.id}
                    onClick={() => setSelectedSource(source)}
                    onContextMenu={(e: React.MouseEvent) => handleContextMenu(e, 'source', source.id, source.title)}
                    className="relative p-4 border h-48 flex flex-col transition-shadow hover:shadow-lg group text-left cursor-pointer bg-card border-border hover:border-foreground/20"
                  >
                    {/* 3-dot Menu - Absolute position top right */}
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      {/* 3-dot Menu */}
                      <div className="relative" ref={sourceMenuId === source.id ? sourceMenuRef : null}>
                        <button
                          onClick={(e: React.MouseEvent) => handleSourceMenuClick(e, source.id)}
                          className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent ${sourceMenuId === source.id ? 'opacity-100' : ''}`}
                        >
                          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                        </button>
                        {/* Dropdown Menu */}
                        {sourceMenuId === source.id && (
                          <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-card border-border">
                            <button
                              onClick={(e: React.MouseEvent) => handleDeleteSource(e, source.id, source.title)}
                              className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Source Logo - Top Left */}
                    <div className="mb-3 flex items-center gap-2">
                      {source.url && (
                        <img 
                          src={source.logo || getFaviconUrl(source.url)}
                          alt={`${source.organization} logo`}
                          className="w-6 h-6 rounded object-contain"
                          onError={(e: React.SyntheticEvent) => {
                            // Hide image on error
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}
                      <span className={`text-xs px-2 py-0.5 ${source.typeColor} font-normal tracking-[-0.07em]`}>
                        {source.type}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col">
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-left line-clamp-2 text-foreground">
                        {source.title}
                      </h3>
                      <p className="text-xs font-normal tracking-[-0.07em] text-left mb-1 text-muted-foreground">
                        {source.organization}
                      </p>
                      <a 
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        className="text-xs text-teal-600 hover:text-teal-800 font-normal tracking-[-0.07em] text-left truncate underline"
                      >
                        {source.displayUrl}
                      </a>
                    </div>

                    {/* Date at bottom */}
                    <div className="mt-auto pt-3 border-t border-border">
                      <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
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
            </div>
          )}

          {/* Source Detail View */}
          {activeSection === 'sources' && selectedSource && (
            <div>
              <div className="max-w-7xl">
                {/* Back Button */}
                <button
                  onClick={() => setSelectedSource(null)}
                  className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] mb-4 transition-colors text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sources
                </button>

                {/* Source Header */}
                <div className="p-6 mb-4 border bg-card border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Source Logo */}
                      {selectedSource.url && (
                        <img 
                          src={selectedSource.logo || getFaviconUrl(selectedSource.url)}
                          alt={`${selectedSource.organization} logo`}
                          className="w-12 h-12 rounded object-contain flex-shrink-0"
                          onError={(e: React.SyntheticEvent) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}
                      <div className="flex-1">
                        <h1 className="text-2xl font-normal tracking-[-0.07em] mb-2 text-foreground">{selectedSource.title}</h1>
                        <p className="text-sm font-normal tracking-[-0.07em] mb-2 text-muted-foreground">{selectedSource.organization}</p>
                        <a
                          href={selectedSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-teal-600 hover:text-teal-800 font-normal tracking-[-0.07em] underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {selectedSource.url}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 font-normal tracking-[-0.07em] whitespace-nowrap`}>
                        {selectedSource.type}
                      </span>
                      <Tooltip content={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'} position="bottom">
                        <button
                          onClick={() => setIsExpandedView(!isExpandedView)}
                          className="p-1.5 rounded transition-colors hover:bg-accent text-muted-foreground hover:text-foreground"
                        >
                          {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                  <div className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                    Added {selectedSource.dateAdded} • {selectedSource.usage.citations} citations
                  </div>
                </div>

                {/* AI Usage Details */}
                <div className="p-6 border bg-card border-border">
                  <h2 className="text-lg font-normal tracking-[-0.07em] mb-4 text-foreground">How AI Used This Source</h2>
                  
                  <div className="space-y-4">
                    {/* AI Employee */}
                    <div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-foreground">AI Employee</h3>
                      <p className="text-sm font-mono text-muted-foreground">{selectedSource.usage.aiEmployee}</p>
                    </div>

                    {/* Task */}
                    <div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-foreground">Task</h3>
                      <p className="text-sm text-muted-foreground">{selectedSource.usage.task}</p>
                    </div>

                    {/* Extracted Data */}
                    <div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-foreground">Extracted Data & Insights</h3>
                      <div className="p-4 border bg-muted border-border">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {selectedSource.usage.extractedData}
                        </p>
                      </div>
                    </div>

                    {/* Citations Count */}
                    <div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-foreground">Citations</h3>
                      <p className="text-sm text-muted-foreground">
                        This source has been referenced {selectedSource.usage.citations} times across different tasks
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Encyclopedia Section */}
          {activeSection === 'encyclopedia' && !selectedArticle && (
            <div>
              {/* Categories Filter and Create Button */}
              <div className="flex items-center justify-end gap-2 mb-6">
                <div className="relative">
                  <button
                    onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-muted text-muted-foreground hover:bg-accent"
                  >
                    Categories
                    <ChevronDown className={`w-3 h-3 transition-transform ${showTypesDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  {showTypesDropdown && (
                    <div className="absolute right-0 mt-1 w-36 py-1 border shadow-lg rounded-lg z-10 overflow-hidden bg-card border-border">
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
                          className="w-[calc(100%-12px)] mx-1.5 flex items-center justify-between px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-all rounded-lg text-muted-foreground hover:bg-accent"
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
                  className="flex items-center gap-1.5 px-3 py-2 text-xs transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14m-7-7h14"/>
                  </svg>
                  Create Article
                </button>
              </div>

              {/* Wiki Introduction Card */}
              <div className="relative p-4 border min-h-[200px] flex flex-col mb-1 bg-card border-border">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs px-2 py-1 font-normal tracking-[-0.07em] text-foreground bg-muted">
                    KNOWLEDGE BASE
                  </span>
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                </div>
                
                <div className="mb-3 flex-1">
                  <h2 className="heading-quaternary mb-1 text-foreground">
                    Cyrenza Knowledge Encyclopedia
                  </h2>
                  <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed break-words text-muted-foreground">
                    Living encyclopedia that grows automatically with your AI Workforce. Curated knowledge reference with wiki-style articles, domain-specific knowledge, and how-to guides.
                  </p>
                </div>
                
                <div className="mt-auto pt-2">
                  <div className="flex flex-wrap gap-1 mb-2">
                    <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                      platform
                    </span>
                    <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                      intelligence
                    </span>
                    <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                      AI Workforce
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-normal tracking-[-0.07em]">AI Workforce</span>
                    <span className="font-normal tracking-[-0.07em]">Updated Daily</span>
                  </div>
                </div>
              </div>

              {/* Encyclopedia Articles Grid */}
              {filteredEncyclopediaArticles.length === 0 ? (
                <div className="text-center py-20 border bg-card border-border">
                  <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="heading-quaternary mb-2 text-foreground">
                    {searchQuery || selectedTypes.length > 0 ? 'No Matching Articles' : 'No Articles Yet'}
                  </h3>
                  <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                    {searchQuery || selectedTypes.length > 0 
                      ? 'Try adjusting your search or filters to find articles.'
                      : 'Encyclopedia articles will appear here as your AI Workforce generates curated knowledge and reference materials.'}
                  </p>
                  {!(searchQuery || selectedTypes.length > 0) && (
                    <button
                      onClick={createNewArticle}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
                    >
                      <Plus className="w-3 h-3" />
                      Create Article
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-1">
                  {filteredEncyclopediaArticles.map((article) => (
                  <div
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    onContextMenu={(e: React.MouseEvent) => handleContextMenu(e, 'article', article.id, article.title)}
                    className="relative p-4 border min-h-[200px] flex flex-col hover:shadow-lg transition-all duration-300 cursor-pointer bg-card border-border hover:border-foreground/20"
                  >
                    {/* Header: icon left, menu right */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        {(suggestionsMap.get(article.id)?.length ?? 0) > 0 && (
                          <span className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                            <Lightbulb className="w-2.5 h-2.5" />
                            {suggestionsMap.get(article.id)?.length}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === article.id ? null : article.id);
                        }}
                        className="p-1 rounded transition-colors hover:bg-accent"
                      >
                        <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                      </button>
                      
                      {/* Delete Dropdown */}
                      {openMenuId === article.id && (
                        <div className="absolute right-4 top-12 shadow-lg rounded-lg z-10 min-w-[120px] border py-1 overflow-hidden bg-card border-border">
                          <button
                            onClick={(e: React.MouseEvent) => deleteArticle(article.id, e)}
                            className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] text-red-500 flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {/* Spacer pushes content down */}
                    <div className="flex-1" />
                    
                    {/* Title and Summary - just above the bottom line */}
                    <div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-left text-foreground">{article.title}</h3>
                      <p className="text-xs line-clamp-3 text-muted-foreground">{stripHtmlTags(article.summary)}</p>
                      {article.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {article.tags.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="text-xs px-2 py-0.5 border bg-muted border-border text-foreground">
                              {tag}
                            </span>
                          ))}
                          {article.tags.length > 2 && (
                            <span className="text-xs px-2 py-0.5 text-muted-foreground">
                              +{article.tags.length - 2} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Footer with metadata */}
                    <div className="flex items-center justify-between text-xs pt-3 mt-3 border-t text-muted-foreground border-border">
                      <div className="flex items-center gap-2">
                        <span>{article.updatedBy}</span>
                        {article.status === 'draft' && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Draft</span>
                        )}
                      </div>
                      <span>{new Date(article.lastUpdated).toLocaleDateString()}</span>
                    </div>
                  </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Encyclopedia Article Detail View - Wiki Style from Resources */}
          {activeSection === 'encyclopedia' && selectedArticle && (
            <div className={`h-full flex flex-col transition-[margin] ${showAIChatSidePeek ? 'mr-[500px]' : ''}`}>

              {/* Sticky Header — single row: Back | Toolbar + Suggestions | Date + Expand */}
              {(() => {
                const rawSg = suggestionsMap.get(selectedArticle.id) || [];
                const headerSuggestions = rawSg.filter(s =>
                  !s.title?.toLowerCase().includes('submit for review') &&
                  !s.description?.toLowerCase().includes('submit for review')
                );
                const sgCount = headerSuggestions.length;
                const sgSafe = Math.min(currentSuggestionIndex, sgCount - 1);
                const sgActive = headerSuggestions[sgSafe];

                return (
              <div className="sticky top-0 z-10 px-4 sm:px-6 lg:px-8 py-3 border-b bg-background border-border">
                <div className="flex items-center justify-between w-full gap-2">
                  {/* Left: Back button */}
                  <div className="flex items-center shrink-0">
                    <button
                      onClick={() => {
                        lastSavedArticleId.current = null;
                        setSelectedArticle(null);
                      }}
                      className="inline-flex items-center text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                    >
                      ← Back
                    </button>
                  </div>

                  {/* Center: Formatting Toolbar + Suggestion Controls */}
                  <div className="flex items-center justify-center flex-1 min-w-0">
                  <div 
                    className="flex items-center gap-1 px-2 sm:px-4 py-1.5 rounded bg-background"
                    onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
                  >
                    {/* Heading Dropdown - Always visible */}
                    <div className="relative" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                      <button
                        onClick={() => setShowHeadingMenu(!showHeadingMenu)}
                        className="flex items-center gap-1 px-2 py-1 text-sm font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <span className="font-normal hidden sm:inline">{currentHeading}</span>
                        <span className="font-normal sm:hidden">T</span>
                        <ChevronDown className={`w-3 h-3 transition-transform ${showHeadingMenu ? 'rotate-180' : ''}`} />
                      </button>
                      {showHeadingMenu && (
                        <div className="absolute top-full left-0 mt-1 w-32 py-1 border rounded-lg shadow-lg z-50 bg-card border-border">
                          {[
                            { value: 'p' as const, label: 'Paragraph' },
                            { value: 'h1' as const, label: 'Heading 1' },
                            { value: 'h2' as const, label: 'Heading 2' },
                            { value: 'h3' as const, label: 'Heading 3' }
                          ].map((heading) => (
                            <button
                              key={heading.value}
                              onClick={() => { 
                                formatHeading(heading.value); 
                                setCurrentHeading(heading.label);
                                setShowHeadingMenu(false); 
                              }}
                              className={`w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] transition-colors hover:bg-accent ${
                                currentHeading === heading.label ? 'text-foreground font-normal' : 'text-muted-foreground'
                              }`}
                            >
                              {heading.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="w-px h-5 mx-1 sm:mx-1.5 bg-border" />

                    {/* Text formatting - Always visible (core actions) */}
                    <Tooltip content="Bold (⌘B)" position="top">
                      <button
                        onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('bold'); }}
                        className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Bold className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Italic (⌘I)" position="top">
                      <button
                        onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('italic'); }}
                        className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Italic className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Underline (⌘U)" position="top">
                      <button
                        onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('underline'); }}
                        className="hidden sm:block p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Underline className="w-4 h-4" />
                      </button>
                    </Tooltip>

                    {/* Alignment - Hidden on mobile */}
                    <div className="hidden md:flex items-center">
                      <div className="w-px h-5 mx-1.5 bg-border" />
                      <Tooltip content="Align Left" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyLeft'); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <AlignLeft className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Align Center" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyCenter'); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <AlignCenter className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Align Right" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyRight'); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <AlignRight className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>

                    {/* Lists - Hidden on mobile */}
                    <div className="hidden lg:flex items-center">
                      <div className="w-px h-5 mx-1.5 bg-border" />
                      <Tooltip content="Bullet List" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('insertUnorderedList'); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <List className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Numbered List" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('insertOrderedList'); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <ListOrdered className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Insert Link" position="top">
                        <button
                          onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); setIsLinkModalOpen(true); }}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <Link className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>

                    <div className="w-px h-5 mx-1 sm:mx-1.5 bg-border" />

                    {/* Undo/Redo - Always visible */}
                    <Tooltip content="Undo (⌘Z)" position="top">
                      <button
                        onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('undo'); }}
                        className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Redo (⌘⇧Z)" position="top">
                      <button
                        onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('redo'); }}
                        className="hidden sm:block p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Redo2 className="w-4 h-4" />
                      </button>
                    </Tooltip>

                    {/* Overflow Menu - Visible on smaller screens */}
                    <div className="relative lg:hidden" ref={toolbarOverflowRef}>
                      <Tooltip content="More options" position="top">
                        <button
                          onClick={() => setShowToolbarOverflow(!showToolbarOverflow)}
                          className="p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      {showToolbarOverflow && (
                        <div className="absolute right-0 top-full mt-1 w-40 py-1 border rounded-lg shadow-lg z-50 bg-card border-border">
                          {/* Mobile-only items */}
                          <button
                            onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('underline'); setShowToolbarOverflow(false); }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 sm:hidden hover:bg-accent text-muted-foreground"
                          >
                            <Underline className="w-4 h-4" /> Underline
                          </button>
                          <button
                            onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('strikeThrough'); setShowToolbarOverflow(false); }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                          >
                            <Strikethrough className="w-4 h-4" /> Strikethrough
                          </button>
                          <div className="my-1 border-t border-border" />
                          {/* Alignment - for tablet */}
                          <div className="md:hidden">
                            <button
                              onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyLeft'); setShowToolbarOverflow(false); }}
                              className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                            >
                              <AlignLeft className="w-4 h-4" /> Align Left
                            </button>
                            <button
                              onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyCenter'); setShowToolbarOverflow(false); }}
                              className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                            >
                              <AlignCenter className="w-4 h-4" /> Align Center
                            </button>
                            <button
                              onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('justifyRight'); setShowToolbarOverflow(false); }}
                              className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                            >
                              <AlignRight className="w-4 h-4" /> Align Right
                            </button>
                            <div className="my-1 border-t border-border" />
                          </div>
                          {/* Lists */}
                          <button
                            onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('insertUnorderedList'); setShowToolbarOverflow(false); }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                          >
                            <List className="w-4 h-4" /> Bullet List
                          </button>
                          <button
                            onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); formatText('insertOrderedList'); setShowToolbarOverflow(false); }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                          >
                            <ListOrdered className="w-4 h-4" /> Numbered List
                          </button>
                          <button
                            onMouseDown={(e: React.MouseEvent) => { e.preventDefault(); saveSelection(); setIsLinkModalOpen(true); setShowToolbarOverflow(false); }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                          >
                            <Link className="w-4 h-4" /> Insert Link
                          </button>
                          <div className="my-1 border-t border-border" />
                          <button
                            onClick={() => {
                              if (contentEditableRef.current) {
                                navigator.clipboard.writeText(contentEditableRef.current.innerText);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000);
                              }
                              setShowToolbarOverflow(false);
                            }}
                            className="w-full px-3 py-1.5 text-left text-sm font-normal tracking-[-0.07em] flex items-center gap-2 hover:bg-accent text-muted-foreground"
                          >
                            <Copy className="w-4 h-4" /> {copied ? 'Copied!' : 'Copy All'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Copy - Hidden on mobile, visible on desktop */}
                    <Tooltip content={copied ? "Copied!" : "Copy content"} position="top">
                      <button
                        onClick={() => {
                          if (contentEditableRef.current) {
                            navigator.clipboard.writeText(contentEditableRef.current.innerText);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }
                        }}
                        className="hidden lg:block p-1.5 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </Tooltip>

                    {/* ── Suggestion controls (when suggestions exist) ── */}
                    {sgCount > 0 && (
                      <>
                        <div className="w-px h-5 mx-1 sm:mx-1.5 bg-border" />
                        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground px-1">
                          {sgSafe + 1}/{sgCount}
                        </span>
                        <button
                          onClick={() => setCurrentSuggestionIndex(i => Math.max(0, i - 1))}
                          disabled={sgSafe === 0}
                          className="p-1 rounded transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setCurrentSuggestionIndex(i => Math.min(sgCount - 1, i + 1))}
                          disabled={sgSafe === sgCount - 1}
                          className="p-1 rounded transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>

                        <div className="w-px h-5 mx-1 bg-border" />

                        <button
                          onClick={() => { if (sgActive) handleResolveSuggestion(selectedArticle.id, sgActive.suggestion_id, 'accept'); }}
                          disabled={!sgActive || resolvingIds.has(sgActive?.suggestion_id)}
                          className="p-1 rounded transition-colors text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-30"
                          title="Accept"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { if (sgActive) handleResolveSuggestion(selectedArticle.id, sgActive.suggestion_id, 'reject'); }}
                          disabled={!sgActive || resolvingIds.has(sgActive?.suggestion_id)}
                          className="p-1 rounded transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30"
                          title="Reject"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="hidden sm:block w-px h-5 mx-1 bg-border" />

                        <button
                          onClick={() => handleResolveAll(selectedArticle.id, headerSuggestions, 'accept')}
                          className="hidden sm:block px-2 py-1 rounded text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400"
                        >
                          Accept All
                        </button>
                        <button
                          onClick={() => handleResolveAll(selectedArticle.id, headerSuggestions, 'reject')}
                          className="hidden sm:block px-2 py-1 rounded text-xs font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
                        >
                          Reject All
                        </button>

                        <div className="w-px h-5 mx-1 bg-border" />

                        <button
                          onClick={() => setShowEditsOnly(v => !v)}
                          className={`p-1 rounded transition-colors ${
                            showEditsOnly
                              ? 'text-foreground'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                          title="Show Edits"
                        >
                          {showEditsOnly ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </>
                    )}
                  </div>
                  </div>

                  {/* Right: Date and Expand button */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
                    <span className="hidden sm:inline font-normal tracking-[-0.07em]">Last updated {new Date(selectedArticle.lastUpdated).toLocaleDateString()}</span>
                    <Tooltip content={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'} position="bottom">
                      <button
                        onClick={() => setIsExpandedView(!isExpandedView)}
                        className="p-1.5 rounded transition-colors hover:bg-accent text-muted-foreground hover:text-foreground"
                      >
                        {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </div>
                );
              })()}

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-8">
                <div className="max-w-4xl mx-auto">
                  {/* Summary — only show if genuinely different from content */}
                  {(() => {
                    const summaryText = stripHtmlTags(selectedArticle.summary).trim();
                    const contentText = stripHtmlTags(selectedArticle.content || '').trim();
                    // Strip trailing ellipsis / dots for comparison
                    const normSummary = summaryText.replace(/\.{2,}$/, '').replace(/…$/, '').trim();
                    // Hide if: empty, identical, or content starts with the summary (i.e. summary is just a truncation)
                    if (!normSummary || summaryText === contentText || contentText.startsWith(normSummary)) return null;
                    return (
                      <div className="mb-8">
                        <p className="leading-relaxed font-normal tracking-[-0.07em] text-lg text-muted-foreground">
                          {summaryText}
                        </p>
                      </div>
                    );
                  })()}

                  {/* Content — editable when no suggestions, read-only with inline suggestions when present */}
                  <div className="max-w-none">
                    <article>
                      {(() => {
                        const rawSuggestions = suggestionsMap.get(selectedArticle.id) || [];
                        // Filter out "Submit for review and approval" — no longer shown
                        const entrySuggestions = rawSuggestions.filter(s =>
                          !s.title?.toLowerCase().includes('submit for review') &&
                          !s.description?.toLowerCase().includes('submit for review')
                        );

                        // Shared typography — single source of truth for both suggestion view and editable view
                        const sharedTypography = `antialiased leading-[1.8] tracking-[-0.07em] font-normal text-lg
                          [&_h1]:text-4xl [&_h1]:font-normal [&_h1]:tracking-[-0.07em] [&_h1]:mb-5 [&_h1]:mt-10 [&_h1]:pb-3 [&_h1]:border-b
                          [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:tracking-[-0.07em] [&_h2]:mb-4 [&_h2]:mt-8
                          [&_h3]:text-2xl [&_h3]:font-normal [&_h3]:tracking-[-0.07em] [&_h3]:mb-3 [&_h3]:mt-7
                          [&_h4]:text-xl [&_h4]:font-normal [&_h4]:tracking-[-0.07em] [&_h4]:mb-3 [&_h4]:mt-6
                          [&_h5]:text-lg [&_h5]:font-normal [&_h5]:tracking-[-0.07em] [&_h5]:mb-2 [&_h5]:mt-5
                          [&_h6]:text-base [&_h6]:font-normal [&_h6]:tracking-[-0.07em] [&_h6]:mb-2 [&_h6]:mt-4 [&_h6]:uppercase
                          [&_p]:mb-5 [&_p]:leading-[1.8] [&_p]:tracking-[-0.07em]
                          [&_ul]:mb-5 [&_ul]:ml-6 [&_ul]:list-disc [&_ul]:leading-[1.8] [&_ul]:tracking-[-0.07em] [&_ul]:space-y-2
                          [&_ol]:mb-5 [&_ol]:ml-6 [&_ol]:list-decimal [&_ol]:leading-[1.8] [&_ol]:tracking-[-0.07em] [&_ol]:space-y-2
                          [&_li]:leading-[1.8] [&_li]:tracking-[-0.07em] [&_li]:pl-1
                          [&_em]:![font-style:italic] [&_i]:![font-style:italic]
                          [&_blockquote]:border-l-4 [&_blockquote]:pl-5 [&_blockquote]:py-3 [&_blockquote]:my-6 [&_blockquote]:tracking-[-0.07em] [&_blockquote]:![font-style:italic]
                          [&_a]:underline [&_a]:underline-offset-4
                          [&_table]:w-full [&_table]:my-6 [&_table]:text-sm [&_table]:border-collapse [&_table]:rounded-md [&_table]:overflow-hidden
                          [&_thead]:bg-muted/50
                          [&_th]:text-left [&_th]:font-normal [&_th]:text-xs [&_th]:uppercase [&_th]:px-4 [&_th]:py-3 [&_th]:tracking-[-0.07em] [&_th]:border [&_th]:border-border
                          [&_td]:px-4 [&_td]:py-3 [&_td]:tracking-[-0.07em] [&_td]:border [&_td]:border-border [&_td]:text-sm
                          [&_tr]:transition-colors hover:[&_tr]:bg-accent/50
                          [&_code]:font-mono [&_code]:text-sm [&_code]:px-2 [&_code]:py-1 [&_code]:rounded [&_code]:border
                          [&_pre]:font-mono [&_pre]:text-sm [&_pre]:p-5 [&_pre]:rounded-lg [&_pre]:my-6 [&_pre]:overflow-x-auto [&_pre]:border
                          [&_hr]:my-8 [&_hr]:border-t
                          text-foreground [&_h1]:text-foreground [&_h1]:border-border
                          [&_h2]:text-foreground [&_h3]:text-foreground [&_h4]:text-foreground [&_h5]:text-foreground
                          [&_h6]:text-muted-foreground [&_p]:text-foreground [&_li]:text-foreground
                          [&_strong]:text-foreground [&_b]:text-foreground [&_em]:text-foreground [&_i]:text-foreground
                          [&_blockquote]:border-border [&_blockquote]:bg-muted [&_blockquote]:text-muted-foreground
                          [&_a]:text-violet-600 dark:[&_a]:text-violet-400
                          [&_table]:bg-background [&_th]:text-muted-foreground [&_th]:bg-muted/40 [&_td]:text-foreground [&_td]:bg-background
                          [&_code]:bg-muted [&_code]:text-emerald-600 dark:[&_code]:text-emerald-400 [&_code]:border-border
                          [&_pre]:bg-gray-900 [&_pre]:text-gray-100 [&_pre]:border-border
                          [&_hr]:border-border`;

                        /* ── Inline suggestions ── */
                        if (entrySuggestions.length > 0) {
                          const content = selectedArticle.content || '';
                          const allSuggestions = entrySuggestions;
                          const totalCount = allSuggestions.length;
                          // Clamp current index
                          const safeIndex = Math.min(currentSuggestionIndex, totalCount - 1);
                          const activeSuggestion = allSuggestions[safeIndex];

                          // Classify suggestions
                          const textSuggestions = entrySuggestions.filter(s =>
                            ['expand_content', 'improve_summary', 'quality_fix', 'rewrite_section'].includes(s.suggestion_type)
                          );
                          const metaSuggestions = entrySuggestions.filter(s =>
                            ['add_tags', 'add_domains', 'category_change', 'add_related'].includes(s.suggestion_type)
                          );

                          // ── Build augmented content via DOMParser ──
                          const augmentContent = (): string => {
                            if (textSuggestions.length === 0) return content;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(`<div id="cy-root">${content}</div>`, 'text/html');
                            const root = doc.getElementById('cy-root');
                            if (!root) return content;

                            for (const s of textSuggestions) {
                              const p = s.payload || {};
                              const originalText = (p.original_text as string) || (p.original as string) || '';
                              const isActive = s.suggestion_id === activeSuggestion?.suggestion_id;

                              const suggestedText = (() => {
                                switch (s.suggestion_type) {
                                  case 'expand_content': return (p.draft_expansion as string) || '';
                                  case 'improve_summary': return (p.suggested_summary as string) || '';
                                  case 'quality_fix': return (p.recommendation as string) || '';
                                  case 'rewrite_section': return (p.rewritten as string) || '';
                                  default: return '';
                                }
                              })();
                              if (!suggestedText) continue;

                              let placed = false;

                              // Strategy 1: Match original_text in text nodes
                              if (originalText && !placed) {
                                const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
                                let node: Node | null;
                                while ((node = walker.nextNode())) {
                                  const textNode = node as Text;
                                  const tc = textNode.textContent || '';
                                  const idx = tc.indexOf(originalText);
                                  if (idx >= 0 && textNode.parentNode) {
                                    const parent = textNode.parentNode;
                                    const before = tc.substring(0, idx);
                                    const after = tc.substring(idx + originalText.length);

                                    const wrapper = doc.createElement('span');
                                    wrapper.setAttribute('data-sid', s.suggestion_id);
                                    wrapper.className = `cy-sg${isActive ? ' cy-sg-active' : ''}`;

                                    const del = doc.createElement('span');
                                    del.className = 'cy-sg-del';
                                    del.textContent = originalText;
                                    wrapper.appendChild(del);

                                    const ins = doc.createElement('span');
                                    ins.className = 'cy-sg-ins';
                                    ins.textContent = suggestedText;
                                    wrapper.appendChild(ins);

                                    if (before) parent.insertBefore(doc.createTextNode(before), textNode);
                                    parent.insertBefore(wrapper, textNode);
                                    if (after) parent.insertBefore(doc.createTextNode(after), textNode);
                                    parent.removeChild(textNode);
                                    placed = true;
                                    break;
                                  }
                                }
                              }

                              // Strategy 2: Match section heading
                              if (!placed && ['expand_content', 'rewrite_section'].includes(s.suggestion_type) && typeof p.section === 'string') {
                                const sectionName = (p.section as string).toLowerCase();
                                const headings = root.querySelectorAll('h1, h2, h3, h4, h5, h6');
                                for (const h of headings) {
                                  if (h.textContent?.toLowerCase().includes(sectionName)) {
                                    const insertAfter: Element = h.nextElementSibling || h;
                                    const block = doc.createElement('div');
                                    block.setAttribute('data-sid', s.suggestion_id);
                                    block.className = `cy-sg-block${isActive ? ' cy-sg-active' : ''}`;
                                    const ins = doc.createElement('span');
                                    ins.className = 'cy-sg-ins';
                                    ins.textContent = suggestedText;
                                    block.appendChild(ins);
                                    insertAfter.parentNode?.insertBefore(block, insertAfter.nextSibling);
                                    placed = true;
                                    break;
                                  }
                                }
                              }

                              // Strategy 3: Fallback — append
                              if (!placed) {
                                const block = doc.createElement('div');
                                block.setAttribute('data-sid', s.suggestion_id);
                                block.className = `cy-sg-block${isActive ? ' cy-sg-active' : ''}`;
                                const ins = doc.createElement('span');
                                ins.className = 'cy-sg-ins';
                                ins.textContent = suggestedText;
                                block.appendChild(ins);
                                root.appendChild(block);
                              }
                            }

                            return root.innerHTML;
                          };

                          const augmentedContent = augmentContent();

                          return (
                            <div className="relative">
                              {/* ── Article content with inline changes ── */}
                              <div
                                ref={suggestionsContentRef}
                                className={`${sharedTypography} ${showEditsOnly ? 'cy-dim-mode' : ''}`}
                                dangerouslySetInnerHTML={{ __html: augmentedContent }}
                              />

                              {/* ── Suggestion styles ── */}
                              <style>{`
                                /* Deleted text — red text with strikethrough, NO background highlight */
                                .cy-sg-del {
                                  color: #dc2626;
                                  text-decoration: line-through;
                                  text-decoration-color: #dc2626;
                                  text-decoration-thickness: 1.5px;
                                }
                                /* Inserted text — green text with green underline, NO background highlight */
                                .cy-sg-ins {
                                  color: #16a34a;
                                  text-decoration: underline;
                                  text-decoration-color: #16a34a;
                                  text-decoration-thickness: 1.5px;
                                  text-underline-offset: 3px;
                                }
                                /* Wrapper */
                                .cy-sg { position: relative; }
                                .cy-sg-block { margin: 0.25rem 0; }
                                /* Active (currently paged-to) suggestion — subtle left accent */
                                .cy-sg-active { padding-left: 6px; border-left: 2px solid #16a34a; }
                                /* Show Edits mode — dims all non-suggestion content */
                                .cy-dim-mode { color: rgba(0,0,0,0.2) !important; }
                                .cy-dim-mode * { color: inherit !important; }
                                .cy-dim-mode .cy-sg-del { color: #dc2626 !important; opacity: 1; }
                                .cy-dim-mode .cy-sg-ins { color: #16a34a !important; }
                                .cy-dim-mode .cy-sg,
                                .cy-dim-mode .cy-sg-block { color: initial !important; }
                                /* Dark mode */
                                .dark .cy-sg-del { color: #f87171; text-decoration-color: #f87171; }
                                .dark .cy-sg-ins { color: #4ade80; text-decoration-color: #4ade80; }
                                .dark .cy-sg-active { border-left-color: #4ade80; }
                                .dark .cy-dim-mode { color: rgba(255,255,255,0.15) !important; }
                                .dark .cy-dim-mode .cy-sg-del { color: #f87171 !important; }
                                .dark .cy-dim-mode .cy-sg-ins { color: #4ade80 !important; }
                              `}</style>

                              {/* ── Meta suggestions — compact inline pills at bottom ── */}
                              {metaSuggestions.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-border/50">
                                    {metaSuggestions.map(s => {
                                      const p = s.payload || {};
                                      const isResolving = resolvingIds.has(s.suggestion_id);
                                      const isAccepted = recentlyAcceptedIds.has(s.suggestion_id);

                                      let label = '';
                                      let items: string[] = [];
                                      if (s.suggestion_type === 'add_tags') {
                                        label = 'Add tags';
                                        const raw = p.tags;
                                        items = Array.isArray(raw) ? raw as string[] : typeof raw === 'string' ? (() => { try { return JSON.parse(raw.replace(/'/g, '"')); } catch { return [raw]; } })() : [];
                                      } else if (s.suggestion_type === 'add_domains') {
                                        label = 'Add domains';
                                        const raw = p.domains;
                                        items = Array.isArray(raw) ? raw as string[] : typeof raw === 'string' ? [raw] : [];
                                      } else if (s.suggestion_type === 'category_change') {
                                        label = 'Change category';
                                        items = p.suggested_category ? [p.suggested_category as string] : [];
                                      } else if (s.suggestion_type === 'add_related') {
                                        label = 'Link to';
                                        items = p.related_entry_title ? [p.related_entry_title as string] : [];
                                      }

                                      return (
                                        <div
                                          key={s.suggestion_id}
                                          className={`flex items-center gap-2 flex-wrap mb-2${isAccepted ? ' opacity-50' : ''}`}
                                        >
                                          <span className="text-xs font-normal text-muted-foreground tracking-[-0.07em] uppercase">{label}:</span>
                                          {items.map((item, i) => (
                                            <span key={i} className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-normal ${
                                              s.suggestion_type === 'add_domains'
                                                ? 'bg-sky-100/70 dark:bg-sky-900/25 text-sky-700 dark:text-sky-400'
                                                : s.suggestion_type === 'category_change'
                                                ? 'bg-amber-100/70 dark:bg-amber-900/25 text-amber-700 dark:text-amber-400'
                                                : s.suggestion_type === 'add_related'
                                                ? 'bg-violet-100/70 dark:bg-violet-900/25 text-violet-700 dark:text-violet-400'
                                                : 'bg-emerald-100/70 dark:bg-emerald-900/25 text-emerald-700 dark:text-emerald-400'
                                            }`}>
                                              + {item}
                                            </span>
                                          ))}
                                          {isAccepted ? (
                                            <span className="inline-flex items-center gap-0.5 text-xs font-normal text-emerald-600 dark:text-emerald-400">
                                              <Check className="w-3 h-3" /> Applied
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-0.5 ml-1">
                                              <button
                                                onClick={() => handleResolveSuggestion(selectedArticle.id, s.suggestion_id, 'accept')}
                                                disabled={isResolving}
                                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-normal text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors disabled:opacity-40"
                                              >
                                                {isResolving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                              </button>
                                              <button
                                                onClick={() => handleResolveSuggestion(selectedArticle.id, s.suggestion_id, 'reject')}
                                                disabled={isResolving}
                                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-normal text-muted-foreground hover:bg-accent transition-colors disabled:opacity-40"
                                              >
                                                <X className="w-3 h-3" />
                                              </button>
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                </div>
                              )}
                            </div>
                          );
                        }

                        /* ── No suggestions: normal editable mode ── */
                        return (
                      <div 
                        ref={(el) => {
                          contentEditableRef.current = el;
                          if (el && selectedArticle) {
                            // Initialize when: article changed, OR div is empty (transition from suggestion view)
                            const isEmpty = !el.innerHTML || el.innerHTML === '' || el.innerHTML === '<br>';
                            if (lastSavedArticleId.current !== selectedArticle.id || isEmpty) {
                              el.innerHTML = selectedArticle.content || '<p><br></p>';
                              lastSavedArticleId.current = selectedArticle.id;
                            }
                          }
                        }}
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        data-content-editable="true"
                        onFocus={() => {
                          // Ensure content starts with paragraph style when empty
                          if (contentEditableRef.current) {
                            const content = contentEditableRef.current.innerHTML.trim();
                            if (!content || content === '<br>' || content === '') {
                              contentEditableRef.current.innerHTML = '<p><br></p>';
                              // Move cursor inside the paragraph
                              const p = contentEditableRef.current.querySelector('p');
                              if (p) {
                                const range = document.createRange();
                                const selection = window.getSelection();
                                range.setStart(p, 0);
                                range.collapse(true);
                                selection?.removeAllRanges();
                                selection?.addRange(range);
                              }
                            }
                          }
                          // Detect current format when focusing
                          detectCurrentFormat();
                        }}
                        className={`focus:outline-none min-h-[300px] ${sharedTypography}`}
                        onKeyDown={handleKeyDown}
                        onKeyUp={() => {
                          // Auto-save on typing and detect format
                          detectCurrentFormat();
                          if (contentEditableRef.current) {
                            saveArticleContent(contentEditableRef.current.innerHTML);
                          }
                        }}
                        onClick={() => {
                          // Detect format when clicking in the editor
                          detectCurrentFormat();
                        }}
                        onInput={() => {
                          // Auto-convert double dash to em-dash
                          if (contentEditableRef.current) {
                            const selection = window.getSelection();
                            if (selection && selection.rangeCount > 0) {
                              const range = selection.getRangeAt(0);
                              const node = range.startContainer;
                              
                              if (node.nodeType === Node.TEXT_NODE && node.textContent) {
                                const text = node.textContent;
                                const cursorPos = range.startOffset;
                                
                                // Check for -- pattern just before cursor
                                if (cursorPos >= 2 && text.substring(cursorPos - 2, cursorPos) === '--') {
                                  // Replace -- with em-dash
                                  const before = text.substring(0, cursorPos - 2);
                                  const after = text.substring(cursorPos);
                                  node.textContent = before + '—' + after;
                                  
                                  // Restore cursor position (adjusted for shorter text)
                                  const newRange = document.createRange();
                                  newRange.setStart(node, cursorPos - 1); // -2 for removed chars, +1 for em-dash
                                  newRange.collapse(true);
                                  selection.removeAllRanges();
                                  selection.addRange(newRange);
                                }
                              }
                            }
                            
                            // Auto-save on any input
                            saveArticleContent(contentEditableRef.current.innerHTML);
                          }
                        }}
                        onPaste={(e: React.ClipboardEvent) => {
                          // Universal paste handler - strips ALL external styling from any source
                          e.preventDefault();
                          
                          const html = e.clipboardData.getData('text/html');
                          const plainText = e.clipboardData.getData('text/plain');
                          
                          let finalHTML = '';
                          
                          if (html) {
                            // Create a temporary container
                            const tempDiv = document.createElement('div');
                            tempDiv.innerHTML = html;
                            
                            // Remove problematic elements that break layout
                            tempDiv.querySelectorAll('style, script, link, meta, svg, img, iframe, video, audio, canvas, object, embed, noscript, template').forEach(el => el.remove());
                            
                            // Preserve code blocks before cleaning - extract and mark them
                            const codeBlocks: { placeholder: string; html: string }[] = [];
                            tempDiv.querySelectorAll('pre').forEach((el, index) => {
                              const placeholder = `__CODE_BLOCK_${index}__`;
                              // Clean the pre element but preserve its content
                              const cleanPre = document.createElement('pre');
                              const code = el.querySelector('code');
                              if (code) {
                                const cleanCode = document.createElement('code');
                                cleanCode.textContent = code.textContent || '';
                                cleanPre.appendChild(cleanCode);
                              } else {
                                cleanPre.textContent = el.textContent || '';
                              }
                              codeBlocks.push({ placeholder, html: cleanPre.outerHTML });
                              el.replaceWith(document.createTextNode(placeholder));
                            });
                            
                            // Also handle inline code
                            tempDiv.querySelectorAll('code').forEach((el) => {
                              // Skip if already inside a pre (handled above)
                              if (el.closest('pre')) return;
                              const cleanCode = document.createElement('code');
                              cleanCode.textContent = el.textContent || '';
                              el.replaceWith(cleanCode);
                            });
                            
                            // Remove ALL attributes from ALL elements (except href on links, and preserve code/pre)
                            tempDiv.querySelectorAll('*').forEach(el => {
                              const tagName = el.tagName.toLowerCase();
                              if (tagName === 'code' || tagName === 'pre') return; // Skip code elements
                              const href = tagName === 'a' ? el.getAttribute('href') : null;
                              
                              // Remove all attributes
                              while (el.attributes.length > 0) {
                                el.removeAttribute(el.attributes[0].name);
                              }
                              
                              // Restore href for links
                              if (href) el.setAttribute('href', href);
                            });
                            
                            // Unwrap non-semantic elements (keep content, remove wrapper)
                            const unwrapTags = ['span', 'font', 'div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav', 'figure', 'figcaption'];
                            unwrapTags.forEach(tag => {
                              let elements = tempDiv.querySelectorAll(tag);
                              // Keep iterating until no more of these elements exist
                              while (elements.length > 0) {
                                elements.forEach(el => {
                                  // For divs, wrap content in paragraph if it contains text
                                  if (tag === 'div' && el.textContent?.trim() && !el.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol, table, blockquote')) {
                                    const p = document.createElement('p');
                                    p.innerHTML = el.innerHTML;
                                    el.replaceWith(p);
                                  } else {
                                    el.replaceWith(...el.childNodes);
                                  }
                                });
                                elements = tempDiv.querySelectorAll(tag);
                              }
                            });
                            
                            // Convert B to STRONG, I to EM
                            tempDiv.querySelectorAll('b').forEach(el => {
                              const strong = document.createElement('strong');
                              strong.innerHTML = el.innerHTML;
                              el.replaceWith(strong);
                            });
                            tempDiv.querySelectorAll('i').forEach(el => {
                              const em = document.createElement('em');
                              em.innerHTML = el.innerHTML;
                              el.replaceWith(em);
                            });
                            
                            // Clean up the HTML
                            finalHTML = tempDiv.innerHTML
                              .replace(/\s+/g, ' ')  // Normalize whitespace
                              .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '</p><p>')  // Double br to paragraph
                              .replace(/<(\w+)[^>]*>\s*<\/\1>/g, '')  // Remove empty tags
                              .replace(/<!--[\s\S]*?-->/g, '')  // Remove comments
                              .trim();
                            
                            // Restore code blocks
                            codeBlocks.forEach(({ placeholder, html }) => {
                              finalHTML = finalHTML.replace(placeholder, html);
                            });
                          } else if (plainText) {
                            // Convert plain text to proper HTML paragraphs
                            // Check for code blocks (``` fenced or indented)
                            const lines = plainText.split('\n');
                            const result: string[] = [];
                            let inCodeBlock = false;
                            let codeBlockContent: string[] = [];
                            let currentParagraph: string[] = [];
                            
                            const flushParagraph = () => {
                              if (currentParagraph.length > 0) {
                                result.push(`<p>${currentParagraph.join('<br>')}</p>`);
                                currentParagraph = [];
                              }
                            };
                            
                            lines.forEach(line => {
                              // Check for fenced code block start/end
                              if (line.trim().startsWith('```')) {
                                if (inCodeBlock) {
                                  // End of code block
                                  result.push(`<pre><code>${codeBlockContent.join('\n')}</code></pre>`);
                                  codeBlockContent = [];
                                  inCodeBlock = false;
                                } else {
                                  // Start of code block
                                  flushParagraph();
                                  inCodeBlock = true;
                                }
                                return;
                              }
                              
                              if (inCodeBlock) {
                                codeBlockContent.push(line);
                              } else if (line.trim() === '') {
                                flushParagraph();
                              } else {
                                // Check for inline code with backticks
                                const processedLine = line.replace(/`([^`]+)`/g, '<code>$1</code>');
                                currentParagraph.push(processedLine);
                              }
                            });
                            
                            // Handle unclosed code block
                            if (inCodeBlock && codeBlockContent.length > 0) {
                              result.push(`<pre><code>${codeBlockContent.join('\n')}</code></pre>`);
                            }
                            
                            flushParagraph();
                            finalHTML = result.join('');
                          }
                          
                          // Insert the cleaned HTML
                          if (finalHTML) {
                            const selection = window.getSelection();
                            if (selection && selection.rangeCount > 0) {
                              const range = selection.getRangeAt(0);
                              range.deleteContents();
                              const fragment = range.createContextualFragment(finalHTML);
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
                          // Handle blur if needed
                        }}
                      />
                        );
                      })()}
                    </article>
                  </div>

                  {/* Saving indicator */}
                  {isSaving && (
                    <div className="fixed bottom-4 right-4 px-3 py-1.5 rounded text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                      Saving...
                    </div>
                  )}

                {/* Tags */}
                {selectedArticle.tags.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-border">
                    <div className="flex flex-wrap gap-2">
                      {selectedArticle.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-1 font-normal tracking-[-0.07em] bg-muted text-muted-foreground"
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
            </div>
          )}

          {/* Artifacts Section */}
          {activeSection === 'artifacts' && !selectedArtifact && (
            <div>
              {/* Types Filter */}
              <div className="flex items-center justify-end mb-6">
                <div className="relative">
                  <button
                    onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors bg-muted text-muted-foreground hover:bg-accent"
                  >
                    Types
                    <ChevronDown className={`w-3 h-3 transition-transform ${showTypesDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  {showTypesDropdown && (
                    <div className="absolute right-0 mt-1 w-36 py-1 border shadow-lg rounded-xl z-10 overflow-hidden bg-card border-border">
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
                          className="w-[calc(100%-12px)] mx-1.5 flex items-center justify-between px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-all rounded-lg text-muted-foreground hover:bg-accent"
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
                {/* Introduction Card */}
                <div className="relative p-4 mb-1 min-h-[200px] flex flex-col border bg-card border-border">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs px-2 py-1 font-normal tracking-[-0.07em] text-foreground bg-muted">
                      AI OUTPUTS
                    </span>
                    <FileOutput className="w-4 h-4 text-muted-foreground" />
                  </div>
                  
                  <div className="mb-3 flex-1">
                    <h3 className="heading-quaternary mb-1 text-foreground">
                      Knowledge Worker Artifacts
                    </h3>
                    <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed break-words text-muted-foreground">
                      AI-generated outputs from your Knowledge Workers. Reports, analysis, insights, and recommendations automatically organized and searchable.
                    </p>
                  </div>
                  
                  <div className="mt-auto pt-2">
                    <div className="flex flex-wrap gap-1 mb-2">
                      <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                        reports
                      </span>
                      <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                        analysis
                      </span>
                      <span className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] bg-muted text-muted-foreground">
                        insights
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-normal tracking-[-0.07em]">AI Workforce</span>
                      <span className="font-normal tracking-[-0.07em]">Auto-generated</span>
                    </div>
                  </div>
                </div>

                {/* Empty State or Artifacts Grid */}
                {filteredArtifacts.length === 0 ? (
                  <div className="text-center py-20 border bg-card border-border">
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                      <FileOutput className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="heading-quaternary mb-2 text-foreground">
                      {searchQuery || selectedTypes.length > 0 ? 'No Matching Artifacts' : 'No Artifacts Yet'}
                    </h3>
                    <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                      {searchQuery || selectedTypes.length > 0 
                        ? 'Try adjusting your search or filters to find artifacts.'
                        : 'Artifacts will appear here as your AI Knowledge Workers generate reports, analysis, and insights.'}
                    </p>
                    {!(searchQuery || selectedTypes.length > 0) && (
                      <button
                        onClick={() => setCurrentRoute('session')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-foreground text-background hover:opacity-90"
                      >
                        <Plus className="w-3 h-3" />
                        Start Session
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-1.5">
                    {filteredArtifacts.map((artifact) => (
                      <div
                        key={artifact.id}
                        onClick={() => setSelectedArtifact(artifact)}
                        onContextMenu={(e: React.MouseEvent) => handleContextMenu(e, 'artifact', artifact.id, artifact.title)}
                        className="relative min-h-[200px] p-4 cursor-pointer group hover:shadow-lg transition-all duration-300 flex flex-col border bg-card border-border hover:border-foreground/20"
                      >
                        {/* Menu Button and File Icon */}
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <button
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              setOpenArtifactMenuId(openArtifactMenuId === artifact.id ? null : artifact.id);
                            }}
                            className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent ${openArtifactMenuId === artifact.id ? 'opacity-100' : ''}`}
                          >
                            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                          </button>
                          {/* Dropdown Menu */}
                          {openArtifactMenuId === artifact.id && (
                            <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-card border-border">
                              <button
                                onClick={(e: React.MouseEvent) => {
                                  e.stopPropagation();
                                  setDeleteModalState({ isOpen: true, type: 'artifact', id: artifact.id, name: artifact.title });
                                  setOpenArtifactMenuId(null);
                                }}
                                className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Type Label with color indicator */}
                        <div className="mb-2">
                          {(() => {
                            const typeColors = getTypeIndicatorColor(artifact.type);
                            return (
                              <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 font-normal tracking-[-0.07em] capitalize ${typeColors.bg} ${typeColors.text}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${typeColors.dot}`} />
                                {artifact.type}
                              </span>
                            );
                          })()}
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 line-clamp-2 pr-6 text-foreground">
                          {artifact.title}
                        </h3>

                        {/* AI Employee */}
                        <p className="text-xs font-normal tracking-[-0.07em] mb-2 text-muted-foreground">
                          Created by: {artifact.createdBy.replace('CY_', '').replace(/_/g, ' ')}
                        </p>

                        {/* Content Preview */}
                        <p className="text-xs font-normal tracking-[-0.07em] leading-relaxed line-clamp-3 flex-1 text-muted-foreground">
                          {artifact.content}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between text-xs mt-3 pt-3 border-t text-muted-foreground border-border">
                          <span className="font-normal tracking-[-0.07em]">
                            {new Date(artifact.createdAt).toLocaleDateString()}
                          </span>
                          <span className="font-normal tracking-[-0.07em]">
                            {artifact.sources.length} sources
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Artifact Detail View */}
          {activeSection === 'artifacts' && selectedArtifact && (
            <div className={`transition-[margin] h-full flex flex-col ${showAIChatSidePeek ? 'mr-[500px]' : ''}`}>
              {/* Sticky Header */}
              <div className="sticky top-0 z-10 pb-4 bg-background">
                <div className="max-w-4xl mx-auto">
                  {/* Back Button */}
                  <button
                    onClick={() => setSelectedArtifact(null)}
                    className="flex items-center gap-2 text-sm mb-4 font-normal tracking-[-0.07em] transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Artifacts
                  </button>

                  {/* Type Label */}
                  <span className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
                    {selectedArtifact.type}
                  </span>

                  {/* Title and Action Buttons */}
                  <div className="flex items-start justify-between gap-4 mt-2 mb-3">
                    <h1 className="text-2xl font-normal tracking-[-0.07em] text-foreground">
                      {selectedArtifact.title}
                    </h1>
                    <div className="flex items-center gap-2">
                      <Tooltip content={isExpandedView ? 'Exit focus mode (Esc)' : 'Focus mode'} position="bottom">
                        <button
                          onClick={() => setIsExpandedView(!isExpandedView)}
                          className="flex-shrink-0 p-1.5 rounded transition-colors hover:bg-accent text-muted-foreground hover:text-foreground"
                        >
                          {isExpandedView ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </button>
                      </Tooltip>
                      <button
                        onClick={() => setShowAIChatSidePeek(true)}
                        className="flex-shrink-0 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        Ask Cy
                      </button>
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className="flex items-center gap-4 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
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
                  <div className="border-t mt-4 border-border" />
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto pt-4">
                  {/* Prompt - Clickable to link back to conversation */}
                  {selectedArtifact.linkedContext.prompt && (
                    <div className="mb-6">
                      <p className="text-xs font-normal tracking-[-0.07em] uppercase mb-2 text-muted-foreground">
                        Prompt
                      </p>
                      <button
                        onClick={() => {
                          // Navigate to conversation if available
                          if (selectedArtifact.conversationId) {
                            // Navigate to Home with conversation context
                            window.location.href = `/app/home?conversation=${selectedArtifact.conversationId}`;
                          }
                        }}
                        className={`text-left text-sm font-normal tracking-[-0.07em] leading-relaxed transition-colors group ${
                          selectedArtifact.conversationId 
                            ? 'text-muted-foreground hover:text-foreground cursor-pointer' 
                            : 'text-muted-foreground'
                        }`}
                      >
                        {selectedArtifact.linkedContext.prompt}
                        {selectedArtifact.conversationId && (
                          <span className="ml-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity text-gray-500">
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
                        h1: ({ children }) => (
                          <h1 className="text-3xl font-normal tracking-[-0.07em] mt-8 mb-4 pb-2 border-b border-border text-foreground">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-xl font-normal tracking-[-0.07em] mt-5 mb-2 text-foreground">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-lg font-normal tracking-[-0.07em] mt-4 mb-2 text-foreground">
                            {children}
                          </h3>
                        ),
                        h4: ({ children }) => (
                          <h4 className="text-base font-normal tracking-[-0.07em] mt-3 mb-1 text-foreground">
                            {children}
                          </h4>
                        ),
                        p: ({ children }) => (
                          <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-3 text-foreground">
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-3 ml-4 list-disc text-foreground">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-3 ml-4 list-decimal text-foreground">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="mb-1 tracking-[-0.07em] text-foreground">{children}</li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-normal tracking-[-0.07em] text-foreground">
                            {children}
                          </strong>
                        ),
                        a: ({ href, children }) => (
                          <a 
                            href={href} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300 tracking-[-0.07em] transition-colors"
                          >
                            {children}
                          </a>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-2 pl-4 italic my-4 tracking-[-0.07em] border-border text-muted-foreground">
                            {children}
                          </blockquote>
                        ),
                        code: ({ className, children }) => {
                          const isInline = !className;
                          if (isInline) {
                            return (
                              <code className="px-1.5 py-0.5 text-sm font-mono rounded bg-muted text-foreground">
                                {children}
                              </code>
                            );
                          }
                          return (
                            <code className="block text-sm font-mono text-foreground">
                              {children}
                            </code>
                          );
                        },
                        pre: ({ children }) => (
                          <pre className="p-4 my-4 overflow-x-auto text-sm font-mono rounded bg-card border border-border">
                            {children}
                          </pre>
                        ),
                        // Table components - minimal style with borders
                        table: ({ children }) => (
                          <div className="my-4 overflow-x-auto">
                            <table className="w-full text-sm font-normal tracking-[-0.07em] border border-border">
                              {children}
                            </table>
                          </div>
                        ),
                        thead: ({ children }) => (
                          <thead className="border-b border-border">
                            {children}
                          </thead>
                        ),
                        tbody: ({ children }) => (
                          <tbody>
                            {children}
                          </tbody>
                        ),
                        tr: ({ children }) => (
                          <tr className="border-b border-border transition-colors hover:bg-accent">
                            {children}
                          </tr>
                        ),
                        th: ({ children }) => (
                          <th className="px-3 py-2 text-left text-xs font-normal tracking-[-0.07em] text-muted-foreground border-r border-border last:border-r-0">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="px-3 py-3 text-sm font-normal tracking-[-0.07em] text-foreground border-r border-border last:border-r-0">
                            {children}
                          </td>
                        ),
                      }}
                    >
                      {selectedArtifact.content}
                    </Markdown>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t mb-6 border-border" />

                {/* Sources - Links with hover preview */}
                {selectedArtifact.sources.length > 0 && (
                  <div className="mb-6">
                    <p className="text-xs font-normal tracking-[-0.07em] uppercase mb-3 text-muted-foreground">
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
                                className="inline-flex items-center gap-1.5 text-sm font-normal tracking-[-0.07em] transition-colors text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 underline underline-offset-2"
                              >
                                {source}
                                <ExternalLink className="w-3 h-3 opacity-50" />
                              </a>
                            ) : isFile ? (
                              <span className="inline-flex items-center gap-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                                <FileText className="w-3 h-3" />
                                {source}
                              </span>
                            ) : (
                              <span className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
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
                                <div className="absolute left-0 top-full mt-2 w-64 p-3 border shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 bg-card border-border">
                                  <div className="flex items-start gap-3">
                                    {/* Favicon */}
                                    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-muted">
                                      {faviconUrl ? (
                                        <img 
                                          src={faviconUrl} 
                                          alt="" 
                                          className="w-6 h-6"
                                          onError={(e: React.SyntheticEvent) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                          }}
                                        />
                                      ) : (
                                        <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                      )}
                                    </div>
                                    
                                    {/* Domain info */}
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-normal tracking-[-0.07em] truncate text-foreground">
                                        {domain}
                                      </p>
                                      <p className="text-xs font-normal tracking-[-0.07em] truncate mt-0.5 text-muted-foreground">
                                        {source}
                                      </p>
                                    </div>
                                  </div>
                                  
                                  {/* Click hint */}
                                  <div className="mt-2 pt-2 border-t flex items-center gap-1.5 border-border">
                                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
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
                    <p className="text-xs font-normal tracking-[-0.07em] uppercase mb-3 text-muted-foreground">
                      Tags
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedArtifact.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 text-xs font-normal tracking-[-0.07em] transition-colors cursor-default bg-muted text-muted-foreground hover:bg-accent"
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
                    <p className="text-xs font-normal tracking-[-0.07em] uppercase mb-2 text-muted-foreground">
                      References
                    </p>
                    <div className="text-sm font-normal tracking-[-0.07em] space-y-1 text-muted-foreground">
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
            </div>
          )}
        </div>

      </div>

      {/* Create Article Modal */}
      <Dialog open={isCreateArticleModalOpen} onOpenChange={setIsCreateArticleModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">Create Encyclopedia Article</DialogTitle>
            <DialogDescription className="sr-only">Enter a title for the new article</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input
              type="text"
              placeholder="Enter article title"
              value={newArticleTitle}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewArticleTitle(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' && newArticleTitle.trim()) {
                  handleCreateArticle();
                }
              }}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
            <p className="text-xs mt-2 font-normal tracking-[-0.07em] text-muted-foreground">
              Category will be automatically detected from the title
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsCreateArticleModalOpen(false);
                setNewArticleTitle('');
              }}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateArticle}
              disabled={!newArticleTitle.trim()}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Source Modal */}
      <Dialog open={isAddSourceModalOpen} onOpenChange={setIsAddSourceModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">Add Source</DialogTitle>
            <DialogDescription className="sr-only">Add a reference source with name and URL</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <input
              type="text"
              placeholder="Source name"
              value={newSourceName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSourceName(e.target.value)}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
            />
            <input
              type="url"
              placeholder="Source URL"
              value={newSourceUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSourceUrl(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' && newSourceName.trim() && newSourceUrl.trim()) {
                  handleAddSource();
                }
              }}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsAddSourceModalOpen(false);
                setNewSourceName('');
                setNewSourceUrl('');
              }}
              className="px-3 py-1 text-xs font-normal tracking-[-0.07em] transition-colors border text-foreground bg-muted border-border hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={handleAddSource}
              disabled={!newSourceName.trim() || !newSourceUrl.trim()}
              className="px-3 py-1 text-xs font-normal tracking-[-0.07em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:opacity-90"
            >
              Add
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Insert Link Modal */}
      <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
        <DialogContent className="sm:max-w-[400px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">Insert Link</DialogTitle>
            <DialogDescription className="sr-only">Enter a URL to insert</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input
              type="url"
              placeholder="Enter URL (e.g., https://example.com)"
              value={linkUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLinkUrl(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' && linkUrl.trim()) {
                  formatText('createLink', linkUrl);
                  setIsLinkModalOpen(false);
                  setLinkUrl('');
                }
              }}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
            <p className="text-xs mt-2 font-normal tracking-[-0.07em] text-muted-foreground">
              The link will be applied to your selected text
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setIsLinkModalOpen(false);
                setLinkUrl('');
              }}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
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
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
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
        title={`Delete ${deleteModalState.type === 'article' ? 'Article' : deleteModalState.type === 'source' ? 'Source' : deleteModalState.type === 'artifact' ? 'Artifact' : 'Item'}`}
        description="This action cannot be undone."
        itemName={deleteModalState.name}
        confirmLabel="Delete"
      />

      {/* Right-click Context Menu */}
      {contextMenu.visible && (
        <div
          ref={contextMenuRef}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 min-w-[140px] py-1 rounded-lg shadow-lg border overflow-hidden bg-popover border-border"
        >
          {/* Open action */}
          <button
            onClick={() => {
              if (contextMenu.type === 'article') {
                const article = encyclopediaArticles.find(a => a.id === contextMenu.id);
                if (article) setSelectedArticle(article);
              } else if (contextMenu.type === 'artifact') {
                const artifact = artifacts.find(a => a.id === contextMenu.id);
                if (artifact) setSelectedArtifact(artifact);
              } else if (contextMenu.type === 'source') {
                const source = sources.find(s => s.id === contextMenu.id);
                if (source) setSelectedSource(source);
              }
              setContextMenu(prev => ({ ...prev, visible: false }));
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 transition-colors text-foreground hover:bg-accent"
          >
            <ExternalLink className="w-3 h-3" />
            Open
          </button>
          
          {/* Copy title action */}
          <button
            onClick={() => {
              navigator.clipboard.writeText(contextMenu.name);
              setContextMenu(prev => ({ ...prev, visible: false }));
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 transition-colors text-foreground hover:bg-accent"
          >
            <Copy className="w-3 h-3" />
            Copy Title
          </button>
          
          {/* Divider */}
          <div className="my-1 h-px bg-border" />
          
          {/* Delete action */}
          <button
            onClick={() => {
              setDeleteModalState({
                isOpen: true,
                type: contextMenu.type,
                id: contextMenu.id,
                name: contextMenu.name
              });
              setContextMenu(prev => ({ ...prev, visible: false }));
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 text-red-500 transition-colors hover:bg-accent"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
