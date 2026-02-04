"use client";

import { useEffect, useRef, useCallback } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    CloudUpload,
    Plus,
    ArrowUp,
    X,
    Loader,
    FileText,
    File,
    Image as ImageIcon,
    Archive,
    FileSpreadsheet,
    FileCode,
    FileAudio,
    FileVideo,
    Check,
    ChevronDown,
    FolderLock
} from "lucide-react";

/**
 * File type configuration with logos and fallback icons
 */
interface FileTypeConfig {
  logo?: string;
  icon?: React.ComponentType<{ className?: string }>;
  color: string;
  label: string;
}

const getFileTypeConfig = (filename: string): FileTypeConfig => {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  
  // Microsoft Office files - use local logos
  if (['doc', 'docx'].includes(ext)) {
    return { logo: '/Logos/microsoft-word.svg', color: 'text-blue-600', label: 'Word' };
  }
  if (['xls', 'xlsx'].includes(ext)) {
    return { logo: '/Logos/microsoft-excel.svg', color: 'text-green-600', label: 'Excel' };
  }
  if (['ppt', 'pptx'].includes(ext)) {
    return { logo: '/Logos/microsoft-powerpoint.svg', color: 'text-orange-600', label: 'PowerPoint' };
  }
  if (['one', 'onetoc2'].includes(ext)) {
    return { logo: '/Logos/microsoft-onenote.svg', color: 'text-purple-600', label: 'OneNote' };
  }
  
  // PDF - Adobe Acrobat logo (local)
  if (['pdf'].includes(ext)) {
    return { logo: '/Logos/adobe-acrobat.svg', color: 'text-red-500', label: 'PDF' };
  }
  
  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'].includes(ext)) {
    return { icon: ImageIcon, color: 'text-pink-500', label: 'Image' };
  }
  
  // Spreadsheets (non-Microsoft)
  if (['csv'].includes(ext)) {
    return { icon: FileSpreadsheet, color: 'text-green-500', label: 'CSV' };
  }
  
  // Code files
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'yaml', 'yml', 'md'].includes(ext)) {
    return { icon: FileCode, color: 'text-purple-500', label: 'Code' };
  }
  
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return { icon: Archive, color: 'text-amber-500', label: 'Archive' };
  }
  
  // Audio
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) {
    return { icon: FileAudio, color: 'text-cyan-500', label: 'Audio' };
  }
  
  // Video
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
    return { icon: FileVideo, color: 'text-indigo-500', label: 'Video' };
  }
  
  // Text files
  if (['txt', 'rtf'].includes(ext)) {
    return { icon: FileText, color: 'text-gray-500', label: 'Text' };
  }
  
  // Default
  return { icon: File, color: 'text-muted-foreground', label: 'File' };
};
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"
import { 
  useAgentsStore, 
  useFileManagement, 
  useThemeStore,
  useModelsStore,
  useVaultStore 
} from '@/stores';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from '../overlay/dotted-dialog';
import { Tooltip } from '../overlay/tooltip';
import { RichTextInput } from '../primitives/rich-text-input';
import type { ChatContext } from '@/stores/chat/types';
// Agent discovery removed from this component; agent services live in parent flows when needed

/** Message with optional context for API calls */
export interface ChatMessageWithContext {
    message: string;
    context?: ChatContext;
    model?: string;
}

interface AnimatedAIChatProps {
    compact?: boolean;
    /** Simple message callback (string only) - use onMessageWithContext for full context */
    onMessage?: (message: string) => void;
    /** Enhanced message callback with vault folders, sources, etc. */
    onMessageWithContext?: (data: ChatMessageWithContext) => void;
    placeholder?: string;
    defaultEmployeeId?: string;
    disabled?: boolean;
    typewriterText?: string;
    enableBusinessContext?: boolean;
    enableEnhancedIntegration?: boolean;
    showFileUpload?: boolean;
    hideEmployeeSelector?: boolean;
    /** When true, shows a streaming indicator in the input */
    isStreaming?: boolean;
    /** When true, shows a thinking indicator */
    isThinking?: boolean;
    /** Current thought being processed (shown as subtle hint) */
    currentThought?: string | null;
    /** When true, model menu opens upward instead of downward */
    menuOpensUp?: boolean;
}



export function AnimatedAIChat({ 
    compact = false, 
    onMessage,
    onMessageWithContext,
    placeholder: customPlaceholder,
    defaultEmployeeId,
    disabled = false,
    typewriterText,
    showFileUpload = false,
    hideEmployeeSelector = false,
    isStreaming = false,
    isThinking = false,
    currentThought = null,
    menuOpensUp = false,
}: AnimatedAIChatProps) {
    const [value, setValue] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);
    const [isTyping] = useState(false); // Reserved for loading state
    const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);
    const [selectedModel, setSelectedModel] = useState<string>('auto');
    const [showVaultDropdown, setShowVaultDropdown] = useState(false);
    const [selectedVaultFolders, setSelectedVaultFolders] = useState<Array<{ id: string; name: string; path: string; fileCount: number }>>([]);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const vaultDropdownRef = React.useRef<HTMLDivElement>(null);
    // Keep resolvedTheme for dynamic logo inversions only
    const { resolvedTheme } = useThemeStore();
    const isDark = resolvedTheme === 'dark';
    
    // Models from API
    const { models, fetchModels } = useModelsStore();
    
    // Vault folders for context selection
    const { folders: vaultFoldersMap, rootFolders, fetchFolders: fetchVaultFoldersFromStore, filesByFolder } = useVaultStore();
    
    // Transform vault folders to display format
    const vaultFolders: Array<{ id: string; name: string; path: string; fileCount: number }> = React.useMemo(() => {
        return rootFolders.map(folder => ({
            id: folder.folder_id,
            name: folder.name,
            path: folder.path || `/${folder.name}`,
            fileCount: folder.item_count || filesByFolder.get(folder.folder_id)?.length || 0,
        }));
    }, [rootFolders, filesByFolder]);
    
    // Fetch models on mount
    useEffect(() => {
        if (models.size === 0) {
            fetchModels().catch(err => console.warn('Failed to fetch models:', err));
        }
    }, [models.size, fetchModels]);
    
    // Fetch vault folders when dropdown opens
    const fetchVaultFolders = useCallback(() => {
        fetchVaultFoldersFromStore().catch(err => console.warn('Failed to fetch vault folders:', err));
    }, [fetchVaultFoldersFromStore]);

    // Fetch vault folders when dropdown opens
    useEffect(() => {
        if (showVaultDropdown) {
            fetchVaultFolders();
        }
    }, [showVaultDropdown, fetchVaultFolders]);

    // Close vault dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (vaultDropdownRef.current && !vaultDropdownRef.current.contains(event.target as Node)) {
                setShowVaultDropdown(false);
            }
        };
        if (showVaultDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showVaultDropdown]);

    // Provider logo mapping
    const getProviderLogo = (provider: string): { logo: string; logoDark?: string; invertInDark: boolean } => {
        const providerLower = provider.toLowerCase();
        switch (providerLower) {
            case 'anthropic':
                return { logo: '/Logos/claude-ai-icon.svg', invertInDark: false };
            case 'google':
                return { logo: '/Logos/gemini.svg', invertInDark: false };
            case 'openai':
                return { logo: '/Logos/OpenAI_light.svg', invertInDark: true };
            case 'grok':
            case 'xai':
                return { logo: '/Logos/Grok_light.svg', logoDark: '/Logos/grok-dark.svg', invertInDark: false };
            case 'mistral':
                return { logo: '/Logos/mistral.svg', invertInDark: false };
            case 'cohere':
                return { logo: '/Logos/cohere.svg', invertInDark: false };
            default:
                return { logo: '', invertInDark: false };
        }
    };

    // Transform API models to display format
    const aiModels: Array<{
        id: string;
        name: string;
        provider: string;
        logo: string;
        logoDark?: string;
        description: string;
        logoClass: string;
        invertInDark: boolean;
    }> = React.useMemo(() => {
        // Always include Auto option first
        const autoOption = {
            id: 'auto',
            name: 'Auto',
            provider: 'Cyrenza',
            logo: '',
            description: 'Automatically selects best model',
            logoClass: '',
            invertInDark: false
        };

        // Transform models from store
        const apiModels = Array.from(models.values())
            .filter(m => m.is_available && m.capabilities.includes('chat'))
            .map(model => {
                const logos = getProviderLogo(model.provider);
                return {
                    id: model.model_id,
                    name: model.display_name || model.name,
                    provider: model.provider.charAt(0).toUpperCase() + model.provider.slice(1),
                    logo: logos.logo,
                    logoDark: logos.logoDark,
                    description: model.description || `${model.context_window.toLocaleString()} context`,
                    logoClass: 'w-4 h-4',
                    invertInDark: logos.invertInDark
                };
            });

        return [autoOption, ...apiModels];
    }, [models]);

    const currentModel = aiModels.find(m => m.id === selectedModel) || aiModels[0];

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // (Agent discovery UI removed per request) - keep workspace ref for other features
    // workspace reference removed from this component
    // ==================== END PHASE 4 ====================
    
    const inputRef = useRef<HTMLDivElement>(null);

    // Ensure the input starts with a stable explicit height to avoid a sudden
    // layout jump when it receives focus for the first time. We set a small
    // initial height that matches the compact/default min-heights.
    useEffect(() => {
        const el = inputRef.current;
        if (el) {
            const initial = compact ? 24 : 28;
            // Only set if not already set by other logic
            if (!el.style.height) el.style.height = `${initial}px`;
        }
    }, [compact]);

    // Simple direct height adjustment function for contenteditable div
    const adjustInputHeight = useCallback((element: HTMLDivElement) => {
        element.style.height = 'auto';
        const scrollHeight = element.scrollHeight;
        const newHeight = Math.max(24, Math.min(scrollHeight + 2, 250)); // Slightly increased max height
        element.style.height = `${newHeight}px`;
    }, []);

    

    // Mock workspace files - in real app, this would come from workspace store
    const workspaceFiles: any[] = [];

    // Helper function to get file icon
    const getFileIcon = (type: string) => {
        if (type.includes('image')) return ImageIcon;
        if (type.includes('pdf')) return FileText;
        if (type.includes('spreadsheet') || type.includes('excel')) return FileSpreadsheet;
        if (type.includes('zip') || type.includes('archive')) return Archive;
        if (type.includes('word') || type.includes('document')) return FileText;
        return File;
    };

    // Helper function to format file size
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    // Helper function to format date
    const formatDate = (date: Date) => {
        const now = new Date();
        const diffTime = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };
    
    // Typewriter effect state (reserved for future use)
    const [isTypewriting, setIsTypewriting] = useState(false);
    const isRerunLoading = false; // Reserved for rerun loading state

    // AI Agent functionality
    const { agents, selectedAgentId } = useAgentsStore();
    const agentsList = Array.from(agents.values());
    const currentAgent = React.useMemo(() => {
        if (defaultEmployeeId) {
            return agents.get(defaultEmployeeId) || null;
        }
        if (selectedAgentId) {
            return agents.get(selectedAgentId) || null;
        }
        return agentsList.length > 0 ? agentsList[0] : null;
    }, [selectedAgentId, agents, agentsList, defaultEmployeeId]);
    
    // Debug logging
    React.useEffect(() => {
        console.log(' AI Agents loaded:', agentsList.length);
        console.log(' Current agent:', currentAgent?.name);
    }, [agentsList, currentAgent]);

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // Load available agents when current agent changes
    useEffect(() => {
        // Agent discovery removed - no-op
    }, [currentAgent]);

    // Agent execution removed - functionality moved to parent components when needed
    // ==================== END PHASE 4 ====================
    
    // File management for handling uploaded files
    const { uploadFile } = useFileManagement();

    // Typewriter effect function (reserved for future use)
    const typewriterEffect = useCallback(async (text: string, speed: number = 50) => {
        setIsTypewriting(true);
        setValue("");
        
        for (let i = 0; i <= text.length; i++) {
            const currentText = text.slice(0, i);
            setValue(currentText);
            if (inputRef.current) {
                adjustInputHeight(inputRef.current);
            }
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        
        setIsTypewriting(false);
    }, [adjustInputHeight]);
    
    // Suppress unused warning for typewriter (reserved for future)
    void typewriterEffect;

    // Rerun state handling removed - handled directly in chatStore streaming
    // The old rerun functionality (typewriter effect → create task → navigate)
    // is now replaced with: user edits message → chatStore.editMessage() → re-streams

    // Adjust height whenever value or typewriter text changes
    useEffect(() => {
        const input = inputRef.current;
        if (input) {
            adjustInputHeight(input);
        }
    }, [value, typewriterText, adjustInputHeight]);

    const sendActive = !disabled && !isStreaming && value.trim() && !isTypewriting && !isRerunLoading;
    
    // Dynamic placeholder based on streaming state
    const dynamicPlaceholder = isStreaming 
        ? (isThinking && currentThought ? `Thinking: ${currentThought.slice(0, 50)}...` : 'AI is responding...')
        : customPlaceholder || "Ask your AI employee...";

    // Command palette removed from this component

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const employeeButton = document.querySelector('[data-employee-button]');

            // Close employee menu when clicking outside
            if (showEmployeeMenu && 
                !employeeButton?.contains(target) &&
                !(target as Element)?.closest('[data-employee-menu]')) {
                setShowEmployeeMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showEmployeeMenu]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        // Simplified: no command palette handling in this component.
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) {
                handleSendMessage();
            }
        }
    };

    const handleSendMessage = async () => {
        if (!value.trim()) return;

        // Build context from selected vault folders
        const context: ChatContext | undefined = selectedVaultFolders.length > 0 
            ? { vault_folder_paths: selectedVaultFolders.map(f => f.path) }
            : undefined;

        // Prefer enhanced callback with context
        if (onMessageWithContext) {
            console.log('📤 Passing message with context to parent:', value.trim(), context);
            onMessageWithContext({
                message: value.trim(),
                context,
                model: selectedModel !== 'auto' ? selectedModel : undefined,
            });
            setValue("");
            setAttachments([]);
            setSelectedVaultFolders([]);
            if (inputRef.current) {
                inputRef.current.style.height = '28px';
            }
            return;
        }

        // Fallback to simple callback if provided
        if (onMessage) {
            console.log('📤 Passing message to parent component:', value.trim());
            onMessage(value.trim());
            setValue("");
            setAttachments([]);
            setSelectedVaultFolders([]);
            if (inputRef.current) {
                inputRef.current.style.height = '28px';
            }
            return;
        }

        // If no callback provided, just clear the input
        console.warn('⚠️ No onMessage callback provided');
        setValue("");
        setAttachments([]);
        setSelectedVaultFolders([]);
        if (inputRef.current) {
            inputRef.current.style.height = '28px';
        }
    };

    const handleAttachFile = () => {
        setIsFileUploadOpen(true);
    };

    const handleFileSelect = async (files: File[]) => {
        setSelectedFiles(files);
        
        // Add files to attachments immediately (upload to vault in background if available)
        const fileNames = files.map(file => file.name);
        setAttachments(prev => [...prev, ...fileNames]);
        setIsFileUploadOpen(false);
        
        // Attempt background upload to vault (non-blocking)
        files.forEach(async (file) => {
            try {
                await uploadFile({ file, folder_id: 'chat-uploads' });
                console.log(`📚 File ${file.name} uploaded to vault`);
            } catch {
                // Silently handle upload failures - file is still attached locally
            }
        });
    };

    const handleRemoveFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };


    
    // command suggestion helper removed

    return (
        <div className={cn("w-full relative overscroll-none", compact ? "max-w-xl mx-auto" : "max-w-2xl mx-auto")}>
            <motion.div 
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
            >
                <motion.div 
                    className={cn(
                        "relative rounded-lg border shadow-sm flex flex-col justify-end min-h-[60px] overscroll-none backdrop-blur-xl",
                        "bg-muted/90 border-neutral-200 dark:border-neutral-600",
                        compact ? "max-h-[320px]" : "max-h-[360px]"
                    )}
                    initial={{ scale: 0.98 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                >

                        {/* File Attachments - moved to top */}
                        <AnimatePresence>
                            {attachments.length > 0 && (
                                <motion.div 
                                    className={cn("flex gap-1.5 flex-wrap", compact ? "px-2 pt-2 pb-1" : "px-3 pt-3 pb-2")}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                >
                                    {attachments.map((file, index) => {
                                        const config = getFileTypeConfig(file);
                                        const FallbackIcon = config.icon || File;
                                        return (
                                            <motion.div
                                                key={index}
                                                className={cn(
                                                    "inline-flex items-center gap-1.5 px-2 py-1 rounded border max-w-[160px]",
                                                    "bg-card text-foreground border-border hover:bg-accent/50 transition-colors"
                                                )}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                            >
                                                {/* File type logo or icon */}
                                                {config.logo ? (
                                                    <img 
                                                        src={config.logo} 
                                                        alt={config.label}
                                                        className="w-4 h-4 flex-shrink-0 object-contain"
                                                    />
                                                ) : (
                                                    <FallbackIcon className={cn("w-4 h-4 flex-shrink-0", config.color)} />
                                                )}
                                                <Tooltip content={file} position={menuOpensUp ? "bottom" : "top"}>
                                                    <span 
                                                        className="font-normal truncate min-w-0 text-xs tracking-tighter leading-none"
                                                    >
                                                        {(() => {
                                                            if (file.length <= 15) return file;
                                                            const lastDotIndex = file.lastIndexOf('.');
                                                            const extension = lastDotIndex > 0 ? file.substring(lastDotIndex) : '';
                                                            const nameWithoutExt = lastDotIndex > 0 ? file.substring(0, lastDotIndex) : file;
                                                            const availableLength = 15 - extension.length - 3;
                                                            return availableLength > 0 
                                                                ? `${nameWithoutExt.substring(0, availableLength)}...${extension}`
                                                                : `${file.substring(0, 12)}...`;
                                                        })()}
                                                    </span>
                                                </Tooltip>
                                                <button 
                                                    onClick={() => removeAttachment(index)}
                                                    className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0 ml-auto"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </motion.div>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className={cn("p-0.5", attachments.length > 0 ? "pt-0" : "")}>
                            <div className="flex items-center gap-0.5">
                                <RichTextInput
                                    ref={inputRef}
                                    value={typewriterText !== undefined ? typewriterText : value}
                                    onChange={(newValue) => {
                                        if (!isTypewriting && typewriterText === undefined) {
                                            setValue(newValue);
                                        }
                                    }}
                                    onKeyDown={handleKeyDown}
                                    placeholder={
                                        typewriterText !== undefined ? "" : (
                                            isStreaming ? dynamicPlaceholder : (
                                                customPlaceholder || (
                                                    isTypewriting ? "Rerunning task..." :
                                                    isRerunLoading ? "Processing..." :
                                                    currentAgent ? "Ask Cy anything..." : "How can we help today?"
                                                )
                                            )
                                        )
                                    }
                                    disabled={disabled || isStreaming || isTypewriting || isRerunLoading}
                                    containerClassName="flex-1"
                                    className={cn(
                                        "w-full",
                                        compact ? "px-2 py-1 text-sm" : "px-3 py-2 text-sm",
                                        "bg-transparent",
                                        "border-none",
                                        "!text-foreground",
                                        compact ? "min-h-[24px]" : "min-h-[28px]",
                                        (disabled || isTypewriting || isRerunLoading) && "cursor-not-allowed opacity-50"
                                    )}
                                    minHeight={compact ? "24px" : "28px"}
                                    showRing={false}
                                />
                            </div>
                        </div>

                        <div className={cn("flex items-center justify-between gap-3", compact ? "p-2" : "p-2.5")}>
                            <div className="flex items-center gap-2.5">
                                {(!compact || showFileUpload) && (
                                    <>
                                        <Tooltip content="Attach file" position="top-start">
                                            <motion.button
                                                type="button"
                                                onClick={disabled ? undefined : handleAttachFile}
                                                whileTap={disabled ? {} : { scale: 0.94 }}
                                                className={cn(
                                                    "p-1 rounded transition-colors relative group flex items-center justify-center",
                                                    disabled 
                                                        ? "text-muted-foreground cursor-default"
                                                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                                )}
                                            >
                                                <Plus className="w-4 h-4 stroke-current fill-none" />
                                            </motion.button>
                                        </Tooltip>

                                        {/* Vault Reference Dropdown */}
                                        <div className="relative" ref={vaultDropdownRef}>
                                            <motion.button
                                                type="button"
                                                onClick={disabled ? undefined : (e) => {
                                                    e.stopPropagation();
                                                    setShowVaultDropdown(prev => !prev);
                                                }}
                                                whileTap={disabled ? {} : { scale: 0.94 }}
                                                disabled={disabled}
                                                className={cn(
                                                    "flex items-center gap-1.5 px-2 py-1 text-sm rounded transition-colors",
                                                    disabled 
                                                        ? "text-muted-foreground cursor-not-allowed"
                                                        : showVaultDropdown
                                                            ? "bg-accent text-foreground"
                                                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                                )}
                                            >
                                                <FolderLock className="w-4 h-4" />
                                                <span className="font-normal tracking-tighter text-xs">
                                                    {selectedVaultFolders.length > 0 ? `Vault (${selectedVaultFolders.length})` : "From Vault"}
                                                </span>
                                                <ChevronDown className={cn(
                                                    "w-3 h-3 transition-transform duration-200",
                                                    !disabled && showVaultDropdown && "rotate-180"
                                                )} />
                                            </motion.button>

                                            {/* Vault Folders Dropdown Menu */}
                                            <AnimatePresence>
                                                {showVaultDropdown && !disabled && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                        transition={{ duration: 0.15 }}
                                                        className={cn(
                                                            "absolute left-0 w-64 backdrop-blur-xl z-[100] shadow-lg border overflow-hidden rounded-lg",
                                                            menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
                                                            "bg-popover border-border"
                                                        )}
                                                    >
                                                        <div className="py-1 max-h-64 overflow-y-auto scrollbar-hide bg-popover">
                                                            {vaultFolders.length === 0 ? (
                                                                <div className="text-center py-6 px-3 text-muted-foreground">
                                                                    <FolderLock className="w-6 h-6 mx-auto mb-2 opacity-50" />
                                                                    <p className="text-xs font-normal tracking-tighter">No folders in Vault</p>
                                                                </div>
                                                            ) : (
                                                                vaultFolders.map((folder, index) => {
                                                                    const isSelected = selectedVaultFolders.some(sf => sf.id === folder.id);
                                                                    return (
                                                                        <motion.div
                                                                            key={folder.id}
                                                                            className={cn(
                                                                                "flex items-center gap-2.5 mx-1.5 px-2 py-1 text-xs transition-all cursor-pointer font-normal tracking-tighter rounded-lg",
                                                                                isSelected
                                                                                    ? "bg-accent text-foreground"
                                                                                    : "text-foreground hover:bg-accent"
                                                                            )}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                // Toggle folder selection and add reference immediately
                                                                                if (!isSelected) {
                                                                                    setSelectedVaultFolders(prev => [...prev, { 
                                                                                        id: folder.id, 
                                                                                        name: folder.name, 
                                                                                        path: folder.path,
                                                                                        fileCount: folder.fileCount || 0 
                                                                                    }]);
                                                                                    setValue(prev => prev ? `${prev} @[Vault:${folder.path}]` : `@[Vault:${folder.path}]`);
                                                                                } else {
                                                                                    setSelectedVaultFolders(prev => prev.filter(sf => sf.id !== folder.id));
                                                                                    setValue(prev => prev.replace(` @[Vault:${folder.path}]`, '').replace(`@[Vault:${folder.path}]`, '').trim());
                                                                                }
                                                                            }}
                                                                            initial={{ opacity: 0 }}
                                                                            animate={{ opacity: 1 }}
                                                                            transition={{ delay: index * 0.015 }}
                                                                        >
                                                                            <FolderLock className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                                                                            <span className="flex-1 min-w-0 font-normal tracking-tighter truncate">{folder.name}</span>
                                                                            <span className="text-[10px] flex-shrink-0 text-muted-foreground">
                                                                                {folder.fileCount || 0}
                                                                            </span>
                                                                            {isSelected && (
                                                                                <Check className="w-3 h-3 flex-shrink-0 text-foreground" />
                                                                            )}
                                                                        </motion.div>
                                                                    );
                                                                })
                                                            )}
                                                        </div>
                                                        {selectedVaultFolders.length > 0 && (
                                                            <div className="px-3 py-2 border-t border-border">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        // Clear all references
                                                                        selectedVaultFolders.forEach(folder => {
                                                                            setValue(prev => prev.replace(` @[Vault:${folder.path}]`, '').replace(`@[Vault:${folder.path}]`, '').trim());
                                                                        });
                                                                        setSelectedVaultFolders([]);
                                                                    }}
                                                                    className="text-xs font-normal tracking-tighter text-muted-foreground hover:text-foreground"
                                                                >
                                                                    Clear all ({selectedVaultFolders.length})
                                                                </button>
                                                            </div>
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>

                                        {/* Commands removed */}
                                    </>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                                {(!compact || showFileUpload) && !hideEmployeeSelector && (
                                    /* Model Selector as Mini Dropdown */
                                    <div className="relative">
                                        <motion.button
                                            type="button"
                                            data-employee-button
                                            onClick={(e) => {
                                                if (!disabled) {
                                                    e.stopPropagation();
                                                    setShowEmployeeMenu(prev => !prev);
                                                }
                                            }}
                                            whileTap={disabled ? {} : { scale: 0.94 }}
                                            disabled={disabled}
                                            className={cn(
                                                "flex items-center gap-1.5 px-2 py-1 text-sm rounded transition-colors",
                                                disabled 
                                                    ? "text-muted-foreground cursor-not-allowed" 
                                                    : showEmployeeMenu 
                                                        ? "bg-accent text-foreground"
                                                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                            )}
                                        >
                                            {/* Only show model logo in the button */}
                                            <div className="flex items-center flex-shrink-0">
                                                {currentModel.id === 'auto' ? (
                                                    <span className="text-xs font-medium text-muted-foreground">✦</span>
                                                ) : currentModel.logo ? (
                                                    <img 
                                                        src={isDark && currentModel.logoDark ? currentModel.logoDark : currentModel.logo} 
                                                        alt={currentModel.provider}
                                                        className={cn("w-4 h-4 object-contain", isDark && currentModel.invertInDark && !currentModel.logoDark && "invert")}
                                                    />
                                                ) : null}
                                            </div>
                                            <span className="font-normal tracking-tighter text-xs">
                                                {currentModel.name}
                                            </span>
                                            <ChevronDown className={cn(
                                                "w-3 h-3 transition-transform duration-200",
                                                !disabled && showEmployeeMenu && "rotate-180"
                                            )} />
                                        </motion.button>

                                        <AnimatePresence>
                                            {showEmployeeMenu && !disabled && (
                                                <motion.div 
                                                    data-employee-menu
                                                    className={cn(
                                                        "absolute right-0 w-64 backdrop-blur-xl z-[100] shadow-lg border overflow-hidden rounded-lg",
                                                        menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
                                                        "bg-popover border-border"
                                                    )}
                                                    initial={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                    transition={{ duration: 0.15 }}
                                                >
                                                    <div className="py-1 max-h-[300px] overflow-y-auto scrollbar-hide bg-popover">
                                                        {aiModels.map((model, index) => (
                                                            <motion.div
                                                                key={model.id}
                                                                className={cn(
                                                                    "flex items-center gap-2.5 mx-1.5 px-2 py-1 text-xs transition-all cursor-pointer font-normal tracking-tighter rounded-lg",
                                                                    selectedModel === model.id
                                                                        ? "bg-accent text-foreground"
                                                                        : "text-foreground hover:bg-accent"
                                                                )}
                                                                onClick={() => {
                                                                    setSelectedModel(model.id);
                                                                    setShowEmployeeMenu(false);
                                                                }}
                                                                initial={{ opacity: 0 }}
                                                                animate={{ opacity: 1 }}
                                                                transition={{ delay: index * 0.015 }}
                                                            >
                                                                {/* Cyrenza logo on top-left, model logo below-right */}
                                                                <div className="flex items-center flex-shrink-0">
                                                                    {model.id === 'auto' ? (
                                                                        <span className="text-sm font-medium text-muted-foreground">✦</span>
                                                                    ) : model.logo ? (
                                                                        <div className="relative w-11 h-9">
                                                                            <img 
                                                                                src="/cyrenza-logo.svg" 
                                                                                alt="Cyrenza"
                                                                                className="w-8 h-8 object-contain absolute top-0 left-0 dark:invert"
                                                                            />
                                                                            <img 
                                                                                src={isDark && model.logoDark ? model.logoDark : model.logo} 
                                                                                alt={model.provider}
                                                                                className={cn("w-5 h-5 object-contain absolute bottom-0 right-0", isDark && model.invertInDark && !model.logoDark && "invert")}
                                                                            />
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-normal tracking-tighter truncate">{model.name}</div>
                                                                    <div className="text-xs truncate text-muted-foreground">{model.description}</div>
                                                                </div>
                                                                {selectedModel === model.id && (
                                                                    <Check className="w-3 h-3 flex-shrink-0 text-foreground" />
                                                                )}
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}

                                {/* Browse AI Employees button removed */}
                                
                                <motion.button
                                    type="button"
                                    onClick={handleSendMessage}
                                    whileHover={disabled ? {} : { scale: 1.01 }}
                                    whileTap={disabled ? {} : { scale: 0.98 }}
                                    disabled={disabled || isTyping || isTypewriting || isRerunLoading || !value.trim()}
                                    className={cn(
                                        "rounded-lg text-sm font-normal tracking-tighter transition-all",
                                        "flex items-center justify-center",
                                        compact ? "p-2" : "p-2.5",
                                        sendActive ? "text-gray-900 hover:bg-gray-100" : "text-gray-400"
                                    )}
                                >
                                    {(isTyping || isRerunLoading) ? (
                                        <Loader className="w-4 h-4 animate-[spin_2s_linear_infinite]" />
                                    ) : (
                                        <div className={cn("w-7 h-7 rounded-full flex items-center justify-center shadow-sm border",
                                            sendActive 
                                                ? "bg-foreground text-background border-transparent"
                                                : "bg-muted text-muted-foreground border-border"
                                        )}
                                        >
                                            <ArrowUp className="w-4 h-4 stroke-current" />
                                        </div>
                                    )}
                                </motion.button>
                            </div>
                        </div>
                </motion.div>
            </motion.div>

            <AnimatePresence>
                {isTyping && (
                    <motion.div 
                        className="fixed bottom-8 left-1/2 transform -translate-x-1/2 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm border bg-popover border-border"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-muted">
                                <span className="text-xs font-medium text-foreground">AI</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>Processing</span>
                                <TypingDots />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* File Upload Modal */}
            <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden border-0 backdrop-blur-sm flex flex-col bg-popover">
                    <DialogHeader className="pb-2 flex-shrink-0">
                        <DialogTitle className="sr-only">File Manager</DialogTitle>
                        <DialogDescription className="sr-only">
                            Upload files or select from workspace to attach to your message
                        </DialogDescription>
                    </DialogHeader>

                    {/* Compact Header */}
                    <div className="flex items-start gap-4 pb-3 border-b flex-shrink-0 border-border">
                        <div className="flex-1">
                            <h2 className="text-lg font-normal tracking-tighter text-foreground">File Manager</h2>
                            <p className="text-sm font-normal tracking-tighter text-muted-foreground">Upload new files or select from workspace</p>
                        </div>
                    </div>

                    <div className="space-y-4 overflow-y-auto flex-1 min-h-0">
                        {/* Upload Section */}
                        <div>
                            <h3 className="text-sm font-normal tracking-tighter mb-2 text-foreground">Upload New Files</h3>
                            <div 
                                className="border border-dashed p-4 text-center transition-all duration-200 cursor-pointer group border-border hover:border-muted-foreground hover:bg-accent"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="flex flex-col items-center space-y-2">
                                    <div className="p-2 rounded-full transition-colors bg-muted group-hover:bg-accent">
                                        <CloudUpload className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-normal tracking-tighter text-foreground">Drop files or click to upload</p>
                                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">PDF, DOC, TXT, Images up to 10MB</p>
                                    </div>
                                </div>
                            </div>
                            
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                className="hidden"
                                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
                                onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    handleFileSelect(files);
                                }}
                            />

                            {selectedFiles.length > 0 && (
                                <div className="mt-3 space-y-1">
                                    {selectedFiles.map((file: File, index: number) => (
                                        <div key={index} className="flex items-center justify-between p-2 rounded-lg group bg-muted">
                                            <div className="flex items-center space-x-2">
                                                <FileText className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                    <p className="text-sm font-normal tracking-tighter text-foreground">{file.name}</p>
                                                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">{formatFileSize(file.size)} • New upload</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleRemoveFile(index)}
                                                className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Workspace Files Section */}
                        <div>
                            <h3 className="text-sm font-normal tracking-tighter mb-2 text-foreground">Workspace Files</h3>
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                                {workspaceFiles.map((file) => {
                                    const IconComponent = getFileIcon(file.type);
                                    return (
                                        <div key={file.id} className="flex items-center justify-between p-2 rounded-lg cursor-pointer group hover:bg-accent">
                                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                                                <IconComponent className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-normal tracking-tighter truncate text-foreground">{file.name}</p>
                                                    <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                                                        {formatFileSize(file.size)} • {formatDate(file.uploadedAt)} • {file.uploadedBy}
                                                    </p>
                                                </div>
                                            </div>
                                            <button className="p-1 opacity-0 group-hover:opacity-100 transition-all text-muted-foreground hover:text-foreground">
                                                <Plus className="h-3 w-3" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Compact Action Buttons */}
                    <div className="flex justify-end space-x-2 pt-3 border-t flex-shrink-0 mt-4 border-border">
                        <button
                            onClick={() => setIsFileUploadOpen(false)}
                            className="px-3 py-1 text-xs font-normal tracking-tighter transition-colors border text-foreground bg-muted border-border hover:bg-accent"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                // Handle file upload
                                setIsFileUploadOpen(false);
                            }}
                            disabled={selectedFiles.length === 0}
                            className="px-3 py-1 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:bg-foreground/90"
                        >
                            Attach {selectedFiles.length > 0 ? `${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}` : 'Files'}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Agent Discovery removed */}

            {/* Execution Status Display */}
            {/* Execution status UI removed with agent discovery */}

        </div>
    );
}

function TypingDots() {
    return (
        <div className="flex items-center ml-1">
            {[1, 2, 3].map((dot) => (
                <motion.div
                    key={dot}
                    className="w-1.5 h-1.5 bg-white/90 rounded-full mx-0.5"
                    initial={{ opacity: 0.3 }}
                    animate={{ 
                        opacity: [0.3, 0.9, 0.3],
                        scale: [0.85, 1.1, 0.85]
                    }}
                    transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: dot * 0.15,
                        ease: "easeInOut",
                    }}
                    style={{
                        boxShadow: "0 0 4px rgba(255, 255, 255, 0.3)"
                    }}
                />
            ))}
        </div>
    );
}

const rippleKeyframes = `
@keyframes ripple {
  0% { transform: scale(0.5); opacity: 0.6; }
  100% { transform: scale(2); opacity: 0; }
}
`;

const scrollbarHideStyles = `
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
`;

if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.innerHTML = rippleKeyframes + scrollbarHideStyles;
    document.head.appendChild(style);
}
