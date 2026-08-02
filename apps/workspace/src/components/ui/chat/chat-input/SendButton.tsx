"use client";

import { motion } from "framer-motion";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface SendButtonProps {
  isStreaming: boolean;
  disabled: boolean;
  hasText: boolean;
  sendActive: boolean;
  compact: boolean;
  round?: boolean;
  onSend: () => void;
  onStop?: () => void;
}

/** Send / stop control at the right of the composer toolbar. */
export function SendButton({ isStreaming, disabled, hasText, sendActive, compact, round = false, onSend, onStop }: SendButtonProps) {
  if (isStreaming) {
    return (
      <motion.button
        type="button"
        aria-label="Stop generating"
        onClick={() => onStop?.()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "rounded-lg text-base font-normal tracking-[-0.025em] transition-all",
          "flex items-center justify-center",
          compact ? "p-2" : "p-2.5",
        )}
      >
        <div className={cn("w-7 h-7 flex items-center justify-center shadow-sm border bg-foreground text-background border-transparent", round ? "rounded-full" : "rounded-lg")}>
          <Square className="w-3 h-3 fill-current" />
        </div>
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      aria-label="Send message"
      onClick={onSend}
      whileHover={disabled ? {} : { scale: 1.01 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled || !hasText}
      className={cn(
        "rounded-lg text-base font-normal tracking-[-0.025em] transition-all",
        "flex items-center justify-center",
        compact ? "p-2" : "p-2.5",
        sendActive ? "text-foreground hover:bg-accent" : "text-muted-foreground"
      )}
    >
      <div
        className={cn(
          "w-7 h-7 flex items-center justify-center border transition-shadow",
          round ? "rounded-full" : "rounded-lg",
          sendActive ? "bg-foreground text-background border-transparent shadow-md" : "bg-muted text-muted-foreground border-border shadow-sm"
        )}
      >
        <ArrowUp className="w-4 h-4 stroke-current" />
      </div>
    </motion.button>
  );
}
