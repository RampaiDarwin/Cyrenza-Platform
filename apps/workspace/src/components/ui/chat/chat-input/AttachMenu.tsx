"use client";

import { useEffect, useRef } from "react";
import type * as React from "react";
import { motion } from "framer-motion";
import { Plus, CloudArrowUp as CloudUpload, FolderLock, CaretDown as ChevronDown, Folder, FolderOpen, Check, File } from "@phosphor-icons/react";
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
  onFolderSelect: Composer["handleFolderSelect"];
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
  onFolderSelect,
}: AttachMenuProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const selectedCount = selectedVaultFolders.length + selectedVaultFiles.length;
  useEffect(() => {
    if (showAttachMenu) attachMenuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [showAttachMenu, attachMenuRef]);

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
          "ui-control-copy flex h-8 w-8 items-center justify-center rounded-md transition-colors",
          disabled
            ? "text-muted-foreground cursor-default"
            : showAttachMenu
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Plus className="h-4 w-4" />
      </motion.button>

      {showAttachMenu && !disabled && (
          <div
            role="menu"
            aria-label="Attach files"
            onBlur={(event) => {
              if (event.relatedTarget && !attachMenuRef.current?.contains(event.relatedTarget as Node)) { setShowAttachMenu(false); setShowVaultInMenu(false); }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault(); setShowAttachMenu(false); setShowVaultInMenu(false);
                attachMenuRef.current?.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')?.focus();
              } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
                const current = items.indexOf(document.activeElement as HTMLButtonElement);
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
                  : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
                items[next]?.focus();
              }
            }}
            className={cn(
              "absolute left-0 z-[100] w-64 overflow-hidden rounded-lg border border-border/40 bg-popover p-1 shadow-md",
              menuOpensUp ? "bottom-full mb-2" : "top-full mt-2"
            )}
          >
              <button
                type="button"
                role="menuitem"
                className="ui-control-copy flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1 text-left text-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                onClick={() => {
                  fileInputRef.current?.click();
                  setShowAttachMenu(false);
                }}
              >
                <CloudUpload className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                <span className="ui-control-copy min-w-0 flex-1 text-foreground">Upload file</span>
              </button>

              <button type="button" role="menuitem"
                className="ui-control-copy flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                onClick={() => { folderInputRef.current?.click(); setShowAttachMenu(false); }}>
                <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />Upload folder
              </button>

              <button
                type="button"
                role="menuitem"
                aria-expanded={showVaultInMenu}
                className={cn(
                  "ui-control-copy flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1 text-left text-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
                  showVaultInMenu && "bg-accent"
                )}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setShowVaultInMenu((prev) => !prev);
                }}
              >
                <FolderLock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                <span className="ui-control-copy min-w-0 flex-1 text-foreground">
                  Existing files
                </span>
                {selectedCount > 0 && <span className=" text-muted-foreground">{selectedCount}</span>}
                <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform", showVaultInMenu && "rotate-180")} />
              </button>

              {showVaultInMenu && (
                  <div
                    className="mt-1 overflow-hidden border-t border-border/70"
                  >
                    <div className="flex items-center justify-between border-b border-border/70 px-2 py-1.5">
                      <span className="ui-control-copy text-xs font-medium text-muted-foreground">File folders</span>
                      {selectedCount > 0 && (
                        <button
                          type="button"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            setSelectedVaultFolders([]);
                            setSelectedVaultFiles([]);
                          }}
                          className="ui-control-copy text-muted-foreground hover:text-foreground"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="max-h-56 overflow-y-auto p-1">
                      {vaultFolders.length === 0 ? (
                        <div className="px-3 py-4 text-center">
                          <p className="ui-control-copy text-muted-foreground">No saved folders</p>
                        </div>
                      ) : (
                        vaultFolders.map((folder) => {
                          const isFolderSelected = selectedVaultFolders.some((selected) => selected.id === folder.id);
                          const isExpanded = hoveredVaultFolderId === folder.id;
                          const folderFiles = filesByFolder.get(folder.id) || [];
                          const FolderIcon = isExpanded ? FolderOpen : Folder;

                          return (
                            <div key={folder.id} className="border-b border-border/50 last:border-0">
                              <div className="flex items-center gap-1 py-1">
                                <button
                                  type="button"
                                  aria-pressed={isFolderSelected}
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    if (isFolderSelected) {
                                      setSelectedVaultFolders((prev) => prev.filter((selected) => selected.id !== folder.id));
                                    } else {
                                      setSelectedVaultFolders((prev) => [...prev, {
                                        id: folder.id,
                                        name: folder.name,
                                        path: folder.path,
                                        fileCount: folder.fileCount || 0,
                                      }]);
                                    }
                                  }}
                                  className={cn(
                                    "ui-control-copy flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
                                    isFolderSelected && "bg-accent"
                                  )}
                                >
                                  <FolderIcon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                  <span className="ui-control-copy min-w-0 flex-1 truncate text-foreground">{folder.name}</span>
                                  <span className=" tabular-nums text-muted-foreground">{folder.fileCount || 0}</span>
                                  <span className={cn(
                                    "flex h-4 w-4 items-center justify-center rounded border border-border",
                                    isFolderSelected && "border-foreground bg-foreground text-background"
                                  )}>
                                    {isFolderSelected && <Check className="h-3 w-3" />}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  aria-label={`${isExpanded ? "Hide" : "Show"} files in ${folder.name}`}
                                  aria-expanded={isExpanded}
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    const nextId = isExpanded ? null : folder.id;
                                    setHoveredVaultFolderId(nextId);
                                    if (nextId) fetchVaultFiles(folder.id).catch(() => {});
                                  }}
                                  className="ui-control-copy flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-180")} />
                                </button>
                              </div>

                              {isExpanded && (
                                <div className="mb-1 ml-6 space-y-0.5 border-l border-border pl-2">
                                  {folderFiles.length === 0 ? (
                                    <p className="ui-control-copy px-2 py-2 text-muted-foreground">No files in this folder</p>
                                  ) : (
                                    folderFiles.map((file) => {
                                      const isFileSelected = selectedVaultFiles.some((selected) => selected.id === file.file_id);
                                      const fileConfig = getFileTypeConfig(file.name);
                                      const FileIcon = fileConfig.icon || File;

                                      return (
                                        <button
                                          key={file.file_id}
                                          type="button"
                                          aria-pressed={isFileSelected}
                                          onClick={(e: React.MouseEvent) => {
                                            e.stopPropagation();
                                            if (isFileSelected) {
                                              setSelectedVaultFiles((prev) => prev.filter((selected) => selected.id !== file.file_id));
                                            } else {
                                              setSelectedVaultFiles((prev) => [...prev, {
                                                id: file.file_id,
                                                name: file.name,
                                                folderId: folder.id,
                                              }]);
                                            }
                                          }}
                                          className={cn(
                                            "ui-control-copy flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
                                            isFileSelected && "bg-accent"
                                          )}
                                        >
                                          {fileConfig.logo ? (
                                            <img src={fileConfig.logo} alt="" className="h-3.5 w-3.5 flex-shrink-0 object-contain" />
                                          ) : (
                                            <FileIcon className={cn("h-3.5 w-3.5 flex-shrink-0", fileConfig.color)} />
                                          )}
                                          <span className="ui-control-copy min-w-0 flex-1 truncate text-foreground">{file.name}</span>
                                          {isFileSelected && <Check className="h-3.5 w-3.5 text-foreground" />}
                                        </button>
                                      );
                                    })
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
              )}
          </div>
      )}

      {/* Hidden file input */}
      <input ref={folderInputRef} type="file" multiple hidden aria-label="Upload instruction folder" {...{ webkitdirectory: '', directory: '' }}
        onChange={(event) => { void onFolderSelect(Array.from(event.target.files || [])); event.target.value = ''; }} />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        aria-label="Upload instruction files"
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
