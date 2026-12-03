"use client";

import { Trash as Trash2 } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./dotted-dialog";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  /** Some callers close only after the server confirms success. */
  closeOnConfirm?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Item",
  description = "This action cannot be undone.",
  itemName,
  confirmLabel = "Delete",
  isLoading = false,
  closeOnConfirm = true,
}: ConfirmDeleteModalProps) {
  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch (error) {
      console.warn('Confirm action failed:', (error as Error)?.message);
    }
    if (closeOnConfirm) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => { if (!isLoading) onClose(); }}>
      <DialogContent className="sm:max-w-sm border shadow-xl bg-background border-border">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-red-500/10 dark:bg-red-500/20">
              <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {title}
              </DialogTitle>
              <DialogDescription className="text-xs font-normal tracking-[-0.025em] mt-0.5 text-muted-foreground">
                {description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {itemName && (
          <p className="text-sm font-normal tracking-[-0.025em] py-2 text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-normal text-foreground">
              &ldquo;{itemName}&rdquo;
            </span>
            ?
          </p>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <button
            onClick={onClose}
            disabled={isLoading}
            className={cn(
              "ui-control-copy px-3 py-1.5    transition-colors border rounded-sm",
              "text-muted-foreground bg-muted border-border hover:bg-accent",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={cn(
              "ui-control-copy px-3 py-1.5    transition-colors rounded-sm",
              "bg-red-600 text-white hover:bg-red-700",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            {isLoading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
