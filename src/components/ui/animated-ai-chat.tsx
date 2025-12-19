"use client";

import { useEffect, useRef, useCallback } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    Paperclip,
    Plus,
    Send,
    X,
    Loader,
    Command,
    BarChart3,
    FileText,
    Zap,
    File,
    Image,
    Archive,
    FileSpreadsheet,
    Check,
    ChevronDown,
    Users,
    CheckCircle,
    XCircle,
    Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"
import { useAIEmployeesStore } from '@/store/uiStore';
import { useWorkspace } from '@/store/workspace';
import { useTaskManagement } from '@/store/taskManagement';
import { useFileManagement } from '@/store/fileManagement';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dotted-dialog';
import { homeService, agentsService } from '@/services/apiClient';
import type { Agent, AgentExecutionStatus } from '@/services/agents.service';

interface CommandSuggestion {
    icon: React.ReactNode;
    label: string;
    description: string;
    prefix: string;
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    
    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
        <textarea
          className={cn(
            "flex min-h-[48px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "transition-all duration-200 ease-in-out",
            "placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            showRing ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" : "",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {showRing && isFocused && (
          <motion.span 
            className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}

        {props.onChange && (
          <div 
            className="absolute bottom-2 right-2 opacity-0 w-2 h-2 bg-violet-500 rounded-full"
            style={{
              animation: 'none',
            }}
            id="textarea-ripple"
          />
        )}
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
    hideCommands?: boolean;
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
    hideCommands = false
}: AnimatedAIChatProps) {
    const [value, setValue] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    const [, setRecentCommand] = useState<string | null>(null);
    const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // Agent discovery and execution tracking state
    const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
    const [showAgentDiscovery, setShowAgentDiscovery] = useState(false);
    const [executionStatus, setExecutionStatus] = useState<AgentExecutionStatus | null>(null);
    const [isLoadingAgents, setIsLoadingAgents] = useState(false);
    const { currentWorkspace } = useWorkspace();
    // Agent integration code is implemented after currentEmployee is defined
    // ==================== END PHASE 4 ====================
    
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Simple direct height adjustment function
    const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        const newHeight = Math.max(28, Math.min(scrollHeight + 2, 120)); // Added buffer and increased max
        textarea.style.height = `${newHeight}px`;
    }, []);

    const commandPaletteRef = useRef<HTMLDivElement>(null);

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
        console.log('👤 Current employee:', currentEmployee?.name);
    }, [employees, currentEmployee]);

    // ==================== PHASE 4: AI AGENT INTEGRATION ====================
    // Load available agents when current employee changes
    useEffect(() => {
        const loadAgents = async () => {
            if (!currentEmployee) return;
            
            setIsLoadingAgents(true);
            try {
                // Get agents that match the current employee's specialization
                const agents = await agentsService.listAllAgents();
                setAvailableAgents(agents || []); // Ensure we always have an array
            } catch (error) {
                console.error('Failed to load agents:', error);
                setAvailableAgents([]); // Set empty array on error
            } finally {
                setIsLoadingAgents(false);
            }
        };
        
        loadAgents();
    }, [currentEmployee]);

    // Execute task with selected agent
    const executeWithAgent = useCallback(async (agentId: string, task: string) => {
        if (!currentWorkspace) return;
        
        try {
            const result = await agentsService.executeAgent({
                agent_id: agentId,
                task_data: {
                    task_type: 'chat_task',
                    description: task,
                    workspace_id: currentWorkspace.id
                },
                context: {
                    workspace_id: currentWorkspace.id
                }
            });
            
            // Poll for execution status
            const checkStatus = async () => {
                const status = await agentsService.getExecutionStatus(result.execution_id);
                setExecutionStatus(status);
                
                if (status.status === 'completed' || status.status === 'failed') {
                    // Stop polling and close modal after delay
                    if (status.status === 'completed') {
                        setTimeout(() => {
                            setShowAgentDiscovery(false);
                            setExecutionStatus(null);
                        }, 2000);
                    }
                    return;
                }
                
                // Continue polling every second
                setTimeout(checkStatus, 1000);
            };
            
            checkStatus();
            
        } catch (error) {
            console.error('Agent execution failed:', error);
            setExecutionStatus({
                execution_id: '',
                agent_id: agentId,
                agent_name: 'Unknown',
                status: 'failed',
                progress: 0,
                error: error instanceof Error ? error.message : 'Execution failed'
            });
        }
    }, [currentWorkspace]);
    // ==================== END PHASE 4 ====================
    
    // Workspace functionality for task creation and rerun
    const { createTaskFromChat, navigateToTaskView, rerunState, clearRerunState } = useWorkspace();
    
    // Task management for demo typing simulation
    const { isProcessing, demoTypingMessage } = useTaskManagement();
    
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
                    console.log('👤 Selecting AI employee for rerun:', employee.name);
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
                    const taskId = await createTaskFromChat(
                        rerunState.originalPrompt,
                        rerunState.employeeId,
                        rerunState.attachments || []
                    );
                    
                    // Clear the input and rerun state
                    setValue("");
                    if (textareaRef.current) {
                        textareaRef.current.style.height = '28px';
                    }
                    clearRerunState();
                    
                    navigateToTaskView(taskId);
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

    // Demo typing effect for simulated task execution
    useEffect(() => {
        if (demoTypingMessage && !isProcessing) {
            console.log(' Starting demo typing animation:', demoTypingMessage);
            typewriterEffect(demoTypingMessage, 30); // 30ms per character
        }
    }, [demoTypingMessage, isProcessing, typewriterEffect]);

    const commandSuggestions: CommandSuggestion[] = [
        { 
            icon: <Plus className="w-4 h-4" />, 
            label: "Create Task", 
            description: "Generate a new task for your AI employees", 
            prefix: "/task" 
        },
        { 
            icon: <BarChart3 className="w-4 h-4" />, 
            label: "Analyze Data", 
            description: "Run data analysis and generate insights", 
            prefix: "/analyze" 
        },
        { 
            icon: <FileText className="w-4 h-4" />, 
            label: "Generate Report", 
            description: "Create comprehensive business reports", 
            prefix: "/report" 
        },
        { 
            icon: <Zap className="w-4 h-4" />, 
            label: "Automate Process", 
            description: "Set up workflow automation", 
            prefix: "/automate" 
        },
    ];

    useEffect(() => {
        if (value.startsWith('/') && !value.includes(' ')) {
            setShowCommandPalette(true);
            
            const matchingSuggestionIndex = commandSuggestions.findIndex(
                (cmd) => cmd.prefix.startsWith(value)
            );
            
            if (matchingSuggestionIndex >= 0) {
                setActiveSuggestion(matchingSuggestionIndex);
            } else {
                setActiveSuggestion(-1);
            }
        } else {
            setShowCommandPalette(false);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const commandButton = document.querySelector('[data-command-button]');
            const employeeButton = document.querySelector('[data-employee-button]');
            
            if (commandPaletteRef.current && 
                !commandPaletteRef.current.contains(target) && 
                !commandButton?.contains(target)) {
                setShowCommandPalette(false);
            }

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
        if (showCommandPalette) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveSuggestion(prev => 
                    prev < commandSuggestions.length - 1 ? prev + 1 : 0
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveSuggestion(prev => 
                    prev > 0 ? prev - 1 : commandSuggestions.length - 1
                );
            } else if (e.key === 'Tab' || e.key === 'Enter') {
                e.preventDefault();
                if (activeSuggestion >= 0) {
                    const selectedCommand = commandSuggestions[activeSuggestion];
                    setValue(selectedCommand.prefix + ' ');
                    setShowCommandPalette(false);
                    
                    setRecentCommand(selectedCommand.label);
                    setTimeout(() => setRecentCommand(null), 3500);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setShowCommandPalette(false);
            }
        } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) {
                handleSendMessage();
            }
        }
    };

    const handleSendMessage = async () => {
        if (value.trim()) {
            // If onMessage callback is provided, use it instead of creating a task
            if (onMessage) {
                onMessage(value.trim());
                setValue("");
                setAttachments([]);
                return;
            }

            try {
                setIsTyping(true);
                
                // Check if this is a rerun scenario
                const isRerun = rerunState?.isRerunning && rerunState.originalPrompt === value.trim();
                
                if (isRerun) {
                    console.log(' Executing rerun task with prompt:', value.trim());
                }
                
                console.log('💬 Sending message to backend:', value.trim());
                console.log('👤 Current AI Employee:', currentEmployee?.name, currentEmployee?.id);
                console.log('📎 Attachments:', attachments);
                
                // Send message to backend API
                const response = await homeService.createTask({
                    content: value.trim(),
                    attachments: attachments,
                    // Optional: include conversation_id if continuing a conversation
                    // conversation_id: currentConversationId
                });
                
                console.log(' Backend response:', response);
                
                // Check if backend created a task
                if (response.task_created && response.task_id) {
                    console.log('📝 Task created by backend with ID:', response.task_id);
                    
                    // Clear the input
                    setValue("");
                    setAttachments([]);
                    if (textareaRef.current) {
                        textareaRef.current.style.height = '28px';
                    }
                    
                    // Navigate to task view to show the AI employee executing the task
                    navigateToTaskView(response.task_id);
                } else {
                    // No task created, just show the AI response in chat
                    console.log('💬 AI Response (no task):', response.content);
                    
                    // Clear the input
                    setValue("");
                    setAttachments([]);
                    if (textareaRef.current) {
                        textareaRef.current.style.height = '28px';
                    }
                    
                    // Optionally: You could display the response in a chat history UI
                    // For now, we'll still create a local task for UI consistency
                    const taskId = await createTaskFromChat(
                        value.trim(), 
                        currentEmployee?.id,
                        attachments
                    );
                    navigateToTaskView(taskId);
                }
                
                setIsTyping(false);
            } catch (error) {
                console.error(' Failed to send message to backend:', error);
                
                // Fallback: Create local task if backend fails
                console.warn(' Falling back to local task creation');
                try {
                    const taskId = await createTaskFromChat(
                        value.trim(), 
                        currentEmployee?.id,
                        attachments
                    );
                    
                    console.log('📝 Local task created with ID:', taskId);
                    
                    // Clear the input
                    setValue("");
                    setAttachments([]);
                    if (textareaRef.current) {
                        textareaRef.current.style.height = '28px';
                    }
                    
                    navigateToTaskView(taskId);
                } catch (fallbackError) {
                    console.error(' Fallback task creation also failed:', fallbackError);
                }
                
                setIsTyping(false);
                // Clear input regardless of outcome
                setValue("");
                setAttachments([]);
                if (textareaRef.current) {
                    textareaRef.current.style.height = '28px';
                }
            }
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
                await uploadFile(file, 'chat', {
                    employeeId: currentEmployee?.id,
                    taskId: undefined // Will be set when task is created
                });
                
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


    
    const selectCommandSuggestion = (index: number) => {
        const selectedCommand = commandSuggestions[index];
        setValue(selectedCommand.prefix + ' ');
        setShowCommandPalette(false);
        
        setRecentCommand(selectedCommand.label);
        setTimeout(() => setRecentCommand(null), 2000);
    };

    return (
        <div className={cn("w-full relative", compact ? "" : "max-w-4xl mx-auto")}>
            <motion.div 
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
            >
                <motion.div 
                    className="relative bg-gray-100 rounded-3xl border border-gray-100 shadow-sm"
                    initial={{ scale: 0.98 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                >
                        <AnimatePresence>
                            {showCommandPalette && (
                                <motion.div 
                                    ref={commandPaletteRef}
                                    className="absolute left-4 right-4 bottom-full mb-2 backdrop-blur-xl bg-white/95 z-50 shadow-lg border border-gray-200 overflow-hidden"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <div className="py-1 bg-white/95">
                                        {commandSuggestions.map((suggestion, index) => (
                                            <motion.div
                                                key={suggestion.prefix}
                                                className={cn(
                                                    "flex items-center gap-2 px-3 py-2 text-xs transition-colors cursor-pointer font-normal tracking-tighter",
                                                    activeSuggestion === index 
                                                        ? "bg-gray-100 text-gray-900" 
                                                        : "text-gray-700 hover:bg-gray-50"
                                                )}
                                                onClick={() => selectCommandSuggestion(index)}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: index * 0.03 }}
                                            >
                                                <div className="w-5 h-5 flex items-center justify-center text-gray-600">
                                                    {suggestion.icon}
                                                </div>
                                                <div className="font-normal tracking-tighter">{suggestion.label}</div>
                                                <div className="text-gray-400 text-xs ml-1 font-normal tracking-tighter">
                                                    {suggestion.prefix}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>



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
                                            className="inline-flex items-center gap-0.5 text-xs bg-gray-100 px-1.5 rounded-full text-gray-700 border border-gray-200 max-w-[120px] h-5"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                        >
                                            <FileText className="w-2.5 h-2.5 text-gray-500 flex-shrink-0" />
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

                        <div className={cn("p-2", attachments.length > 0 ? "pt-0" : "")}>
                            <div className="flex items-center gap-3">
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
                                            customPlaceholder || (
                                                isTypewriting ? "Rerunning task..." :
                                                isRerunLoading ? "Processing..." :
                                                currentEmployee ? "Ask Cy anything..." : "How can I help today?"
                                            )
                                        )
                                    }
                                    disabled={disabled || isTypewriting || isRerunLoading}
                                    containerClassName="flex-1"
                                    className={cn(
                                        "w-full",
                                        compact ? "px-2 py-1 text-sm" : "px-3 py-2 text-sm",
                                        "resize-none",
                                        "bg-transparent",
                                        "border-none",
                                        "!text-gray-900", // Force black text even when disabled
                                        "focus:outline-none",
                                        "placeholder:text-gray-400",
                                        compact ? "min-h-[24px]" : "min-h-[28px]",
                                        (disabled || isTypewriting || isRerunLoading) && "cursor-not-allowed",
                                        "scrollbar-hide",
                                        "disabled:!text-gray-900" // Ensure disabled state also has black text
                                    )}
                                    style={{
                                        overflow: "auto",
                                        scrollbarWidth: "none",
                                        msOverflowStyle: "none",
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
                                                    ? "text-gray-600 cursor-default" 
                                                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                            )}
                                            title={disabled ? "" : "Attach file"}
                                        >
                                            <Plus className="w-4 h-4 stroke-current fill-none relative z-10" />
                                        </motion.button>

                                        {!hideCommands && (
                                            <motion.button
                                                type="button"
                                                data-command-button
                                                onClick={disabled ? undefined : (e) => {
                                                    e.stopPropagation();
                                                    setShowCommandPalette(prev => !prev);
                                                }}
                                                whileTap={disabled ? {} : { scale: 0.94 }}
                                                className={cn(
                                                    "p-1.5 rounded-lg transition-colors relative group",
                                                    disabled 
                                                        ? "text-gray-600 cursor-default"
                                                        : showCommandPalette 
                                                            ? "bg-gray-100 text-gray-900" 
                                                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                                )}
                                                title={disabled ? "" : "Commands"}
                                            >
                                                <Command className="w-4 h-4 stroke-current fill-none relative z-10" />
                                            </motion.button>
                                        )}
                                    </>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-2.5">
                                {(!compact || showFileUpload) && !hideEmployeeSelector && (
                                    /* Employee Selector as Mini Dropdown */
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
                                                        ? "bg-gray-100 text-gray-900" 
                                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                            )}
                                            title={disabled ? "" : "Select AI Employee"}
                                        >
                                            <span className="font-normal tracking-tighter text-xs">
                                                {currentEmployee ? currentEmployee.name : 'Select AI'}
                                            </span>
                                            <ChevronDown className={cn(
                                                "w-3 h-3 transition-transform duration-200",
                                                !disabled && showEmployeeMenu && "rotate-180"
                                            )} />
                                        </motion.button>

                                        <AnimatePresence>
                                            {showEmployeeMenu && !disabled && (
                                                <motion.div 
                                                    className="absolute right-0 top-full mt-1 min-w-56 max-w-72 backdrop-blur-xl bg-white/95 z-50 shadow-lg border border-gray-200 overflow-hidden"
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    transition={{ duration: 0.15 }}
                                                >
                                                    <div className="py-1 bg-white/95 max-h-48 overflow-y-auto scrollbar-hide">
                                                        {employees.map((employee, index) => (
                                                            <motion.div
                                                                key={employee.id}
                                                                className={cn(
                                                                    "flex items-center gap-2 px-3 py-1.5 text-xs transition-colors cursor-pointer font-normal tracking-tighter",
                                                                    currentEmployee?.id === employee.id
                                                                        ? "bg-gray-100 text-gray-900"
                                                                        : "text-gray-700 hover:bg-gray-50"
                                                                )}
                                                                onClick={() => {
                                                                    selectEmployee(employee);
                                                                    setShowEmployeeMenu(false);
                                                                }}
                                                                initial={{ opacity: 0 }}
                                                                animate={{ opacity: 1 }}
                                                                transition={{ delay: index * 0.02 }}
                                                            >
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-normal tracking-tighter truncate">{employee.name}</div>
                                                                    <div className="text-gray-400 text-xs truncate">{employee.role}</div>
                                                                </div>
                                                                {currentEmployee?.id === employee.id && (
                                                                    <Check className="w-3 h-3 text-gray-900 flex-shrink-0" />
                                                                )}
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}

                                {/* Browse AI Employees Button */}
                                {!compact && (
                                    <motion.button
                                        type="button"
                                        onClick={() => setShowAgentDiscovery(true)}
                                        whileTap={{ scale: 0.94 }}
                                        className={cn(
                                            "p-1.5 rounded-lg transition-colors relative group",
                                            "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                        )}
                                        title="Browse AI Employees"
                                    >
                                        <Users className="w-4 h-4 stroke-current fill-none relative z-10" />
                                    </motion.button>
                                )}
                                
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
                                        !disabled && value.trim() && !isTypewriting && !isRerunLoading
                                            ? "text-gray-900 hover:bg-gray-100"
                                            : "text-gray-400"
                                    )}
                                >
                                    {(isTyping || isRerunLoading) ? (
                                        <Loader className="w-4 h-4 animate-[spin_2s_linear_infinite]" />
                                    ) : (
                                        <Send className="w-4 h-4" />
                                    )}
                                </motion.button>
                            </div>
                        </div>
                </motion.div>
            </motion.div>

            <AnimatePresence>
                {isTyping && (
                    <motion.div 
                        className="fixed bottom-8 left-1/2 transform -translate-x-1/2 backdrop-blur-sm bg-white/95 rounded-full px-4 py-2 shadow-sm border border-gray-200"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                <span className="text-xs font-medium text-gray-700">AI</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>Processing</span>
                                <TypingDots />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* File Upload Modal */}
            <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm flex flex-col">
                    <DialogHeader className="pb-2 flex-shrink-0">
                        <DialogTitle className="sr-only">File Manager</DialogTitle>
                    </DialogHeader>

                    {/* Compact Header */}
                    <div className="flex items-start gap-4 pb-3 border-b border-gray-100 flex-shrink-0">
                        <div className="flex-1">
                            <h2 className="text-lg font-normal tracking-tighter text-gray-900">File Manager</h2>
                            <p className="text-sm text-gray-500 font-normal tracking-tighter">Upload new files or select from workspace</p>
                        </div>
                    </div>

                    <div className="space-y-4 overflow-y-auto flex-1 min-h-0">
                        {/* Upload Section */}
                        <div>
                            <h3 className="text-sm font-normal tracking-tighter text-gray-900 mb-2">Upload New Files</h3>
                            <div 
                                className="border border-dashed border-gray-200 p-4 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer group"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="flex flex-col items-center space-y-2">
                                    <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
                                        <Paperclip className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-normal tracking-tighter text-gray-900">Drop files or click to upload</p>
                                        <p className="text-xs text-gray-500 font-normal tracking-tighter">PDF, DOC, TXT, Images up to 10MB</p>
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
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg group">
                                            <div className="flex items-center space-x-2">
                                                <FileText className="h-4 w-4 text-gray-600" />
                                                <div>
                                                    <p className="text-sm font-normal tracking-tighter text-gray-900">{file.name}</p>
                                                    <p className="text-xs text-gray-500 font-normal tracking-tighter">{formatFileSize(file.size)} • New upload</p>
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
                            <h3 className="text-sm font-normal tracking-tighter text-gray-900 mb-2">Workspace Files</h3>
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                                {workspaceFiles.map((file) => {
                                    const IconComponent = getFileIcon(file.type);
                                    return (
                                        <div key={file.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer group">
                                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                                                <IconComponent className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-normal tracking-tighter text-gray-900 truncate">{file.name}</p>
                                                    <p className="text-xs text-gray-500 font-normal tracking-tighter">
                                                        {formatFileSize(file.size)} • {formatDate(file.uploadedAt)} • {file.uploadedBy}
                                                    </p>
                                                </div>
                                            </div>
                                            <button className="p-1 text-gray-400 hover:text-primary opacity-0 group-hover:opacity-100 transition-all">
                                                <Plus className="h-3 w-3" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Compact Action Buttons */}
                    <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100 flex-shrink-0 mt-4">
                        <button
                            onClick={() => setIsFileUploadOpen(false)}
                            className="px-3 py-1.5 text-sm font-normal tracking-tighter text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                // Handle file upload
                                setIsFileUploadOpen(false);
                            }}
                            disabled={selectedFiles.length === 0}
                            className="px-3 py-1.5 text-sm font-normal tracking-tighter text-white bg-primary rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Attach {selectedFiles.length > 0 ? `${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}` : 'Files'}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Agent Discovery Modal */}
            <Dialog open={showAgentDiscovery} onOpenChange={setShowAgentDiscovery}>
                <DialogContent className="max-w-3xl max-h-[80vh]">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-normal tracking-tighter">
                            Browse AI Employees
                        </DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4 overflow-y-auto scrollbar-hide">
                        {isLoadingAgents ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader className="w-6 h-6 animate-spin text-gray-400" />
                            </div>
                        ) : !availableAgents || availableAgents.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 text-sm">
                                No AI employees available
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {availableAgents.map((agent) => (
                                    <motion.div
                                        key={agent.id}
                                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={() => value.trim() && executeWithAgent(agent.id, value)}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <h3 className="text-sm font-normal tracking-tighter text-gray-900">
                                                    {agent.name}
                                                </h3>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {agent.specializations.join(', ')}
                                                </p>
                                            </div>
                                            <span className={cn(
                                                "px-2 py-0.5 text-xs rounded-full",
                                                agent.status === 'active' ? "bg-green-100 text-green-700" :
                                                agent.status === 'busy' ? "bg-yellow-100 text-yellow-700" :
                                                "bg-gray-100 text-gray-600"
                                            )}>
                                                {agent.status}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-600 line-clamp-2">
                                            {agent.description}
                                        </p>
                                        {agent.performance_score && (
                                            <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                                                <BarChart3 className="w-3 h-3" />
                                                <span>{Math.round(agent.performance_score * 100)}% success rate</span>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Execution Status Display */}
            <AnimatePresence>
                {executionStatus && (
                    <motion.div
                        className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm z-50"
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                    >
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0">
                                {executionStatus.status === 'running' || executionStatus.status === 'queued' ? (
                                    <Loader className="w-5 h-5 animate-spin text-blue-500" />
                                ) : executionStatus.status === 'completed' ? (
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                ) : executionStatus.status === 'failed' ? (
                                    <XCircle className="w-5 h-5 text-red-500" />
                                ) : (
                                    <Clock className="w-5 h-5 text-gray-400" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-normal tracking-tighter text-gray-900">
                                    {executionStatus.agent_name}
                                </h4>
                                <p className="text-xs text-gray-600 mt-0.5">
                                    {executionStatus.status === 'running' ? `${executionStatus.progress}% complete` :
                                     executionStatus.status === 'queued' ? 'Waiting to start...' :
                                     executionStatus.status === 'completed' ? 'Task completed successfully' :
                                     executionStatus.status === 'failed' ? executionStatus.error || 'Task failed' :
                                     executionStatus.status}
                                </p>
                                {executionStatus.current_step && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        {executionStatus.current_step}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => setExecutionStatus(null)}
                                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        {executionStatus.progress > 0 && executionStatus.status === 'running' && (
                            <div className="mt-3 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                <motion.div
                                    className="h-full bg-blue-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${executionStatus.progress}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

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
