import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, FolderOpen, Folder, FileText, ArrowLeft, ExternalLink, User, Clock, MoreHorizontal, Trash2, Pencil, Bold, Italic, Underline, Strikethrough, List, ListOrdered, Link, Quote, Heading1, Heading2, Heading3, Type, Highlighter, ChevronDown, Check } from 'lucide-react';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { CreateFolderModal } from './CreateFolderModal';
import { FolderView } from './FolderView';
import { AIChatSidePeek } from './AIChatSidePeek';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { useThemeStore } from '@/store/theme';
import { 
  useLibraryStore, 
  VaultFolder,
  Source,
  EncyclopediaArticle,
  Artifact
} from '@/store/library';

type LibrarySection = 'vault' | 'artifacts' | 'encyclopedia' | 'sources' | 'connections';

/**
 * Library Component
 * 
 * The Library is the central hub for all saved resources, documents, and data.
 * It provides access to:
 * - Vault: Secure stored knowledge + resources
 * - Artifacts: AI-generated outputs
 * - Encyclopedia: Curated knowledge reference
 * - Sources: Raw input data & references
 * - Connections: External system integrations
 */
export function Library() {
  const [activeSection, setActiveSection] = useState<LibrarySection>('vault');
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<VaultFolder | null>(null);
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
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [showTypesDropdown, setShowTypesDropdown] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'a-z' | 'z-a'>('newest');
  
  // Floating toolbar state
  const [showFormatToolbar, setShowFormatToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const contentEditableRef = useRef<HTMLDivElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // AI Chat side peek state
  const [showAIChatSidePeek, setShowAIChatSidePeek] = useState(false);
  
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  // Use library store for data and actions
  const {
    vaultFolders,
    sources,
    articles: encyclopediaArticles,
    artifacts,
    connections,
    initializeLibrary,
    createFolder,
    deleteFolder,
    updateFolder,
    addFilesToFolder,
    addSource,
    deleteSource,
    createArticle,
    updateArticle,
    deleteArticle: deleteArticleAction,
    connectService,
    disconnectService
  } = useLibraryStore();
  
  // Folder menu state
  const [folderMenuId, setFolderMenuId] = useState<string | null>(null);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameFolderValue, setRenameFolderValue] = useState('');
  const folderMenuRef = useRef<HTMLDivElement>(null);
  
  // Source menu state
  const [sourceMenuId, setSourceMenuId] = useState<string | null>(null);
  const sourceMenuRef = useRef<HTMLDivElement>(null);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    type: 'folder' | 'source' | null;
    id: string | null;
    name: string;
  }>({ isOpen: false, type: null, id: null, name: '' });

  // Initialize library data on mount
  useEffect(() => {
    initializeLibrary();
  }, [initializeLibrary]);

  // Reset search and filters when switching sections
  useEffect(() => {
    setSearchQuery('');
    setSelectedTypes([]);
    setShowTypesDropdown(false);
  }, [activeSection]);

  // Connections data with categories
  const connectionsData = useMemo(() => [
    { id: 'google-docs', name: 'Google Docs', description: 'Create, edit, and manage Google Docs files directly from your workspace.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg' },
    { id: 'google-sheets', name: 'Google Sheets', description: 'Connect to Google Sheets for data analysis and spreadsheet management.', category: 'Data', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg' },
    { id: 'google-slides', name: 'Google Slides', description: 'Create and manage presentations with Google Slides integration.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg' },
    { id: 'google-forms', name: 'Google Forms', description: 'Create and manage forms, surveys, and collect data with Google Forms.', category: 'Data', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Google_Forms_2020_Logo.svg' },
    { id: 'google-drive', name: 'Google Drive', description: 'Access and manage files stored in your Google Drive account.', category: 'Productivity', logo: '/Logos/drive.svg' },
    { id: 'google-calendar', name: 'Google Calendar', description: 'Sync with Google Calendar to manage meetings, events, and schedules.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg' },
    { id: 'gmail', name: 'Gmail', description: 'Integrate with Gmail to manage emails and automate communication workflows.', category: 'Communication', logo: '/Logos/gmail.svg' },
    { id: 'outlook', name: 'Outlook', description: 'Connect with Microsoft Outlook for email management and calendar integration.', category: 'Communication', logo: '/Logos/microsoft-outlook.svg' },
    { id: 'microsoft-365', name: 'Microsoft 365', description: 'Integrate with Microsoft 365 for complete office suite functionality and collaboration.', category: 'Productivity', logo: '/Logos/microsoft.svg' },
    { id: 'notion', name: 'Notion', description: 'Connect to Notion to view and edit workspace content using the public Notion API.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png' },
    { id: 'slack', name: 'Slack', description: 'Integrate with Slack to send notifications and manage team communication.', category: 'Communication', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg' },
    { id: 'salesforce', name: 'Salesforce', description: 'Integrate with Salesforce CRM for customer relationship management and sales automation.', category: 'CRM', logo: '/Logos/salesforce.svg' },
    { id: 'airtable', name: 'Airtable', description: 'Connect with Airtable for database management and team collaboration.', category: 'Data', logo: '/Logos/airtable.svg' },
    { id: 'asana', name: 'Asana', description: 'Integrate with Asana for project management and team collaboration.', category: 'Productivity', logo: 'https://asana.com/favicon.ico' },
    { id: 'zapier', name: 'Zapier', description: 'Connect with Zapier to automate workflows between different applications.', category: 'Automation', logo: 'https://cdn.zapier.com/zapier/images/favicon.ico' }
  ], []);

  // Filtered vault folders
  const filteredVaultFolders = useMemo(() => {
    return vaultFolders.filter(folder => {
      const matchesSearch = searchQuery === '' || 
        folder.name.toLowerCase().includes(searchQuery.toLowerCase());
      // For vault, types filter could check file types within folders
      // For now, just apply search filter
      return matchesSearch;
    });
  }, [vaultFolders, searchQuery]);

  // Filtered connections
  const filteredConnections = useMemo(() => {
    return connectionsData.filter(app => {
      const matchesSearch = searchQuery === '' || 
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedTypes.length === 0 || 
        selectedTypes.includes(app.category);
      return matchesSearch && matchesType;
    });
  }, [connectionsData, searchQuery, selectedTypes]);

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

  const handleCreateFolder = async (folderData: { name: string; files: File[] }) => {
    try {
      await createFolder(folderData.name, folderData.files);
    } catch (error) {
      console.error('Failed to create folder:', error);
    }
  };

  // Handle folder menu actions
  const handleFolderMenuClick = (e: React.MouseEvent, folderId: string) => {
    e.stopPropagation();
    setFolderMenuId(folderMenuId === folderId ? null : folderId);
  };

  const handleDeleteFolder = (e: React.MouseEvent, folderId: string, folderName: string) => {
    e.stopPropagation();
    setDeleteModalState({ isOpen: true, type: 'folder', id: folderId, name: folderName });
    setFolderMenuId(null);
  };

  const handleStartRename = (e: React.MouseEvent, folder: VaultFolder) => {
    e.stopPropagation();
    setRenamingFolderId(folder.id);
    setRenameFolderValue(folder.name);
    setFolderMenuId(null);
  };

  const handleRenameFolder = async (folderId: string) => {
    if (renameFolderValue.trim()) {
      await updateFolder(folderId, { name: renameFolderValue.trim() });
    }
    setRenamingFolderId(null);
    setRenameFolderValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, folderId: string) => {
    if (e.key === 'Enter') {
      handleRenameFolder(folderId);
    } else if (e.key === 'Escape') {
      setRenamingFolderId(null);
      setRenameFolderValue('');
    }
  };

  // Close folder menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (folderMenuRef.current && !folderMenuRef.current.contains(e.target as Node)) {
        setFolderMenuId(null);
      }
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
    
    if (deleteModalState.type === 'folder') {
      await deleteFolder(deleteModalState.id);
    } else if (deleteModalState.type === 'source') {
      await deleteSource(deleteModalState.id);
    }
    
    setDeleteModalState({ isOpen: false, type: null, id: null, name: '' });
  };

  const toggleConnection = async (connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (connection?.isConnected) {
      await disconnectService(connectionId);
    } else {
      await connectService(connectionId);
    }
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

  // Handle text selection for floating toolbar
  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0 && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // Only show if selection is within our content area
      if (contentEditableRef.current?.contains(range.commonAncestorContainer)) {
        // Save the selection for later use
        savedSelectionRef.current = range.cloneRange();
        
        // Position toolbar above the selection, accounting for scroll
        const toolbarWidth = 400; // Increased for new buttons
        const toolbarHeight = 40;
        
        // Calculate position
        let top = rect.top + window.scrollY - toolbarHeight - 8;
        let left = rect.left + window.scrollX + (rect.width / 2) - (toolbarWidth / 2);
        
        // Keep toolbar within viewport
        if (left < 10) left = 10;
        if (left + toolbarWidth > window.innerWidth - 10) {
          left = window.innerWidth - toolbarWidth - 10;
        }
        if (top < 10) {
          top = rect.bottom + window.scrollY + 8; // Show below if no room above
        }
        
        setToolbarPosition({ top, left });
        setShowFormatToolbar(true);
        setShowHighlightMenu(false);
      }
    } else {
      setShowFormatToolbar(false);
      setShowHighlightMenu(false);
    }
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

  // Format text commands - fixed to restore selection first
  const formatText = useCallback((command: string, value?: string) => {
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore the saved selection before executing command
    restoreSelection();
    
    // Execute the command
    document.execCommand(command, false, value);
    
    // Trigger save after format
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    // Hide highlight menu if open
    setShowHighlightMenu(false);
    
    // Keep toolbar visible briefly to allow chained formatting
    // Selection will update on next mouseUp
  }, [saveArticleContent, restoreSelection]);

  // Format heading - fixed to not auto-hide toolbar
  const formatHeading = useCallback((level: 'h1' | 'h2' | 'h3' | 'p') => {
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    // Execute formatBlock command
    document.execCommand('formatBlock', false, level);
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    // Hide toolbar after heading change
    setShowFormatToolbar(false);
  }, [saveArticleContent, restoreSelection]);

  // Apply highlight color
  const applyHighlight = useCallback((color: string) => {
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    document.execCommand('hiliteColor', false, color);
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    setShowHighlightMenu(false);
  }, [saveArticleContent, restoreSelection]);

  // Remove highlight
  const removeHighlight = useCallback(() => {
    // Focus the content area first
    contentEditableRef.current?.focus();
    
    // Restore selection before executing command
    restoreSelection();
    
    document.execCommand('hiliteColor', false, 'transparent');
    
    if (contentEditableRef.current) {
      saveArticleContent(contentEditableRef.current.innerHTML);
    }
    
    setShowHighlightMenu(false);
  }, [saveArticleContent, restoreSelection]);

  // Open Ask Cy with selected text
  const openAskCy = useCallback(() => {
    setShowAIChatSidePeek(true);
    setShowFormatToolbar(false);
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

  // Handle drag over folder (when dragging files from computer)
  const handleFolderDragOver = (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverFolder(folderId);
  };

  // Handle drag leave folder
  const handleFolderDragLeave = () => {
    setDragOverFolder(null);
  };

  // Handle drop on folder (files from computer)
  const handleDropOnFolder = async (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const items = Array.from(e.dataTransfer.items);
    const allFiles: File[] = [];
    
    // Function to recursively read directory entries
    const readDirectory = async (entry: FileSystemDirectoryEntry): Promise<File[]> => {
      const files: File[] = [];
      const reader = entry.createReader();
      
      return new Promise((resolve) => {
        const readEntries = () => {
          reader.readEntries(async (entries) => {
            if (entries.length === 0) {
              resolve(files);
              return;
            }
            
            for (const entry of entries) {
              if (entry.isFile) {
                const file = await new Promise<File>((resolve) => {
                  (entry as FileSystemFileEntry).file(resolve);
                });
                files.push(file);
              } else if (entry.isDirectory) {
                const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
                files.push(...dirFiles);
              }
            }
            
            readEntries(); // Continue reading if there are more entries
          });
        };
        
        readEntries();
      });
    };
    
    // Process all dropped items
    for (const item of items) {
      const entry = item.webkitGetAsEntry();
      
      if (entry) {
        if (entry.isFile) {
          const file = item.getAsFile();
          if (file) allFiles.push(file);
        } else if (entry.isDirectory) {
          console.log(`📁 Processing folder: ${entry.name}`);
          const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
          allFiles.push(...dirFiles);
        }
      }
    }
    
    console.log(`📥 Dropped ${allFiles.length} file(s) into folder ${folderId}`, allFiles);
    
    if (allFiles.length > 0) {
      // Use store action to add files
      await addFilesToFolder(folderId, allFiles);
      console.log(`✅ Added ${allFiles.length} file(s) to folder ${folderId}`);
    }
    
    setDragOverFolder(null);
  };

  // Section display names
  const sectionNames: Record<LibrarySection, string> = {
    vault: 'Vault',
    artifacts: 'Artifacts',
    encyclopedia: 'Encyclopedia',
    sources: 'Sources',
    connections: 'Connections'
  };

  // If a folder is selected, show the FolderView
  if (selectedFolder) {
    return (
      <div className={`h-full overflow-y-auto overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
          <FolderView
            folderId={selectedFolder.id}
            folderName={selectedFolder.name}
            onBack={() => setSelectedFolder(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        
        {/* Header with Title */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-2xl font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                {sectionNames[activeSection]}
              </h1>
            </div>
          </div>

          {/* Section Tabs */}
          <div className={`flex border-b gap-2 ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`}>
            {[
              { key: 'vault', label: 'Vault' },
              { key: 'artifacts', label: 'Artifacts' },
              { key: 'encyclopedia', label: 'Encyclopedia' },
              { key: 'sources', label: 'Sources' },
              { key: 'connections', label: 'Connections' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key as LibrarySection)}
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

        {/* Library Content */}
        <div className="mt-6">
          {activeSection === 'vault' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Search Bar and Sort Filter */}
              <div className="flex items-center justify-between mb-6">
                <div className="relative w-64">
                  <input
                    type="text"
                    placeholder="Find in vault..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tight focus:outline-none focus:ring-0 transition-all ${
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
                    onClick={() => setShowSortDropdown(!showSortDropdown)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
                      isDark 
                        ? 'bg-[#1a1a1a] text-gray-300 hover:bg-[#252525]' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {sortOrder === 'newest' ? 'Newest first' : sortOrder === 'oldest' ? 'Oldest first' : sortOrder === 'a-z' ? 'A to Z' : 'Z to A'}
                    <ChevronDown className={`w-3 h-3 transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  {showSortDropdown && (
                    <div className={`absolute right-0 mt-1 w-36 py-1 border shadow-lg z-10 ${
                      isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                    }`}>
                      {[
                        { value: 'newest', label: 'Newest first' },
                        { value: 'oldest', label: 'Oldest first' },
                        { value: 'a-z', label: 'A to Z' },
                        { value: 'z-a', label: 'Z to A' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSortOrder(option.value as 'newest' | 'oldest' | 'a-z' | 'z-a');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors ${
                            isDark 
                              ? 'text-gray-300 hover:bg-[#252525]' 
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {option.label}
                          {sortOrder === option.value && (
                            <Check className="w-3 h-3" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Vault Grid */}
              <div className="max-w-7xl">
                {/* Create Folder Card - Full width or single column */}
                <div className="grid md:grid-cols-3 gap-1 mb-1">
                  <button
                    onClick={() => setShowCreateFolderModal(true)}
                    className={`relative p-4 border h-48 flex flex-col justify-between transition-all duration-300 hover:shadow-lg cursor-pointer group ${
                      isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                    }`}
                  >
                    {/* Icon at top */}
                    <div>
                      <FolderOpen className={`w-8 h-8 transition-colors duration-300 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} />
                    </div>

                    {/* Text at bottom */}
                    <div>
                      <h3 className={`heading-quaternary mb-1 transition-colors duration-300 text-left ${isDark ? 'text-gray-100' : 'text-black'}`}>
                        Create Folder
                      </h3>
                      <p className={`text-body-small transition-colors duration-300 text-left ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                        Curate a new collection
                      </p>
                    </div>
                  </button>
                </div>

                {/* User Created Folders - Below Create Folder Card */}
                {filteredVaultFolders.length > 0 && (
                  <>
                    <div className="mt-6 mb-3">
                      <h2 className={`text-sm font-normal tracking-tighter uppercase ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                        Your Folders {searchQuery && `(${filteredVaultFolders.length} of ${vaultFolders.length})`}
                      </h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-1">
                      {filteredVaultFolders.map((folder) => (
                      <motion.div
                        key={folder.id}
                        onClick={() => renamingFolderId !== folder.id && setSelectedFolder(folder)}
                        onDragOver={(e) => handleFolderDragOver(e, folder.id)}
                        onDragLeave={handleFolderDragLeave}
                        onDrop={(e) => handleDropOnFolder(e, folder.id)}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg cursor-pointer group ${
                          dragOverFolder === folder.id 
                            ? isDark 
                              ? 'ring-2 ring-gray-400 bg-[#252525] border-gray-400' 
                              : 'ring-2 ring-gray-400 bg-gray-100 border-gray-400'
                            : isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className={`p-2 ${dragOverFolder === folder.id ? (isDark ? 'bg-[#333333]' : 'bg-gray-200') : isDark ? 'bg-[#252525]' : 'bg-white'}`}>
                            <Folder className={`w-5 h-5 ${dragOverFolder === folder.id ? (isDark ? 'text-gray-200' : 'text-gray-700') : isDark ? 'text-gray-300' : 'text-gray-700'}`} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                              {folder.itemCount} items
                            </span>
                            {/* 3-dot Menu */}
                            <div className="relative" ref={folderMenuId === folder.id ? folderMenuRef : null}>
                              <button
                                onClick={(e) => handleFolderMenuClick(e, folder.id)}
                                className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                                  isDark ? 'hover:bg-[#333333]' : 'hover:bg-gray-200'
                                } ${folderMenuId === folder.id ? 'opacity-100' : ''}`}
                              >
                                <MoreHorizontal className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                              </button>
                              {/* Dropdown Menu */}
                              {folderMenuId === folder.id && (
                                <div className={`absolute right-0 top-full mt-1 w-32 py-1 rounded shadow-lg border z-50 ${
                                  isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                                }`}>
                                  <button
                                    onClick={(e) => handleStartRename(e, folder)}
                                    className={`w-full px-3 py-1.5 text-left text-xs font-normal tracking-tighter flex items-center gap-2 ${
                                      isDark ? 'hover:bg-[#252525] text-gray-300' : 'hover:bg-gray-100 text-gray-700'
                                    }`}
                                  >
                                    <Pencil className="w-3 h-3" />
                                    Rename
                                  </button>
                                  <button
                                    onClick={(e) => handleDeleteFolder(e, folder.id, folder.name)}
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
                        </div>

                        <div className="flex-1 flex flex-col justify-center">
                          {renamingFolderId === folder.id ? (
                            <input
                              type="text"
                              value={renameFolderValue}
                              onChange={(e) => setRenameFolderValue(e.target.value)}
                              onKeyDown={(e) => handleRenameKeyDown(e, folder.id)}
                              onBlur={() => handleRenameFolder(folder.id)}
                              onClick={(e) => e.stopPropagation()}
                              autoFocus
                              className={`text-sm font-normal tracking-tighter mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 ${
                                isDark 
                                  ? 'bg-[#252525] text-gray-100 focus:ring-gray-500' 
                                  : 'bg-white text-black focus:ring-gray-300'
                              }`}
                            />
                          ) : (
                            <h3 className={`text-sm font-normal tracking-tighter mb-1 text-left ${isDark ? 'text-gray-100' : 'text-black'}`}>
                              {folder.name}
                            </h3>
                          )}
                          {dragOverFolder === folder.id && (
                            <p className="text-xs text-sky-600 font-medium tracking-tighter mt-2">
                              Drop files here to add to folder
                            </p>
                          )}
                        </div>

                        <div className={`mt-auto pt-3 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-300'}`}>
                          <p className={`text-caption ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                            Created {new Date(folder.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        </motion.div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* Connections Section */}
          {activeSection === 'connections' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Search Bar */}
              <div className="flex items-center mb-6">
                <div className="relative w-64">
                  <input
                    type="text"
                    placeholder="Find connections..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tight focus:outline-none focus:ring-0 transition-all ${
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
              </div>

              <div className="grid md:grid-cols-3 gap-1">
                {filteredConnections.map((app) => {
                  const connection = connections.find(c => c.id === app.id);
                  const isConnected = connection?.isConnected || false;
                  return (
                    <div
                      key={app.id}
                      className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg group ${
                        isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                      }`}
                    >
                      {/* Logo and Toggle at top */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                          <img 
                            src={app.logo} 
                            alt={`${app.name} logo`}
                            className="w-8 h-8 object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                        
                        {/* Connect/Connected Button */}
                        <button
                          onClick={() => toggleConnection(app.id)}
                          className={`px-2 py-1 text-xs font-normal tracking-tighter transition-colors border ${
                            isConnected 
                              ? isDark ? 'bg-[#252525] text-gray-300 border-[#3a3a3a] hover:bg-[#2a2a2a]' : 'bg-white text-gray-700 border-gray-100 hover:bg-gray-50'
                              : isDark ? 'bg-[#2a2a2a] text-gray-300 border-[#3a3a3a] hover:bg-[#333]' : 'bg-gray-200 text-gray-700 border-gray-200 hover:bg-gray-300'
                          }`}
                        >
                          {isConnected ? 'Connected' : 'Connect'}
                        </button>
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`heading-quaternary text-left ${isDark ? 'text-gray-100' : 'text-black'}`}>
                            {app.name}
                          </h3>
                          {isConnected && (
                            <span className="text-caption text-green-600">●</span>
                          )}
                        </div>
                        <p className={`text-body-small text-left line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                          {app.description}
                        </p>
                      </div>

                      {/* Category badge at bottom */}
                      <div className={`mt-auto pt-3 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-300'}`}>
                        <span className={`text-caption px-2 py-0.5 font-normal tracking-tighter ${
                          app.category === 'Productivity' 
                            ? 'bg-blue-100 text-blue-700'
                            : app.category === 'Communication'
                            ? 'bg-purple-100 text-purple-700'
                            : app.category === 'Data'
                            ? 'bg-green-100 text-green-700'
                            : app.category === 'CRM'
                            ? 'bg-orange-100 text-orange-700'
                            : app.category === 'Automation'
                            ? 'bg-pink-100 text-pink-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {app.category}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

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
                    <span className={`text-xs px-2 py-0.5 font-normal tracking-tighter whitespace-nowrap`}>
                      {selectedSource.type}
                    </span>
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
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tight focus:outline-none focus:ring-0 transition-all ${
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
              {/* Header - Back button, Title on left | Date, Type on right */}
              <div className={`px-4 sm:px-6 lg:px-8 pt-6 pb-4 border-b ${isDark ? 'border-[#2a2a2a]' : 'border-gray-200'}`}>
                <div className="flex items-center justify-between w-full">
                  {/* Left: Back button and Title */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setSelectedArticle(null)}
                      className={`inline-flex items-center text-sm transition-colors font-normal tracking-tighter ${isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                      ← Back
                    </button>
                    <div className={`w-px h-5 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                    <h1 className={`text-lg font-semibold tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {selectedArticle.title}
                    </h1>
                  </div>
                  
                  {/* Right: Date and Article Type */}
                  <div className={`flex items-center gap-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span className="font-normal tracking-tighter">Last updated {new Date(selectedArticle.lastUpdated).toLocaleDateString()}</span>
                    <span className={`px-2 py-0.5 font-normal tracking-tighter uppercase ${isDark ? 'bg-[#252525] text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      {selectedArticle.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content Area - Clean & Minimal */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-3xl mx-auto">
                  {/* Summary */}
                  <div className="mb-8">
                    <p className={`text-sm leading-relaxed font-normal tracking-tight ${isDark ? 'text-gray-200' : 'text-gray-600'}`}>
                      {selectedArticle.summary}
                    </p>
                  </div>

                  {/* Floating Format Toolbar */}
                  <AnimatePresence>
                    {showFormatToolbar && (
                      <motion.div
                        data-format-toolbar
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.15 }}
                        className={`fixed z-[100] flex items-center gap-0.5 px-1.5 py-1 shadow-lg border rounded ${isDark ? 'bg-[#252525] border-[#3a3a3a]' : 'bg-white border-gray-200'}`}
                        style={{ top: toolbarPosition.top, left: toolbarPosition.left }}
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {/* Normal Text button */}
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatHeading('p'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Normal Text"
                        >
                          <Type className="w-3.5 h-3.5" />
                        </button>
                        {/* Heading buttons */}
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatHeading('h1'); }}
                          className={`p-1.5 rounded transition-colors text-xs font-bold ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Heading 1"
                        >
                          <Heading1 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatHeading('h2'); }}
                          className={`p-1.5 rounded transition-colors text-xs font-bold ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Heading 2"
                        >
                          <Heading2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatHeading('h3'); }}
                          className={`p-1.5 rounded transition-colors text-xs font-bold ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Heading 3"
                        >
                          <Heading3 className="w-3.5 h-3.5" />
                        </button>
                        <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('bold'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Bold (Ctrl+B)"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('italic'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Italic (Ctrl+I)"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('underline'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Underline (Ctrl+U)"
                        >
                          <Underline className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('strikeThrough'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Strikethrough"
                        >
                          <Strikethrough className="w-3.5 h-3.5" />
                        </button>
                        <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                        {/* Highlight button with dropdown */}
                        <div className="relative">
                          <button
                            onMouseDown={(e) => { e.preventDefault(); setShowHighlightMenu(!showHighlightMenu); }}
                            className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                            title="Highlight"
                          >
                            <Highlighter className="w-3.5 h-3.5" />
                          </button>
                          {showHighlightMenu && (
                            <div 
                              className={`absolute top-full left-0 mt-1 p-1.5 rounded shadow-lg border flex gap-1 ${isDark ? 'bg-[#252525] border-[#3a3a3a]' : 'bg-white border-gray-200'}`}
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
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Bullet List"
                        >
                          <List className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('insertOrderedList'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Numbered List"
                        >
                          <ListOrdered className="w-3.5 h-3.5" />
                        </button>
                        <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                        <button
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const url = prompt('Enter URL:');
                            if (url) formatText('createLink', url);
                          }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Insert Link"
                        >
                          <Link className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); formatText('formatBlock', 'blockquote'); }}
                          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Quote"
                        >
                          <Quote className="w-3.5 h-3.5" />
                        </button>
                        <div className={`w-px h-4 mx-1 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`} />
                        {/* Ask Cy button */}
                        <button
                          onMouseDown={(e) => { e.preventDefault(); openAskCy(); }}
                          className={`p-1.5 rounded transition-colors flex items-center gap-1 ${isDark ? 'hover:bg-[#3a3a3a] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                          title="Ask Cy"
                        >
                          <img src="/cyrenza-logo.svg" alt="Cy" className={`w-3.5 h-3.5 ${isDark ? 'invert' : ''}`} />
                          <span className="text-xs font-normal tracking-tighter">Ask Cy</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Content - Editable */}
                  <div className={`prose prose-sm max-w-none ${isDark ? 'prose-invert prose-headings:text-white prose-p:text-gray-100 prose-strong:text-white prose-li:text-gray-100' : ''}`}>
                    <article>
                      <div 
                        ref={contentEditableRef}
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        className={`focus:outline-none min-h-[300px] font-normal tracking-tight leading-relaxed 
                          [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-tighter [&_h1]:mb-3 [&_h1]:mt-6
                          [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tighter [&_h2]:mb-2 [&_h2]:mt-5
                          [&_h3]:text-lg [&_h3]:font-bold [&_h3]:tracking-tighter [&_h3]:mb-2 [&_h3]:mt-4
                          [&_h4]:text-base [&_h4]:font-bold [&_h4]:tracking-tighter [&_h4]:mb-1 [&_h4]:mt-3
                          [&_h5]:text-sm [&_h5]:font-bold [&_h5]:tracking-tighter [&_h5]:mb-1 [&_h5]:mt-2
                          [&_h6]:text-sm [&_h6]:font-bold [&_h6]:tracking-tighter [&_h6]:mb-1 [&_h6]:mt-2
                          [&_p]:mb-3 [&_ul]:mb-3 [&_ol]:mb-3 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4
                          [&_a]:underline [&_a]:text-blue-400
                          ${isDark ? 'text-white [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_h4]:text-white [&_h5]:text-white [&_h6]:text-white [&_p]:text-gray-100 [&_li]:text-gray-100 [&_strong]:text-white [&_b]:text-white [&_blockquote]:border-gray-500' : 'text-gray-800 [&_blockquote]:border-gray-300'}`}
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
                        onBlur={(e) => {
                          // Check if focus is moving to toolbar - if so, don't hide
                          const relatedTarget = e.relatedTarget as HTMLElement;
                          if (relatedTarget?.closest('[data-format-toolbar]')) {
                            return;
                          }
                          // Hide toolbar on blur (with delay to allow button clicks)
                          setTimeout(() => {
                            setShowFormatToolbar(false);
                          }, 300);
                        }}
                        dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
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
                <div className="relative w-64">
                  <input
                    type="text"
                    placeholder="Find artifacts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tight focus:outline-none focus:ring-0 transition-all ${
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
                  <div className="grid md:grid-cols-3 gap-1">
                    {filteredArtifacts.map((artifact) => (
                      <div
                        key={artifact.id}
                        onClick={() => setSelectedArtifact(artifact)}
                        className={`relative h-48 p-4 cursor-pointer group hover:shadow-lg transition-all duration-300 flex flex-col border ${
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
                        <h3 className={`text-sm font-normal tracking-tighter mb-2 line-clamp-2 ${isDark ? 'text-gray-100' : 'text-black'}`}>
                          {artifact.title}
                        </h3>

                        {/* AI Employee */}
                        <p className={`text-xs font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Created by: {artifact.createdBy}
                        </p>

                        {/* Content Preview */}
                        <p className={`text-xs font-normal tracking-tighter line-clamp-3 mb-auto ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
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
            >
              <div className="max-w-4xl mx-auto">
                {/* Back Button */}
                <button
                  onClick={() => setSelectedArtifact(null)}
                  className={`flex items-center gap-2 text-sm mb-6 font-normal tracking-tighter transition-colors ${
                    isDark ? 'text-gray-400 hover:text-gray-100' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Artifacts
                </button>

                {/* Artifact Header */}
                <div className="mb-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <span className={`inline-block text-xs px-2 py-1 font-normal tracking-tighter capitalize mb-3 border ${
                        isDark ? 'text-gray-400 border-[#3a3a3a] bg-[#252525]' : 'text-gray-600 border-gray-200 bg-white'
                      }`}>
                        {selectedArtifact.type}
                      </span>
                      <h1 className={`text-2xl font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        {selectedArtifact.title}
                      </h1>
                      <div className={`flex items-center gap-4 text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {selectedArtifact.createdBy}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(selectedArtifact.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <button className={`p-2 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'}`}>
                      <MoreHorizontal className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                    </button>
                  </div>
                </div>

                {/* Context Section */}
                <div className={`mb-8 p-4 border ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
                  <h2 className={`text-lg font-normal tracking-tighter mb-3 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    Context
                  </h2>
                  <div className="space-y-2 text-sm font-normal tracking-tighter">
                    {selectedArtifact.linkedContext.prompt && (
                      <div>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Prompt: </span>
                        <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>{selectedArtifact.linkedContext.prompt}</span>
                      </div>
                    )}
                    {selectedArtifact.conversationId && (
                      <div>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Conversation ID: </span>
                        <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>{selectedArtifact.conversationId}</span>
                      </div>
                    )}
                    {selectedArtifact.linkedContext.taskId && (
                      <div>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Task ID: </span>
                        <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>{selectedArtifact.linkedContext.taskId}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Section */}
                <div className="mb-8">
                  <h2 className={`text-lg font-normal tracking-tighter mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    Content
                  </h2>
                  <div className="prose prose-sm max-w-none">
                    <p className={`text-sm font-normal tracking-tight leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                      {selectedArtifact.content}
                    </p>
                  </div>
                </div>

                {/* Sources Used Section */}
                {selectedArtifact.sources.length > 0 && (
                  <div className="mb-8">
                    <h2 className={`text-lg font-normal tracking-tighter mb-3 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                      Sources Used
                    </h2>
                    <div className="space-y-2">
                      {selectedArtifact.sources.map((sourceId, index) => (
                        <div
                          key={index}
                          className={`p-3 border hover:shadow-md transition-shadow ${
                            isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                          }`}
                        >
                          <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            Source: {sourceId}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags Section */}
                {selectedArtifact.tags.length > 0 && (
                  <div>
                    <h2 className={`text-lg font-normal tracking-tighter mb-3 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                      Tags
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {selectedArtifact.tags.map((tag, index) => (
                        <span
                          key={index}
                          className={`px-2 py-1 text-xs font-normal tracking-tighter border ${
                            isDark ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' : 'bg-white text-gray-600 border-gray-200'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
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

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onCreateFolder={handleCreateFolder}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, type: null, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
        title={deleteModalState.type === 'folder' ? 'Delete Folder' : 'Delete Source'}
        description="This action cannot be undone."
        itemName={deleteModalState.name}
        confirmLabel="Delete"
      />
    </div>
  );
}
