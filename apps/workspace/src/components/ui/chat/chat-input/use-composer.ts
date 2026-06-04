import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type * as React from 'react';
import {
  useAgentsStore,
  useThemeStore,
  useModelsStore,
  useVaultStore,
  useAuthStore,
} from '@/stores';
import { useShallow } from '@/stores/utils';
import { selectChatModels } from '@/stores/models/modelsStore';
import { eventBus } from '@/lib/eventBus';
import { vaultApi } from '@/lib/api';
import type { ChatContext, InlineFile } from '@/stores/chat/types';
import type { AttachmentProgress } from '../attachment-progress-bar';
import { getProviderLogo, type ModelOption } from './provider-logos';

/** Message with optional context for API calls. */
export interface ChatMessageWithContext {
  message: string;
  context?: ChatContext;
  model?: string;
}

export interface UseComposerOptions {
  compact: boolean;
  disabled: boolean;
  isStreaming: boolean;
  typewriterText?: string;
  defaultEmployeeId?: string;
  droppedFiles?: File[];
  onDroppedFilesConsumed?: () => void;
  onMessage?: (message: string) => void;
  onMessageWithContext?: (data: ChatMessageWithContext) => void;
}

// Smart upload thresholds
const INLINE_MAX_SIZE = 10 * 1024 * 1024; // 10 MB — inline base64
const VAULT_DIRECT_MAX = 100 * 1024 * 1024; // 100 MB — vault multipart upload
const ABSOLUTE_MAX_SIZE = 500 * 1024 * 1024; // 500 MB — signed URL upload
const MAX_ATTACHMENTS = 10;

/**
 * Owns all composer state, side effects, and handlers for AnimatedAIChat.
 * The component shell wires the returned values into presentational pieces.
 */
export function useComposer(opts: UseComposerOptions) {
  const {
    compact,
    disabled,
    isStreaming,
    typewriterText,
    defaultEmployeeId,
    droppedFiles,
    onDroppedFilesConsumed,
    onMessage,
    onMessageWithContext,
  } = opts;

  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [inlineFiles, setInlineFiles] = useState<Map<string, InlineFile>>(new Map()); // filename → InlineFile
  const [pendingUploads, setPendingUploads] = useState(0); // Track in-flight base64 conversions
  const [uploadProgress, setUploadProgress] = useState<AttachmentProgress[]>([]); // Track vault upload progress
  const [, setSelectedFiles] = useState<File[]>([]);
  const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('auto');
  const [selectedVaultFolders, setSelectedVaultFolders] = useState<Array<{ id: string; name: string; path: string; fileCount: number }>>([]);
  const [selectedVaultFiles, setSelectedVaultFiles] = useState<Array<{ id: string; name: string; folderId: string }>>([]);
  const [hoveredVaultFolderId, setHoveredVaultFolderId] = useState<string | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showVaultInMenu, setShowVaultInMenu] = useState(false);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const handleFileSelectRef = useRef<(files: File[]) => Promise<void>>(null!);

  // Consume files dropped onto the parent drop zone — route through handleFileSelect
  // so they get uploaded to vault and tracked properly
  useEffect(() => {
    if (droppedFiles && droppedFiles.length > 0) {
      handleFileSelectRef.current(droppedFiles);
      onDroppedFilesConsumed?.();
    }
  }, [droppedFiles, onDroppedFilesConsumed]);

  // Keep resolvedTheme for dynamic logo inversions only
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  // Models from API — selectChatModels returns pre-filtered available chat models
  const chatModels = useModelsStore(useShallow(selectChatModels));
  const fetchModels = useModelsStore((s) => s.fetchModels);

  // Vault folders for context selection
  const { rootFolders, fetchFolders: fetchVaultFoldersFromStore, filesByFolder, fetchFiles: fetchVaultFiles } = useVaultStore(
    useShallow((s) => ({ rootFolders: s.rootFolders, fetchFolders: s.fetchFolders, filesByFolder: s.filesByFolder, fetchFiles: s.fetchFiles })),
  );

  // Transform vault folders to display format
  const vaultFolders: Array<{ id: string; name: string; path: string; fileCount: number }> = useMemo(() => {
    return rootFolders.map((folder) => ({
      id: folder.folder_id,
      name: folder.name,
      path: folder.path || `/${folder.name}`,
      fileCount: folder.item_count || filesByFolder.get(folder.folder_id)?.length || 0,
    }));
  }, [rootFolders, filesByFolder]);

  // Auth state — only fetch when authenticated
  const { isAuthenticated } = useAuthStore();

  // Fetch models on mount (only when authenticated)
  useEffect(() => {
    if (chatModels.length === 0 && isAuthenticated) {
      fetchModels().catch((err) => console.warn('Failed to fetch models:', err));
    }
  }, [chatModels.length, fetchModels, isAuthenticated]);

  // Fetch vault folders when dropdown opens
  const fetchVaultFolders = useCallback(() => {
    fetchVaultFoldersFromStore().catch((err) => console.warn('Failed to fetch vault folders:', err));
  }, [fetchVaultFoldersFromStore]);

  // Fetch vault folders when vault section opens in menu
  useEffect(() => {
    if (showVaultInMenu) {
      fetchVaultFolders();
    }
  }, [showVaultInMenu, fetchVaultFolders]);

  // Close attach menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(event.target as Node)) {
        setShowAttachMenu(false);
        setShowVaultInMenu(false);
      }
    };
    if (showAttachMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAttachMenu]);

  // Transform API models to display format
  const aiModels: ModelOption[] = useMemo(() => {
    // Always include Auto option first
    const autoOption: ModelOption = {
      id: 'auto',
      name: 'Auto',
      provider: 'Cyrenza',
      logo: '',
      description: 'Automatically selects best model',
      logoClass: '',
      invertInDark: false,
    };

    // Transform models from store (chatModels already filtered for available + chat)
    const apiModels = chatModels.map((model) => {
      const logos = getProviderLogo(model.provider);
      return {
        id: model.model_id,
        name: model.display_name || model.name,
        provider: model.provider.charAt(0).toUpperCase() + model.provider.slice(1),
        logo: logos.logo,
        logoDark: logos.logoDark,
        description: model.description || `${(model.context_window ?? 0).toLocaleString()} context`,
        logoClass: 'w-4 h-4',
        invertInDark: logos.invertInDark,
      };
    });

    return [autoOption, ...apiModels];
  }, [chatModels]);

  const currentModel = aiModels.find((m) => m.id === selectedModel) || aiModels[0];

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

  // AI Agent functionality
  const { agents, selectedAgentId } = useAgentsStore(useShallow((s) => ({ agents: s.agents, selectedAgentId: s.selectedAgentId })));
  const agentsList = Array.from(agents.values());
  const currentAgent = useMemo(() => {
    if (defaultEmployeeId) {
      return agents.get(defaultEmployeeId) || null;
    }
    if (selectedAgentId) {
      return agents.get(selectedAgentId) || null;
    }
    return agentsList.length > 0 ? agentsList[0] : null;
  }, [selectedAgentId, agents, agentsList, defaultEmployeeId]);

  // Adjust height whenever value or typewriter text changes
  useEffect(() => {
    const input = inputRef.current;
    if (input) {
      adjustInputHeight(input);
    }
  }, [value, typewriterText, adjustInputHeight]);

  // Listen for plan-card / checkpoint "Redirect" affordances. The plan
  // card emits `chat:prefill_compose` with the prefix the user should
  // start from (e.g. "Actually, "); we drop it into the composer and
  // focus the input so the user can keep typing right where the cursor
  // lands.
  useEffect(() => {
    const handler = (payload: { text: string; cursorAtEnd?: boolean }) => {
      setValue(payload.text);
      // Defer focus until after the value has been applied + the height
      // has had a chance to recompute, so the cursor lands at the right
      // visual position.
      requestAnimationFrame(() => {
        const el = inputRef.current;
        if (!el) return;
        el.focus();
        if (payload.cursorAtEnd !== false && typeof window !== 'undefined') {
          // Move caret to end of contenteditable so the user types
          // after the prefix, not in front of it.
          const range = document.createRange();
          const sel = window.getSelection();
          range.selectNodeContents(el);
          range.collapse(false);
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      });
    };
    const unsubscribe = eventBus.on('chat:prefill_compose', handler);
    return () => {
      unsubscribe();
    };
  }, []);

  const hasActiveUploads = uploadProgress.some((p) => p.status === 'uploading');
  const sendActive = !disabled && !isStreaming && value.trim() && pendingUploads === 0 && !hasActiveUploads;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const employeeButton = document.querySelector('[data-employee-button]');

      // Close employee menu when clicking outside
      if (showEmployeeMenu && !employeeButton?.contains(target) && !(target as Element)?.closest('[data-employee-menu]')) {
        setShowEmployeeMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmployeeMenu]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl+Enter always sends; plain Enter sends; Shift+Enter inserts a newline.
    const forceSend = e.key === 'Enter' && (e.metaKey || e.ctrlKey);
    if ((e.key === 'Enter' && !e.shiftKey) || forceSend) {
      e.preventDefault();
      if (value.trim()) {
        handleSendMessage();
      }
    }
  };

  const handleSendMessage = async () => {
    if (!value.trim() || pendingUploads > 0 || hasActiveUploads) return;

    // Build context from selected vault folders, vault files, and inline attachments
    const pickerFileIds = selectedVaultFiles.map((f) => f.id);
    const attachedInlineFiles = Array.from(inlineFiles.values());
    const hasContext = selectedVaultFolders.length > 0 || pickerFileIds.length > 0 || attachedInlineFiles.length > 0;
    const context: ChatContext | undefined = hasContext
      ? {
          ...(selectedVaultFolders.length > 0 && { vault_folder_ids: selectedVaultFolders.map((f) => f.id) }),
          ...(pickerFileIds.length > 0 && {
            vault_file_ids: pickerFileIds,
            file_names: selectedVaultFiles.map((f) => f.name),
          }),
          ...(attachedInlineFiles.length > 0 && {
            inline_files: attachedInlineFiles,
            inline_file_names: attachedInlineFiles.map((f) => f.filename),
          }),
        }
      : undefined;

    const clearVaultState = () => {
      setValue('');
      setAttachments([]);
      setInlineFiles(new Map());
      setPendingUploads(0);
      setUploadProgress([]);
      setSelectedVaultFolders([]);
      setSelectedVaultFiles([]);
      if (inputRef.current) {
        inputRef.current.style.height = '28px';
      }
    };

    // Prefer enhanced callback with context
    if (onMessageWithContext) {
      onMessageWithContext({
        message: value.trim(),
        context,
        model: selectedModel !== 'auto' ? selectedModel : undefined,
      });
      clearVaultState();
      return;
    }

    // Fallback to simple callback if provided
    if (onMessage) {
      onMessage(value.trim());
      clearVaultState();
      return;
    }

    clearVaultState();
  };

  const handleFileSelect = async (files: File[]) => {
    // Client-side validation
    const validFiles: File[] = [];
    const currentCount = attachments.length + selectedVaultFiles.length;
    for (const file of files) {
      if (currentCount + validFiles.length >= MAX_ATTACHMENTS) {
        console.warn(`Maximum ${MAX_ATTACHMENTS} attachments reached — skipping ${file.name}`);
        break;
      }
      if (file.size > ABSOLUTE_MAX_SIZE) {
        console.warn(`Rejected ${file.name}: exceeds 500 MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB)`);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length === 0) return;

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    const fileNames = validFiles.map((file) => file.name);
    setAttachments((prev) => [...prev, ...fileNames]);

    // Process each file with smart method selection
    setPendingUploads((prev) => prev + validFiles.length);
    await Promise.all(
      validFiles.map(async (file) => {
        try {
          if (file.size <= INLINE_MAX_SIZE) {
            // Small files: inline base64
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve((reader.result as string).split(',')[1]);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            setInlineFiles((prev) => {
              const next = new Map(prev);
              next.set(file.name, {
                filename: file.name,
                content_type: file.type || 'application/octet-stream',
                content_base64: base64,
                size_bytes: file.size,
              });
              return next;
            });
          } else if (file.size <= VAULT_DIRECT_MAX) {
            // Medium files: vault direct upload with progress
            const progressId = `upload-${Date.now()}-${file.name}`;
            setUploadProgress((prev) => [...prev, { id: progressId, name: file.name, progress: 0, status: 'uploading' }]);
            try {
              const result = await vaultApi.uploadChatAttachment(file, (progress) => {
                setUploadProgress((prev) => prev.map((p) => (p.id === progressId ? { ...p, progress } : p)));
              });
              setUploadProgress((prev) => prev.map((p) => (p.id === progressId ? { ...p, progress: 100, status: 'completed' } : p)));
              // Add as vault file reference instead of inline
              setSelectedVaultFiles((prev) => [...prev, { id: result.file_id, name: file.name, folderId: '' }]);
              // Remove from inline attachments since it's now a vault reference
              setAttachments((prev) => prev.filter((a) => a !== file.name));
            } catch (err) {
              setUploadProgress((prev) =>
                prev.map((p) => (p.id === progressId ? { ...p, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' } : p)),
              );
              console.warn(`Vault upload failed for ${file.name}, falling back to inline base64`);
              // Fallback: try inline base64 even though it's large
              const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.onerror = reject;
                reader.readAsDataURL(file);
              });
              setInlineFiles((prev) => {
                const next = new Map(prev);
                next.set(file.name, {
                  filename: file.name,
                  content_type: file.type || 'application/octet-stream',
                  content_base64: base64,
                  size_bytes: file.size,
                });
                return next;
              });
            }
          } else {
            // Large files: signed URL upload
            const progressId = `signed-${Date.now()}-${file.name}`;
            setUploadProgress((prev) => [...prev, { id: progressId, name: file.name, progress: 0, status: 'uploading' }]);
            try {
              // v4: use standard upload (signed URL not available)
              const result = await vaultApi.uploadFile(file, undefined, undefined, (progress) => {
                setUploadProgress((prev) => prev.map((p) => (p.id === progressId ? { ...p, progress } : p)));
              });
              setUploadProgress((prev) => prev.map((p) => (p.id === progressId ? { ...p, progress: 100, status: 'completed' } : p)));
              setSelectedVaultFiles((prev) => [...prev, { id: result.file_id, name: file.name, folderId: '' }]);
              setAttachments((prev) => prev.filter((a) => a !== file.name));
            } catch (err) {
              setUploadProgress((prev) =>
                prev.map((p) => (p.id === progressId ? { ...p, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' } : p)),
              );
              console.warn(`Upload failed for ${file.name}`);
            }
          }
        } catch {
          console.warn(`Failed to process ${file.name} — file won't be included in context`);
        } finally {
          setPendingUploads((prev) => prev - 1);
        }
      }),
    );

    // Clean up completed upload progress after a delay
    setTimeout(() => {
      setUploadProgress((prev) => prev.filter((p) => p.status !== 'completed'));
    }, 2000);
  };
  // Keep ref current so stale closures (droppedFiles effect, handlePaste) always call latest version
  handleFileSelectRef.current = handleFileSelect;

  const removeAttachment = (index: number) => {
    const fileName = attachments[index];
    setAttachments((prev) => prev.filter((_, i) => i !== index));
    if (fileName) {
      setInlineFiles((prev) => {
        const next = new Map(prev);
        next.delete(fileName);
        return next;
      });
    }
  };

  const removeUploadProgress = useCallback((id: string) => {
    setUploadProgress((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Clipboard paste handler — intercepts pasted files/images
  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) {
          // For pasted images without a meaningful name, generate one
          if (file.name === 'image.png' || file.name === 'image.jpeg' || !file.name) {
            const ext = file.type.split('/')[1] || 'png';
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            // Rename pasted file with a meaningful timestamp name
            const namedFile = new globalThis.File([file], `pasted-${timestamp}.${ext}`, { type: file.type });
            pastedFiles.push(namedFile);
          } else {
            pastedFiles.push(file);
          }
        }
      }
    }

    if (pastedFiles.length > 0) {
      e.preventDefault(); // Prevent pasting file data as text
      handleFileSelectRef.current(pastedFiles);
    }
    // If no files, let the default paste behavior handle text
  }, []);

  return {
    // refs
    inputRef,
    attachMenuRef,
    // text
    value,
    setValue,
    // attachments (inline)
    attachments,
    removeAttachment,
    uploadProgress,
    removeUploadProgress,
    // vault selection
    selectedVaultFolders,
    setSelectedVaultFolders,
    selectedVaultFiles,
    setSelectedVaultFiles,
    vaultFolders,
    filesByFolder,
    fetchVaultFiles,
    hoveredVaultFolderId,
    setHoveredVaultFolderId,
    // menus
    showAttachMenu,
    setShowAttachMenu,
    showVaultInMenu,
    setShowVaultInMenu,
    showEmployeeMenu,
    setShowEmployeeMenu,
    // model
    aiModels,
    currentModel,
    selectedModel,
    setSelectedModel,
    isDark,
    // agent
    currentAgent,
    // handlers
    handleKeyDown,
    handleSendMessage,
    handleFileSelect,
    handlePaste,
    // derived flags
    sendActive,
    hasActiveUploads,
    pendingUploads,
  };
}
