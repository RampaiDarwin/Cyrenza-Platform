"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Folder, File, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Tooltip } from "../../overlay/tooltip";
import { getFileTypeConfig } from "./file-types";

interface VaultFolderRef {
  id: string;
  name: string;
  path: string;
  fileCount: number;
}

interface VaultFileRef {
  id: string;
  name: string;
  folderId: string;
}

interface VaultReferencePillsProps {
  folders: VaultFolderRef[];
  files: VaultFileRef[];
  hasAttachments: boolean;
  compact: boolean;
  menuOpensUp: boolean;
  onRemoveFolder: (id: string) => void;
  onRemoveFile: (id: string) => void;
}

/** Pills for selected vault folders + files referenced as context. */
export function VaultReferencePills({
  folders,
  files,
  hasAttachments,
  compact,
  menuOpensUp,
  onRemoveFolder,
  onRemoveFile,
}: VaultReferencePillsProps) {
  return (
    <AnimatePresence>
      {(folders.length > 0 || files.length > 0) && (
        <motion.div
          className={cn("flex gap-1.5 flex-wrap", compact ? "px-2 pt-2 pb-1" : "px-3 pt-2 pb-1", hasAttachments && "pt-0")}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          {folders.map((folder) => (
            <motion.div
              key={`vf-${folder.id}`}
              className={cn(
                "inline-flex items-center gap-1.5 px-2 py-1 rounded border max-w-[180px]",
                "bg-card text-foreground border-border hover:bg-accent/50 transition-colors"
              )}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Folder className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
              <Tooltip content={folder.path || folder.name} position={menuOpensUp ? "bottom" : "top"}>
                <span className="font-normal truncate min-w-0 text-xs tracking-[-0.025em] leading-none">
                  {folder.name.length > 18 ? `${folder.name.substring(0, 15)}...` : folder.name}
                </span>
              </Tooltip>
              {folder.fileCount > 0 && (
                <span className="text-xs text-muted-foreground/60 flex-shrink-0">{folder.fileCount}</span>
              )}
              <button
                onClick={() => onRemoveFolder(folder.id)}
                aria-label={`Remove folder ${folder.name}`}
                className="ui-control-copy text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0 ml-auto rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
          {files.map((file) => {
            const config = getFileTypeConfig(file.name);
            const FileIcon = config.icon || File;
            return (
              <motion.div
                key={`vfl-${file.id}`}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2 py-1 rounded border max-w-[180px]",
                  "bg-card text-foreground border-border hover:bg-accent/50 transition-colors"
                )}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                {config.logo ? (
                  <img src={config.logo} alt={config.label} className="w-3.5 h-3.5 flex-shrink-0 object-contain" />
                ) : (
                  <FileIcon className={cn("w-3.5 h-3.5 flex-shrink-0", config.color)} />
                )}
                <Tooltip content={file.name} position={menuOpensUp ? "bottom" : "top"}>
                  <span className="font-normal truncate min-w-0 text-xs tracking-[-0.025em] leading-none">
                    {(() => {
                      if (file.name.length <= 18) return file.name;
                      const dot = file.name.lastIndexOf('.');
                      const ext = dot > 0 ? file.name.substring(dot) : '';
                      const base = dot > 0 ? file.name.substring(0, dot) : file.name;
                      const avail = 18 - ext.length - 3;
                      return avail > 0 ? `${base.substring(0, avail)}...${ext}` : `${file.name.substring(0, 15)}...`;
                    })()}
                  </span>
                </Tooltip>
                <button
                  onClick={() => onRemoveFile(file.id)}
                  aria-label={`Remove ${file.name}`}
                  className="ui-control-copy text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0 ml-auto rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
