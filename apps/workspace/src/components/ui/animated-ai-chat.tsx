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
    Image,
    Archive,
    FileSpreadsheet,
    Check,
    ChevronDown,
    FolderLock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"
import { 
  useAIEmployeesStore, 
  useWorkspace, 
  useFileManagement, 
  useThemeStore, 
  useRecordsStore 
} from '@/stores';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dotted-dialog';
// Agent discovery removed from this component; agent services live in parent flows when needed

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, containerClassName, showRing = true, ...props }, ref) => {
    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
                <textarea
                    className={cn(
                        "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
                        "font-normal tracking-tighter",
                        "placeholder:text-muted-foreground",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        showRing ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" : "",
                        className
                    )}
                    ref={ref}
                    {...props}
                />

                {/* Use a CSS focus ring instead of an absolutely-positioned animated element
                        to avoid layout shifts/jumps when the textarea receives focus. */}
                {/* The focus ring is handled via the textarea's focus-visible styles. */}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

interface AnimatedAIChatProps {
    compact?: boolean;
    onMessage?: (message: string) => void;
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
    const [isTyping, setIsTyping] = useState(false);
    const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);
    const [selectedModel, setSelectedModel] = useState<string>('auto');
    const [showVaultDropdown, setShowVaultDropdown] = useState(false);
    const [selectedVaultFolders, setSelectedVaultFolders] = useState<Array<{ id: string; name: string; fileCount: number }>>([]);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const vaultDropdownRef = React.useRef<HTMLDivElement>(null);
    const { resolvedTheme } = useThemeStore();
    const isDark = resolvedTheme === 'dark';
    const { vaultFolders, fetchVaultFolders } = useRecordsStore();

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

    // Available AI models
    const aiModels: Array<{
        id: string;
        name: string;
        provider: string;
        logo: string;
        logoDark?: string;
        description: string;
        logoClass: string;
        invertInDark: boolean;
    }> = [
        { 
            id: 'auto', 
            name: 'Auto', 
            provider: 'Cyrenza',
            logo: '',
            description: 'Automatically selects best model',
            logoClass: '',
            invertInDark: false
        },
        // Claude models
        { 
            id: 'claude-opus-4.5', 
            name: 'Claude Opus 4.5', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Most powerful reasoning',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'claude-sonnet-4.5', 
            name: 'Claude Sonnet 4.5', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Best balance of speed & intelligence',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'claude-haiku-4', 
            name: 'Claude Haiku 4.x', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Fastest responses',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'claude-opus-4.1', 
            name: 'Claude Opus 4.1', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Advanced reasoning',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'claude-sonnet-3.7', 
            name: 'Claude Sonnet 3.7', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Previous generation',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'claude-haiku-3.5', 
            name: 'Claude Haiku 3.5', 
            provider: 'Anthropic',
            logo: '/Logos/claude-ai-icon.svg',
            description: 'Fast & efficient',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        // Gemini 3 models
        { 
            id: 'gemini-3-pro', 
            name: 'Gemini 3 Pro', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Most intelligent, best multimodal & agentic',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-3-pro-preview', 
            name: 'Gemini 3 Pro Preview', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Preview access',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-3-flash', 
            name: 'Gemini 3 Flash', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Balanced speed + frontier intelligence',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-3-flash-preview', 
            name: 'Gemini 3 Flash Preview', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Preview access',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        // Gemini 2.5 models
        { 
            id: 'gemini-2.5-pro', 
            name: 'Gemini 2.5 Pro', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Advanced thinking/reasoning',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-2.5-flash', 
            name: 'Gemini 2.5 Flash', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Best price-performance',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-2.5-flash-lite', 
            name: 'Gemini 2.5 Flash-Lite', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Ultra fast, cost-efficient',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        // Gemini 2.0 models
        { 
            id: 'gemini-2.0-flash', 
            name: 'Gemini 2.0 Flash', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: '1M context workhorse',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'gemini-2.0-flash-lite', 
            name: 'Gemini 2.0 Flash-Lite', 
            provider: 'Google',
            logo: '/Logos/gemini.svg',
            description: 'Fast 1M context',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        // OpenAI models
        { 
            id: 'gpt-4o', 
            name: 'GPT-4o', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'Default - best quality/speed balance',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        { 
            id: 'gpt-4o-mini', 
            name: 'GPT-4o Mini', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'Fast, cheaper',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        { 
            id: 'gpt-4-turbo', 
            name: 'GPT-4 Turbo', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'High capability',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        { 
            id: 'gpt-4', 
            name: 'GPT-4', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'Original GPT-4',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        { 
            id: 'o1', 
            name: 'o1', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'Reasoning model',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        { 
            id: 'o1-mini', 
            name: 'o1 Mini', 
            provider: 'OpenAI',
            logo: '/Logos/OpenAI_light.svg',
            description: 'Lighter reasoning',
            logoClass: 'w-4 h-4',
            invertInDark: true
        },
        // Grok models
        { 
            id: 'grok-3', 
            name: 'Grok 3', 
            provider: 'xAI',
            logo: '/Logos/Grok_light.svg',
            logoDark: '/Logos/grok-dark.svg',
            description: 'Latest flagship',
            logoClass: 'w-4 h-4',
            invertInDark: false
        },
        { 
            id: 'grok-2', 
            name: 'Grok 2', 
            provider: 'xAI',
            logo: '/Logos/Grok_light.svg',
            logoDark: '/Logos/grok-dark.svg',
            description: 'Previous version',
            logoClass: 'w-4 h-4',
            invertInDark: false
        }
    ];

    const currentModel = aiModels.find(m => m.id === selectedModel) || aiModels[0];

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // (Agent discovery UI removed per request) - keep workspace ref for other features
    // workspace reference removed from this component
    // ==================== END PHASE 4 ====================
    
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Ensure the textarea starts with a stable explicit height to avoid a sudden
    // layout jump when it receives focus for the first time. We set a small
    // initial height that matches the compact/default min-heights used in the
    // usage of the Textarea component.
    useEffect(() => {
        const el = textareaRef.current;
        if (el) {
            const initial = compact ? 24 : 28;
            // Only set if not already set by other logic
            if (!el.style.height) el.style.height = `${initial}px`;
        }
    }, [compact]);

    // Simple direct height adjustment function
    const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        const newHeight = Math.max(24, Math.min(scrollHeight + 2, 250)); // Slightly increased max height
        textarea.style.height = `${newHeight}px`;
    }, []);

    

    // Mock workspace files - in real app, this would come from workspace store
    const workspaceFiles: any[] = [];

    // Helper function to get file icon
    const getFileIcon = (type: string) => {
        if (type.includes('image')) return Image;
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
    
    // Typewriter effect state for rerun
    const [isTypewriting, setIsTypewriting] = useState(false);
    const [isRerunLoading, setIsRerunLoading] = useState(false);

    // AI Employee functionality
    const { employees, selectedEmployee, selectEmployee } = useAIEmployeesStore();
    const currentEmployee = React.useMemo(() => {
        if (defaultEmployeeId) {
            return employees.find(emp => emp.id === defaultEmployeeId) || null;
        }
        return selectedEmployee || (employees.length > 0 ? employees[0] : null);
    }, [selectedEmployee, employees, defaultEmployeeId]);
    
    // Debug logging
    React.useEffect(() => {
        console.log(' AI Employees loaded:', employees.length);
        console.log(' Current employee:', currentEmployee?.name);
    }, [employees, currentEmployee]);

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // Load available agents when current employee changes
    useEffect(() => {
        // Agent discovery removed - no-op
    }, [currentEmployee]);

    // Agent execution removed - functionality moved to parent components when needed
    // ==================== END PHASE 4 ====================
    
    // Workspace functionality for task creation and rerun
    const { createTaskFromChat, navigateToTaskView, rerunState, clearRerunState } = useWorkspace();
    
    // File management for handling uploaded files
    const { uploadFile } = useFileManagement();

    // Typewriter effect function
    const typewriterEffect = useCallback(async (text: string, speed: number = 50) => {
        setIsTypewriting(true);
        setValue("");
        
        for (let i = 0; i <= text.length; i++) {
            const currentText = text.slice(0, i);
            setValue(currentText);
            if (textareaRef.current) {
                adjustTextareaHeight(textareaRef.current);
            }
            await new Promise(resolve => setTimeout(resolve, speed));
        }
        
        setIsTypewriting(false);
    }, [adjustTextareaHeight]);

    // Handle rerun state with typewriter effect
    useEffect(() => {
        if (rerunState?.isRerunning && rerunState.originalPrompt) {
            console.log(' Starting rerun typewriter effect for prompt:', rerunState.originalPrompt);
            
            // Set the AI employee if specified (but don't navigate to their page)
            if (rerunState.employeeId) {
                const employee = employees.find(e => e.id === rerunState.employeeId);
                if (employee) {
                    console.log(' Selecting AI employee for rerun:', employee.name);
                    selectEmployee(employee);
                }
            }
            
            // Set attachments if any
            if (rerunState.attachments) {
                setAttachments(rerunState.attachments);
            }
            
            // Start typewriter effect
            const runTypewriterSequence = async () => {
                await typewriterEffect(rerunState.originalPrompt, 30); // 30ms between characters
                
                // Show loading state for 2 seconds
                console.log('⏳ Starting loading state...');
                setIsRerunLoading(true);
                await new Promise(resolve => setTimeout(resolve, 2000));
                
                // Create task and navigate
                console.log('🔨 Creating task and navigating...');
                setIsRerunLoading(false);
                
                try {
                    const task = createTaskFromChat(
                        rerunState.originalPrompt,
                        rerunState.employeeId || '',
                        rerunState.attachments || []
                    );
                    
                    // Clear the input and rerun state
                    setValue("");
                    if (textareaRef.current) {
                        textareaRef.current.style.height = '28px';
                    }
                    clearRerunState();
                    
                    navigateToTaskView(task.id);
                } catch (error) {
                    console.error(' Failed to create task during rerun:', error);
                    setIsRerunLoading(false);
                    clearRerunState();
                }
            };
            
            runTypewriterSequence();
        }
    }, [rerunState, employees, selectEmployee, createTaskFromChat, navigateToTaskView, clearRerunState]);

    // Adjust height whenever value or typewriter text changes
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            adjustTextareaHeight(textarea);
        }
    }, [value, typewriterText, adjustTextareaHeight]);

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

        // ✅ PRODUCTION-READY: Always use callback if provided
        // Parent component (Home.tsx) handles all backend integration
        if (onMessage) {
            console.log('� Passing message to parent component:', value.trim());
            onMessage(value.trim());
            setValue("");
            setAttachments([]);
            if (textareaRef.current) {
                textareaRef.current.style.height = '28px';
            }
            return;
        }

        // ⚠️ FALLBACK: Only used if no callback provided (legacy components)
        console.warn('⚠️ No onMessage callback provided - using legacy task creation');
        console.warn('💡 Update parent component to provide onMessage callback');

        try {
            setIsTyping(true);
            
            const task = createTaskFromChat(
                value.trim(), 
                currentEmployee?.id || '',
                attachments
            );
            
            console.log('🎯 Legacy task created with ID:', task.id);
            
            // Clear the input
            setValue("");
            setAttachments([]);
            if (textareaRef.current) {
                textareaRef.current.style.height = '28px';
            }
            
            navigateToTaskView(task.id);
            setIsTyping(false);
        } catch (error) {
            console.error('❌ Failed to create task:', error);
            setIsTyping(false);
        }
    };

    const handleAttachFile = () => {
        setIsFileUploadOpen(true);
    };

    const handleFileSelect = async (files: File[]) => {
        setSelectedFiles(files);
        
        // Upload files to file management system (which now auto-stores in Resources/Wiki)
        const uploadPromises = files.map(async (file) => {
            try {
                await uploadFile(file);
                
                console.log(`📚 File ${file.name} uploaded and automatically stored in Resources/Wiki`);
                
                return file.name;
            } catch (error) {
                console.error('Failed to upload file:', file.name, error);
                return file.name; // Fallback to filename
            }
        });
        
        const fileNames = await Promise.all(uploadPromises);
        setAttachments(prev => [...prev, ...fileNames]);
        setIsFileUploadOpen(false);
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
                        "relative rounded-2xl border shadow-sm flex flex-col justify-end min-h-[60px] overscroll-none",
                        isDark ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-gray-100 border-gray-200",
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
                                    className={cn("flex gap-2 flex-wrap", compact ? "px-2 pt-2 pb-1" : "px-3 pt-3 pb-2")}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                >
                                    {attachments.map((file, index) => (
                                        <motion.div
                                            key={index}
                                            className={cn(
                                                "inline-flex items-center gap-0.5 text-xs px-1.5 rounded-full border max-w-[120px] h-5",
                                                isDark ? "bg-[#252525] text-gray-300 border-[#3a3a3a]" : "bg-gray-100 text-gray-700 border-gray-200"
                                            )}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                        >
                                            <FileText className={cn("w-2.5 h-2.5 flex-shrink-0", isDark ? "text-gray-400" : "text-gray-500")} />
                                            <span 
                                                className="font-normal truncate min-w-0 text-xs leading-none" 
                                                title={file}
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
                                            <button 
                                                onClick={() => removeAttachment(index)}
                                                className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                                            >
                                                <X className="w-2 h-2" />
                                            </button>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className={cn("p-0.5", attachments.length > 0 ? "pt-0" : "")}>
                            <div className="flex items-center gap-0.5">
                                <Textarea
                                    ref={textareaRef}
                                    value={typewriterText !== undefined ? typewriterText : value}
                                    onInput={(e) => {
                                        if (!isTypewriting && typewriterText === undefined) {
                                            const textarea = e.target as HTMLTextAreaElement;
                                            adjustTextareaHeight(textarea);
                                        }
                                    }}
                                    onChange={(e) => {
                                        if (!isTypewriting && typewriterText === undefined) {
                                            setValue(e.target.value);
                                            const textarea = e.target as HTMLTextAreaElement;
                                            adjustTextareaHeight(textarea);
                                        }
                                    }}
                                    onKeyDown={handleKeyDown}
                                    placeholder={
                                        typewriterText !== undefined ? "" : (
                                            isStreaming ? dynamicPlaceholder : (
                                                customPlaceholder || (
                                                    isTypewriting ? "Rerunning task..." :
                                                    isRerunLoading ? "Processing..." :
                                                    currentEmployee ? "Ask Cy anything..." : "How can I help today?"
                                                )
                                            )
                                        )
                                    }
                                    disabled={disabled || isStreaming || isTypewriting || isRerunLoading}
                                    containerClassName="flex-1"
                                    className={cn(
                                        "w-full",
                                        compact ? "px-2 py-1 text-sm" : "px-3 py-2 text-sm",
                                        "resize-none",
                                        "bg-transparent",
                                        "border-none",
                                        isDark ? "!text-gray-100" : "!text-gray-900",
                                        "focus:outline-none",
                                        isDark ? "placeholder:text-gray-500" : "placeholder:text-gray-400",
                                        compact ? "min-h-[24px]" : "min-h-[28px]",
                                        (disabled || isTypewriting || isRerunLoading) && "cursor-not-allowed",
                                        isDark ? "disabled:!text-gray-100" : "disabled:!text-gray-900"
                                    )}
                                    style={{
                                        overflow: "auto",
                                    }}
                                    showRing={false}
                                />
                            </div>
                        </div>

                        <div className={cn("flex items-center justify-between gap-3", compact ? "p-2" : "p-2.5")}>
                            <div className="flex items-center gap-2.5">
                                {(!compact || showFileUpload) && (
                                    <>
                                        <motion.button
                                            type="button"
                                            onClick={disabled ? undefined : handleAttachFile}
                                            whileTap={disabled ? {} : { scale: 0.94 }}
                                            className={cn(
                                                "p-1.5 rounded-lg transition-colors relative group",
                                                disabled 
                                                    ? isDark ? "text-gray-500 cursor-default" : "text-gray-600 cursor-default"
                                                    : isDark 
                                                        ? "text-gray-400 hover:text-gray-200 hover:bg-[#252525]" 
                                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                            )}
                                            title={disabled ? "" : "Attach file"}
                                        >
                                            <Plus className="w-4 h-4 stroke-current fill-none relative z-10" />
                                        </motion.button>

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
                                                    "flex items-center gap-1.5 px-2.5 py-1.5 text-sm rounded-lg transition-colors",
                                                    disabled 
                                                        ? "text-gray-400 cursor-not-allowed"
                                                        : showVaultDropdown
                                                            ? isDark ? "bg-[#252525] text-gray-100" : "bg-gray-100 text-gray-900"
                                                            : isDark 
                                                                ? "text-gray-400 hover:text-gray-200 hover:bg-[#252525]" 
                                                                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                                )}
                                                title={disabled ? "" : "Reference from Vault"}
                                            >
                                                <FolderLock className="w-4 h-4" />
                                                <span className={cn("font-normal tracking-tighter text-xs", isDark ? "text-gray-300" : "")}>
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
                                                            "absolute left-0 w-64 backdrop-blur-xl z-[100] shadow-lg border overflow-hidden rounded-2xl",
                                                            menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
                                                            isDark ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-white border-gray-200"
                                                        )}
                                                    >
                                                        <div className={cn("py-1.5 max-h-64 overflow-y-auto scrollbar-hide", isDark ? "bg-[#1a1a1a]" : "bg-white")}>
                                                            {vaultFolders.length === 0 ? (
                                                                <div className={cn(
                                                                    "text-center py-6 px-3",
                                                                    isDark ? "text-gray-500" : "text-gray-400"
                                                                )}>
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
                                                                                "flex items-center gap-2.5 mx-1.5 px-2 py-1.5 text-xs transition-all cursor-pointer font-normal tracking-tighter rounded-xl",
                                                                                isSelected
                                                                                    ? isDark 
                                                                                        ? "bg-[#252525] text-gray-100" 
                                                                                        : "bg-gray-100 text-gray-900"
                                                                                    : isDark 
                                                                                        ? "text-gray-300 hover:bg-[#252525]" 
                                                                                        : "text-gray-700 hover:bg-gray-100"
                                                                            )}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                // Toggle folder selection and add reference immediately
                                                                                if (!isSelected) {
                                                                                    setSelectedVaultFolders(prev => [...prev, { id: folder.id, name: folder.name, fileCount: folder.files.length }]);
                                                                                    setValue(prev => prev ? `${prev} @[Vault/${folder.name}]` : `@[Vault/${folder.name}]`);
                                                                                } else {
                                                                                    setSelectedVaultFolders(prev => prev.filter(sf => sf.id !== folder.id));
                                                                                    setValue(prev => prev.replace(` @[Vault/${folder.name}]`, '').replace(`@[Vault/${folder.name}]`, '').trim());
                                                                                }
                                                                            }}
                                                                            initial={{ opacity: 0 }}
                                                                            animate={{ opacity: 1 }}
                                                                            transition={{ delay: index * 0.015 }}
                                                                        >
                                                                            <FolderLock className={cn("w-4 h-4 flex-shrink-0", isDark ? "text-gray-400" : "text-gray-500")} />
                                                                            <span className="flex-1 min-w-0 font-normal tracking-tighter truncate">{folder.name}</span>
                                                                            <span className={cn("text-[10px] flex-shrink-0", isDark ? "text-gray-500" : "text-gray-400")}>
                                                                                {folder.files.length}
                                                                            </span>
                                                                            {isSelected && (
                                                                                <Check className={cn("w-3 h-3 flex-shrink-0", isDark ? "text-gray-100" : "text-gray-900")} />
                                                                            )}
                                                                        </motion.div>
                                                                    );
                                                                })
                                                            )}
                                                        </div>
                                                        {selectedVaultFolders.length > 0 && (
                                                            <div className={cn(
                                                                "px-3 py-2 border-t",
                                                                isDark ? "border-[#2a2a2a]" : "border-gray-100"
                                                            )}>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        // Clear all references
                                                                        selectedVaultFolders.forEach(folder => {
                                                                            setValue(prev => prev.replace(` @[Vault/${folder.name}]`, '').replace(`@[Vault/${folder.name}]`, '').trim());
                                                                        });
                                                                        setSelectedVaultFolders([]);
                                                                    }}
                                                                    className={cn(
                                                                        "text-xs font-normal tracking-tighter",
                                                                        isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-700"
                                                                    )}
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
                                                "flex items-center gap-1.5 px-2.5 py-1.5 text-sm rounded-lg transition-colors",
                                                disabled 
                                                    ? "text-gray-400 cursor-not-allowed" 
                                                    : showEmployeeMenu 
                                                        ? isDark ? "bg-[#252525] text-gray-100" : "bg-gray-100 text-gray-900"
                                                        : isDark 
                                                            ? "text-gray-400 hover:text-gray-200 hover:bg-[#252525]" 
                                                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                            )}
                                            title={disabled ? "" : "Select AI Model"}
                                        >
                                            {/* Only show model logo in the button */}
                                            <div className="flex items-center flex-shrink-0">
                                                {currentModel.id === 'auto' ? (
                                                    <span className={cn("text-xs font-medium", isDark ? "text-gray-400" : "text-gray-500")}>✦</span>
                                                ) : currentModel.logo ? (
                                                    <img 
                                                        src={isDark && currentModel.logoDark ? currentModel.logoDark : currentModel.logo} 
                                                        alt={currentModel.provider}
                                                        className={cn("w-4 h-4 object-contain", isDark && currentModel.invertInDark && !currentModel.logoDark && "invert")}
                                                    />
                                                ) : null}
                                            </div>
                                            <span className={cn("font-normal tracking-tighter text-xs", isDark ? "text-gray-300" : "")}>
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
                                                        "absolute right-0 w-64 backdrop-blur-xl z-[100] shadow-lg border overflow-hidden rounded-2xl",
                                                        menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
                                                        isDark ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-white border-gray-200"
                                                    )}
                                                    initial={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
                                                    transition={{ duration: 0.15 }}
                                                >
                                                    <div className={cn("py-1.5 max-h-[300px] overflow-y-auto scrollbar-hide", isDark ? "bg-[#1a1a1a]" : "bg-white")}>
                                                        {aiModels.map((model, index) => (
                                                            <motion.div
                                                                key={model.id}
                                                                className={cn(
                                                                    "flex items-center gap-2.5 mx-1.5 px-2 py-1.5 text-xs transition-all cursor-pointer font-normal tracking-tighter rounded-xl",
                                                                    selectedModel === model.id
                                                                        ? isDark 
                                                                            ? "bg-[#252525] text-gray-100" 
                                                                            : "bg-gray-100 text-gray-900"
                                                                        : isDark 
                                                                            ? "text-gray-300 hover:bg-[#252525]" 
                                                                            : "text-gray-700 hover:bg-gray-100"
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
                                                                        <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-gray-500")}>✦</span>
                                                                    ) : model.logo ? (
                                                                        <div className="relative w-11 h-9">
                                                                            <img 
                                                                                src="/cyrenza-logo.svg" 
                                                                                alt="Cyrenza"
                                                                                className={cn("w-8 h-8 object-contain absolute top-0 left-0", isDark && "invert")}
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
                                                                    <div className={cn("text-xs truncate", isDark ? "text-gray-500" : "text-gray-400")}>{model.description}</div>
                                                                </div>
                                                                {selectedModel === model.id && (
                                                                    <Check className={cn("w-3 h-3 flex-shrink-0", isDark ? "text-gray-100" : "text-gray-900")} />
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
                                                ? isDark ? "bg-white text-black border-transparent" : "bg-black text-white border-transparent"
                                                : isDark ? "bg-[#252525] text-gray-400 border-[#3a3a3a]" : "bg-gray-200 text-gray-500 border-gray-300"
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
                        className={cn(
                            "fixed bottom-8 left-1/2 transform -translate-x-1/2 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm border",
                            isDark ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-white/95 border-gray-200"
                        )}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                    >
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center",
                                isDark ? "bg-[#252525]" : "bg-gray-100"
                            )}>
                                <span className={cn("text-xs font-medium", isDark ? "text-gray-300" : "text-gray-700")}>AI</span>
                            </div>
                            <div className={cn("flex items-center gap-2 text-sm", isDark ? "text-gray-400" : "text-gray-600")}>
                                <span>Processing</span>
                                <TypingDots />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* File Upload Modal */}
            <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
                <DialogContent className={cn(
                    "max-w-2xl max-h-[85vh] overflow-hidden border-0 backdrop-blur-sm flex flex-col",
                    isDark ? "bg-[#1a1a1a]" : "bg-white/95"
                )}>
                    <DialogHeader className="pb-2 flex-shrink-0">
                        <DialogTitle className="sr-only">File Manager</DialogTitle>
                        <DialogDescription className="sr-only">
                            Upload files or select from workspace to attach to your message
                        </DialogDescription>
                    </DialogHeader>

                    {/* Compact Header */}
                    <div className={cn(
                        "flex items-start gap-4 pb-3 border-b flex-shrink-0",
                        isDark ? "border-[#2a2a2a]" : "border-gray-100"
                    )}>
                        <div className="flex-1">
                            <h2 className={cn("text-lg font-normal tracking-tighter", isDark ? "text-gray-100" : "text-gray-900")}>File Manager</h2>
                            <p className={cn("text-sm font-normal tracking-tighter", isDark ? "text-gray-400" : "text-gray-500")}>Upload new files or select from workspace</p>
                        </div>
                    </div>

                    <div className="space-y-4 overflow-y-auto flex-1 min-h-0">
                        {/* Upload Section */}
                        <div>
                            <h3 className={cn("text-sm font-normal tracking-tighter mb-2", isDark ? "text-gray-100" : "text-gray-900")}>Upload New Files</h3>
                            <div 
                                className={cn(
                                    "border border-dashed p-4 text-center transition-all duration-200 cursor-pointer group",
                                    isDark ? "border-[#3a3a3a] hover:border-gray-600 hover:bg-[#252525]" : "border-gray-200 hover:border-gray-400 hover:bg-gray-50"
                                )}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="flex flex-col items-center space-y-2">
                                    <div className={cn(
                                        "p-2 rounded-full transition-colors",
                                        isDark ? "bg-gray-800 group-hover:bg-[#3a3a3a]" : "bg-gray-100 group-hover:bg-gray-200"
                                    )}>
                                        <CloudUpload className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-gray-600")} />
                                    </div>
                                    <div>
                                        <p className={cn("text-sm font-normal tracking-tighter", isDark ? "text-gray-200" : "text-gray-900")}>Drop files or click to upload</p>
                                        <p className={cn("text-xs font-normal tracking-tighter", isDark ? "text-gray-500" : "text-gray-500")}>PDF, DOC, TXT, Images up to 10MB</p>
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
                                        <div key={index} className={cn(
                                            "flex items-center justify-between p-2 rounded-lg group",
                                            isDark ? "bg-[#252525]" : "bg-gray-50"
                                        )}>
                                            <div className="flex items-center space-x-2">
                                                <FileText className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-gray-600")} />
                                                <div>
                                                    <p className={cn("text-sm font-normal tracking-tighter", isDark ? "text-gray-200" : "text-gray-900")}>{file.name}</p>
                                                    <p className={cn("text-xs font-normal tracking-tighter", isDark ? "text-gray-500" : "text-gray-500")}>{formatFileSize(file.size)} • New upload</p>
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
                            <h3 className={cn("text-sm font-normal tracking-tighter mb-2", isDark ? "text-gray-100" : "text-gray-900")}>Workspace Files</h3>
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                                {workspaceFiles.map((file) => {
                                    const IconComponent = getFileIcon(file.type);
                                    return (
                                        <div key={file.id} className={cn(
                                            "flex items-center justify-between p-2 rounded-lg cursor-pointer group",
                                            isDark ? "hover:bg-[#252525]" : "hover:bg-gray-50"
                                        )}>
                                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                                                <IconComponent className={cn("h-4 w-4 flex-shrink-0", isDark ? "text-gray-400" : "text-gray-500")} />
                                                <div className="flex-1 min-w-0">
                                                    <p className={cn("text-sm font-normal tracking-tighter truncate", isDark ? "text-gray-200" : "text-gray-900")}>{file.name}</p>
                                                    <p className={cn("text-xs font-normal tracking-tighter", isDark ? "text-gray-500" : "text-gray-500")}>
                                                        {formatFileSize(file.size)} • {formatDate(file.uploadedAt)} • {file.uploadedBy}
                                                    </p>
                                                </div>
                                            </div>
                                            <button className={cn(
                                                "p-1 opacity-0 group-hover:opacity-100 transition-all",
                                                isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-400 hover:text-gray-700"
                                            )}>
                                                <Plus className="h-3 w-3" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Compact Action Buttons */}
                    <div className={cn(
                        "flex justify-end space-x-2 pt-3 border-t flex-shrink-0 mt-4",
                        isDark ? "border-[#2a2a2a]" : "border-gray-100"
                    )}>
                        <button
                            onClick={() => setIsFileUploadOpen(false)}
                            className={cn(
                                "px-3 py-1 text-xs font-normal tracking-tighter transition-colors border",
                                isDark ? "text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]" : "text-gray-700 bg-white border-gray-300 hover:bg-gray-50"
                            )}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                // Handle file upload
                                setIsFileUploadOpen(false);
                            }}
                            disabled={selectedFiles.length === 0}
                            className={cn(
                                "px-3 py-1 text-xs font-normal tracking-tighter transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                                isDark ? "bg-white text-black hover:bg-gray-100" : "bg-gray-900 text-white hover:bg-gray-800"
                            )}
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
