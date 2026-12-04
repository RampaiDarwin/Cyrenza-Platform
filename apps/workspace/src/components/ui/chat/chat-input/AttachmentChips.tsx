"use client";

import { motion, AnimatePresence } from "framer-motion";
import { File, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Tooltip } from "../../overlay/tooltip";
import { getFileTypeConfig } from "./file-types";

interface AttachmentChipsProps {
  attachments: string[];
  compact: boolean;
  menuOpensUp: boolean;
  onRemove: (index: number) => void;
}

/** Row of inline-file attachment pills shown at the top of the composer. */
export function AttachmentChips({ attachments, compact, menuOpensUp, onRemove }: AttachmentChipsProps) {
  return (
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
                key={file}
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
                  <span className="font-normal truncate min-w-0 text-xs tracking-[-0.025em] leading-none">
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
                  onClick={() => onRemove(index)}
                  aria-label={`Remove ${file}`}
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
