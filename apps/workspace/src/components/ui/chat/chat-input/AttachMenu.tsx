"use client";

import { useRef, useState, useEffect } from "react";
import type * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  CloudUpload,
  FolderLock,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Check,
  File,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileTypeConfig } from "./file-types";
import type { useComposer } from "./use-composer";

type Composer = ReturnType<typeof useComposer>;

interface AttachMenuProps {
  attachMenuRef: Composer["attachMenuRef"];
  disabled: boolean;
  menuOpensUp: boolean;
  showAttachMenu: boolean;
  setShowAttachMenu: Composer["setShowAttachMenu"];
  showVaultInMenu: boolean;
  setShowVaultInMenu: Composer["setShowVaultInMenu"];
  hoveredVaultFolderId: Composer["hoveredVaultFolderId"];
  setHoveredVaultFolderId: Composer["setHoveredVaultFolderId"];
  vaultFolders: Composer["vaultFolders"];
  filesByFolder: Composer["filesByFolder"];
  fetchVaultFiles: Composer["fetchVaultFiles"];
  selectedVaultFolders: Composer["selectedVaultFolders"];
  setSelectedVaultFolders: Composer["setSelectedVaultFolders"];
  selectedVaultFiles: Composer["selectedVaultFiles"];
  setSelectedVaultFiles: Composer["setSelectedVaultFiles"];
  onFileSelect: Composer["handleFileSelect"];
}

/**
 * Attach control: the "+" button plus its dropdown — Upload file and a
 * nested From-Vault flyout (Level 1 menu → Level 2 folders → Level 3 files).
 */
export function AttachMenu({
  attachMenuRef,
  disabled,
  menuOpensUp,
  showAttachMenu,
  setShowAttachMenu,
  showVaultInMenu,
  setShowVaultInMenu,
  hoveredVaultFolderId,
  setHoveredVaultFolderId,
  vaultFolders,
  filesByFolder,
  fetchVaultFiles,
  selectedVaultFolders,
  setSelectedVaultFolders,
  selectedVaultFiles,
  setSelectedVaultFiles,
  onFileSelect,
}: AttachMenuProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [flipFilesLeft, setFlipFilesLeft] = useState(false);

  // When the vault submenu opens, decide whether the Level-3 files panel would
  // overflow the right viewport edge — if so, fly it out to the left instead.
  useEffect(() => {
    if (!showVaultInMenu) return;
    const el = attachMenuRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const PANEL = 224; // w-56
    const level3Left = rect.left + PANEL + 6; // Level-2 width + gap
    setFlipFilesLeft(level3Left + PANEL > window.innerWidth - 8);
  }, [showVaultInMenu, attachMenuRef]);

  return (
    <div className="relative" ref={attachMenuRef}>
      <motion.button
        type="button"
        aria-label="Attach files"
        aria-haspopup="menu"
        aria-expanded={showAttachMenu}
        onClick={disabled ? undefined : (e: React.MouseEvent) => {
          e.stopPropagation();
          setShowAttachMenu((prev) => {
            if (prev) setShowVaultInMenu(false);
            return !prev;
          });
        }}
        whileTap={disabled ? {} : { scale: 0.94 }}
        disabled={disabled}
        className={cn(
          "p-1 rounded transition-colors relative group flex items-center justify-center",
          disabled
            ? "text-muted-foreground cursor-default"
            : showAttachMenu
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
      >
        <Plus className={cn("w-4 h-4 stroke-current fill-none transition-transform duration-200", showAttachMenu && "rotate-45")} />
      </motion.button>

      <AnimatePresence>
        {showAttachMenu && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
            transition={{ duration: 0.15 }}
            role="menu"
            className={cn(
              "absolute left-0 w-56 backdrop-blur-xl z-[100] shadow-lg border rounded-lg",
              menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
              "bg-popover border-border"
            )}
          >
            <div className="py-1">
              {/* Upload file */}
              <motion.div
                role="menuitem"
                tabIndex={-1}
                className="flex items-center gap-2.5 mx-1.5 px-2 py-1.5 text-sm transition-all cursor-pointer font-normal tracking-[-0.07em] rounded-lg text-foreground hover:bg-accent"
                onClick={() => {
                  fileInputRef.current?.click();
                  setShowAttachMenu(false);
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0 }}
              >
                <CloudUpload className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                <span className="flex-1 min-w-0">Upload file</span>
              </motion.div>

              {/* Vault section divider */}
              <div className="my-1 mx-1.5 border-t border-border" />

              {/* Vault item — opens submenu to the right */}
              <motion.div
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={showVaultInMenu}
                tabIndex={-1}
                className={cn(
                  "relative flex items-center gap-2.5 mx-1.5 px-2 py-1.5 text-sm transition-all cursor-pointer font-normal tracking-[-0.07em] rounded-lg text-foreground hover:bg-accent",
                  showVaultInMenu && "bg-accent"
                )}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setShowVaultInMenu((prev) => !prev);
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.03 }}
              >
                <FolderLock className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                <span className="flex-1 min-w-0">
                  {(() => {
                    const total = selectedVaultFolders.length + selectedVaultFiles.length;
                    return total > 0 ? `Vault (${total})` : 'From Vault';
                  })()}
                </span>
                <ChevronDown className={cn("w-3 h-3 text-muted-foreground transition-transform", showVaultInMenu && "rotate-180")} />
              </motion.div>
            </div>

            {/* Vault submenu — folders panel (Level 2) below Level 1 + files panel (Level 3) to the right */}
            <AnimatePresence>
              {showVaultInMenu && (
                <div
                  className="relative z-[101]"
                  onMouseLeave={() => setHoveredVaultFolderId(null)}
                >
                  {/* Level 2: Folders panel — below the "From Vault" row */}
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="mt-1 w-full backdrop-blur-xl shadow-lg border rounded-lg bg-popover border-border"
                  >
                    <div className="py-1">
                      <div className="max-h-64 overflow-y-auto scrollbar-thin py-0.5">
                        {vaultFolders.length === 0 ? (
                          <div className="text-center py-3 px-3 text-muted-foreground">
                            <p className="text-xs font-normal tracking-[-0.07em]">No folders in Vault</p>
                          </div>
                        ) : (
                          vaultFolders.map((folder) => {
                            const isFolderSelected = selectedVaultFolders.some((sf) => sf.id === folder.id);
                            const isHovered = hoveredVaultFolderId === folder.id;
                            const FolderIcon = isHovered ? FolderOpen : Folder;
                            return (
                              <div
                                key={folder.id}
                                onMouseEnter={() => {
                                  setHoveredVaultFolderId(folder.id);
                                  fetchVaultFiles(folder.id).catch(() => {});
                                }}
                              >
                                <div
                                  role="menuitemcheckbox"
                                  aria-checked={isFolderSelected}
                                  title={folder.name}
                                  className={cn(
                                    "flex items-center gap-1.5 mx-1.5 px-2 py-1.5 text-sm transition-all cursor-pointer font-normal tracking-[-0.07em] rounded-lg",
                                    (isFolderSelected || isHovered)
                                      ? "bg-accent text-foreground"
                                      : "text-foreground hover:bg-accent"
                                  )}
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    if (!isFolderSelected) {
                                      setSelectedVaultFolders((prev) => [...prev, {
                                        id: folder.id,
                                        name: folder.name,
                                        path: folder.path,
                                        fileCount: folder.fileCount || 0,
                                      }]);
                                    } else {
                                      setSelectedVaultFolders((prev) => prev.filter((sf) => sf.id !== folder.id));
                                    }
                                  }}
                                >
                                  <FolderIcon className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
                                  <span className="flex-1 min-w-0 truncate">{folder.name}</span>
                                  <span className="text-xs flex-shrink-0 text-muted-foreground/60">{folder.fileCount || 0}</span>
                                  {isFolderSelected && (
                                    <Check className="w-3 h-3 flex-shrink-0 text-foreground" />
                                  )}
                                  <ChevronRight className="w-3 h-3 flex-shrink-0 text-muted-foreground/50" />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                      {(selectedVaultFolders.length > 0 || selectedVaultFiles.length > 0) && (
                        <div className="mx-1.5 mt-1 pt-1 border-t border-border px-2 py-1.5">
                          <button
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              setSelectedVaultFolders([]);
                              setSelectedVaultFiles([]);
                            }}
                            className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
                          >
                            Clear all ({selectedVaultFolders.length + selectedVaultFiles.length})
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Level 3: Files panel — flies out to the right of Level 2 */}
                  <AnimatePresence>
                    {hoveredVaultFolderId && (() => {
                      const folderFiles = filesByFolder.get(hoveredVaultFolderId) || [];
                      const hoveredFolder = vaultFolders.find((f) => f.id === hoveredVaultFolderId);
                      return (
                        <motion.div
                          key={hoveredVaultFolderId}
                          initial={{ opacity: 0, x: flipFilesLeft ? 4 : -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: flipFilesLeft ? 4 : -4 }}
                          transition={{ duration: 0.1 }}
                          className={cn("absolute top-0 z-[102]", flipFilesLeft ? "right-full" : "left-full")}
                          style={flipFilesLeft ? { paddingRight: '6px' } : { paddingLeft: '6px' }}
                        >
                          <div className="w-56 backdrop-blur-xl shadow-lg border rounded-lg bg-popover border-border">
                          <div className="py-1">
                            {/* Folder name header */}
                            <div className="px-3 py-1.5 border-b border-border mb-0.5">
                              <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">{hoveredFolder?.name}</span>
                            </div>
                            <div className="max-h-52 overflow-y-auto scrollbar-thin py-0.5">
                              {folderFiles.length === 0 ? (
                                <div className="text-center py-3 px-3 text-muted-foreground">
                                  <p className="text-xs font-normal tracking-[-0.07em]">No files</p>
                                </div>
                              ) : (
                                folderFiles.map((file) => {
                                  const isFileSelected = selectedVaultFiles.some((sf) => sf.id === file.file_id);
                                  const fileConfig = getFileTypeConfig(file.name);
                                  const FileIcon = fileConfig.icon || File;
                                  return (
                                    <div
                                      key={file.file_id}
                                      role="menuitemcheckbox"
                                      aria-checked={isFileSelected}
                                      title={file.name}
                                      className={cn(
                                        "flex items-center gap-1.5 mx-1.5 px-2 py-1.5 text-sm transition-all cursor-pointer font-normal tracking-[-0.07em] rounded-lg",
                                        isFileSelected
                                          ? "bg-accent text-foreground"
                                          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                                      )}
                                      onClick={(e: React.MouseEvent) => {
                                        e.stopPropagation();
                                        if (!isFileSelected) {
                                          setSelectedVaultFiles((prev) => [...prev, { id: file.file_id, name: file.name, folderId: hoveredVaultFolderId }]);
                                        } else {
                                          setSelectedVaultFiles((prev) => prev.filter((sf) => sf.id !== file.file_id));
                                        }
                                      }}
                                    >
                                      {fileConfig.logo ? (
                                        <img src={fileConfig.logo} alt={fileConfig.label} className="w-3.5 h-3.5 flex-shrink-0 object-contain" />
                                      ) : (
                                        <FileIcon className={cn("w-3.5 h-3.5 flex-shrink-0", fileConfig.color)} />
                                      )}
                                      <span className="flex-1 min-w-0 truncate">{file.name}</span>
                                      {isFileSelected && (
                                        <Check className="w-3 h-3 flex-shrink-0 text-foreground" />
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.xls,.xlsx,.ppt,.pptx,.csv,.json,.md,.xml,.yaml,.yml,.mp3,.wav,.mp4,.mov,.zip,.rar"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const files = Array.from(e.target.files || []);
          if (files.length > 0) {
            onFileSelect(files);
          }
          e.target.value = '';
        }}
      />
    </div>
  );
}
