"use client";

import { cn } from "@/lib/utils";
import { RichTextInput } from "../primitives/rich-text-input";
import { AttachmentProgressBar } from "./attachment-progress-bar";
import { useComposer, type ChatMessageWithContext } from "./chat-input/use-composer";
import { AttachmentChips } from "./chat-input/AttachmentChips";
import { VaultReferencePills } from "./chat-input/VaultReferencePills";
import { AttachMenu } from "./chat-input/AttachMenu";
import { ModelSelector } from "./chat-input/ModelSelector";
import { SendButton } from "./chat-input/SendButton";

export type { ChatMessageWithContext };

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
    /** Called when user clicks the stop button to cancel the active stream */
    onStop?: () => void;
    /** When true, shows a thinking indicator */
    isThinking?: boolean;
    /** Current thought being processed (shown as subtle hint) */
    currentThought?: string | null;
    /** When true, model menu opens upward instead of downward */
    menuOpensUp?: boolean;
    /** Files dropped onto the parent container — merged into the attachment list */
    droppedFiles?: File[];
    /** Called once dropped files have been consumed so the parent can clear them */
    onDroppedFilesConsumed?: () => void;
    /** Additional class names for the outer container */
    className?: string;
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
    onStop,
    menuOpensUp = false,
    droppedFiles,
    onDroppedFilesConsumed,
    className: containerClassName,
}: AnimatedAIChatProps) {
    const c = useComposer({
        compact,
        disabled,
        isStreaming,
        typewriterText,
        defaultEmployeeId,
        droppedFiles,
        onDroppedFilesConsumed,
        onMessage,
        onMessageWithContext,
    });

    // Dynamic placeholder — no "AI is responding" during streaming, input stays usable
    const dynamicPlaceholder = customPlaceholder || "Ask Cy anything...";

    const hasReferences =
        c.attachments.length > 0 || c.selectedVaultFolders.length > 0 || c.selectedVaultFiles.length > 0;

    return (
        <div className={cn("w-full relative overscroll-none", compact ? "max-w-xl mx-auto" : "")}>
            <div className="relative">
                <div
                    className={cn(
                        "relative rounded-lg border shadow-sm flex flex-col justify-end min-h-[60px] overscroll-none backdrop-blur-xl select-none",
                        "bg-muted/90 border-border",
                        "transition-[border-color,box-shadow] duration-150 focus-within:border-ring/60 focus-within:ring-1 focus-within:ring-ring/30",
                        compact ? "max-h-[320px]" : "max-h-[360px]",
                        containerClassName
                    )}
                >
                    <AttachmentChips
                        attachments={c.attachments}
                        compact={compact}
                        menuOpensUp={menuOpensUp}
                        onRemove={c.removeAttachment}
                    />

                    <VaultReferencePills
                        folders={c.selectedVaultFolders}
                        files={c.selectedVaultFiles}
                        hasAttachments={c.attachments.length > 0}
                        compact={compact}
                        menuOpensUp={menuOpensUp}
                        onRemoveFolder={(id) => c.setSelectedVaultFolders((prev) => prev.filter((f) => f.id !== id))}
                        onRemoveFile={(id) => c.setSelectedVaultFiles((prev) => prev.filter((f) => f.id !== id))}
                    />

                    {/* Upload progress indicators */}
                    {c.uploadProgress.length > 0 && (
                        <div className={cn(compact ? "px-2" : "px-3", "pb-1")}>
                            <AttachmentProgressBar attachments={c.uploadProgress} onRemove={c.removeUploadProgress} />
                        </div>
                    )}

                    <div className={cn("p-0.5", hasReferences ? "pt-0" : "")}>
                        <div className="flex items-center gap-0.5">
                            <RichTextInput
                                ref={c.inputRef}
                                value={typewriterText !== undefined ? typewriterText : c.value}
                                onChange={(newValue) => {
                                    if (typewriterText === undefined) {
                                        c.setValue(newValue);
                                    }
                                }}
                                onKeyDown={c.handleKeyDown}
                                onPaste={c.handlePaste}
                                placeholder={
                                    typewriterText !== undefined ? "" : (
                                        isStreaming ? dynamicPlaceholder : (
                                            customPlaceholder || (
                                                c.currentAgent ? "Ask Cy anything..." : "How can we help today?"
                                            )
                                        )
                                    )
                                }
                                disabled={disabled}
                                containerClassName="flex-1"
                                className={cn(
                                    "w-full select-text",
                                    compact ? "px-2 py-1 text-base" : "px-3 py-2 text-base",
                                    "bg-transparent",
                                    "border-none",
                                    "!text-foreground",
                                    "tracking-[-0.07em]",
                                    compact ? "min-h-[24px]" : "min-h-[28px]",
                                    disabled && "cursor-not-allowed opacity-50"
                                )}
                                minHeight={compact ? "24px" : "28px"}
                                showRing={false}
                            />
                        </div>
                    </div>

                    <div className={cn("flex items-center justify-between gap-3", compact ? "p-2" : "p-2.5")}>
                        <div className="flex items-center gap-2.5">
                            {(!compact || showFileUpload) && (
                                <AttachMenu
                                    attachMenuRef={c.attachMenuRef}
                                    disabled={disabled}
                                    menuOpensUp={menuOpensUp}
                                    showAttachMenu={c.showAttachMenu}
                                    setShowAttachMenu={c.setShowAttachMenu}
                                    showVaultInMenu={c.showVaultInMenu}
                                    setShowVaultInMenu={c.setShowVaultInMenu}
                                    hoveredVaultFolderId={c.hoveredVaultFolderId}
                                    setHoveredVaultFolderId={c.setHoveredVaultFolderId}
                                    vaultFolders={c.vaultFolders}
                                    filesByFolder={c.filesByFolder}
                                    fetchVaultFiles={c.fetchVaultFiles}
                                    selectedVaultFolders={c.selectedVaultFolders}
                                    setSelectedVaultFolders={c.setSelectedVaultFolders}
                                    selectedVaultFiles={c.selectedVaultFiles}
                                    setSelectedVaultFiles={c.setSelectedVaultFiles}
                                    onFileSelect={c.handleFileSelect}
                                />
                            )}
                            {!compact && c.value.trim() && (
                                <span className="hidden md:inline text-[10px] leading-none text-muted-foreground/50 tracking-[-0.04em] select-none whitespace-nowrap">
                                    Enter to send
                                    <span className="mx-1.5 text-muted-foreground/30">·</span>
                                    Shift + Enter for new line
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5">
                            {(!compact || showFileUpload) && !hideEmployeeSelector && (
                                <ModelSelector
                                    aiModels={c.aiModels}
                                    currentModel={c.currentModel}
                                    selectedModel={c.selectedModel}
                                    setSelectedModel={c.setSelectedModel}
                                    showEmployeeMenu={c.showEmployeeMenu}
                                    setShowEmployeeMenu={c.setShowEmployeeMenu}
                                    disabled={disabled}
                                    menuOpensUp={menuOpensUp}
                                    isDark={c.isDark}
                                />
                            )}

                            <SendButton
                                isStreaming={isStreaming}
                                disabled={disabled}
                                hasText={!!c.value.trim()}
                                sendActive={!!c.sendActive}
                                compact={compact}
                                onSend={c.handleSendMessage}
                                onStop={onStop}
                            />
                        </div>
                    </div>
                </div>
            </div>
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
