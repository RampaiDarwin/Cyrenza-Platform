"use client";

import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/store/theme";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dotted-dialog";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  isLoading?: boolean;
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
}: ConfirmDeleteModalProps) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === "dark";

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={cn(
          "sm:max-w-sm border shadow-xl",
          isDark ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-white border-gray-200"
        )}
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0",
                isDark ? "bg-red-500/10" : "bg-red-50"
              )}
            >
              <Trash2
                className={cn(
                  "w-4 h-4",
                  isDark ? "text-red-400" : "text-red-600"
                )}
              />
            </div>
            <div>
              <DialogTitle
                className={cn(
                  "text-sm font-normal tracking-tighter",
                  isDark ? "text-gray-100" : "text-gray-900"
                )}
              >
                {title}
              </DialogTitle>
              <DialogDescription
                className={cn(
                  "text-xs font-normal tracking-tighter mt-0.5",
                  isDark ? "text-gray-500" : "text-gray-500"
                )}
              >
                {description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {itemName && (
          <p
            className={cn(
              "text-sm font-normal tracking-tighter py-2",
              isDark ? "text-gray-300" : "text-gray-700"
            )}
          >
            Are you sure you want to delete{" "}
            <span className={cn("font-medium", isDark ? "text-gray-100" : "text-gray-900")}>
              "{itemName}"
            </span>
            ?
          </p>
        )}

        <div
          className={cn(
            "flex justify-end gap-2 pt-3 border-t",
            isDark ? "border-[#2a2a2a]" : "border-gray-100"
          )}
        >
          <button
            onClick={onClose}
            disabled={isLoading}
            className={cn(
              "px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors border",
              isDark
                ? "text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]"
                : "text-gray-700 bg-white border-gray-300 hover:bg-gray-50",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={cn(
              "px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors",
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
