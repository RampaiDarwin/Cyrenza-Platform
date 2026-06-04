"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import type { ModelOption } from "./provider-logos";

interface ModelSelectorProps {
  aiModels: ModelOption[];
  currentModel: ModelOption;
  selectedModel: string;
  setSelectedModel: (modelId: string) => void;
  showEmployeeMenu: boolean;
  setShowEmployeeMenu: Dispatch<SetStateAction<boolean>>;
  disabled: boolean;
  menuOpensUp: boolean;
  isDark: boolean;
}

/** Model picker (Auto + available chat models) on the composer toolbar. */
export function ModelSelector({
  aiModels,
  currentModel,
  selectedModel,
  setSelectedModel,
  showEmployeeMenu,
  setShowEmployeeMenu,
  disabled,
  menuOpensUp,
  isDark,
}: ModelSelectorProps) {
  return (
    <div className="relative">
      <motion.button
        type="button"
        data-employee-button
        aria-label={`Model: ${currentModel.name}`}
        aria-haspopup="listbox"
        aria-expanded={showEmployeeMenu}
        onClick={(e: React.MouseEvent) => {
          if (!disabled) {
            e.stopPropagation();
            setShowEmployeeMenu((prev) => !prev);
          }
        }}
        whileTap={disabled ? {} : { scale: 0.94 }}
        disabled={disabled}
        className={cn(
          "flex items-center gap-1.5 px-2 py-1 text-base rounded transition-colors",
          disabled
            ? "text-muted-foreground cursor-not-allowed"
            : showEmployeeMenu
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
      >
        {/* Only show model logo in the button */}
        <div className="flex items-center flex-shrink-0">
          {currentModel.id === 'auto' ? (
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">✦</span>
          ) : currentModel.logo ? (
            <img
              src={isDark && currentModel.logoDark ? currentModel.logoDark : currentModel.logo}
              alt={currentModel.provider}
              className={cn("w-4 h-4 object-contain", isDark && currentModel.invertInDark && !currentModel.logoDark && "invert")}
            />
          ) : null}
        </div>
        <span className="font-normal tracking-[-0.07em] text-xs">{currentModel.name}</span>
        <ChevronDown className={cn("w-3 h-3 transition-transform duration-200", !disabled && showEmployeeMenu && "rotate-180")} />
      </motion.button>

      <AnimatePresence>
        {showEmployeeMenu && !disabled && (
          <motion.div
            data-employee-menu
            className={cn(
              "absolute right-0 w-64 backdrop-blur-xl z-[100] shadow-lg border overflow-hidden rounded-lg",
              menuOpensUp ? "bottom-full mb-1" : "top-full mt-1",
              "bg-popover border-border"
            )}
            initial={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: menuOpensUp ? 5 : -5 }}
            transition={{ duration: 0.15 }}
          >
            <div role="listbox" aria-label="Select model" className="py-1 max-h-[300px] overflow-y-auto scrollbar-hide bg-popover">
              {aiModels.map((model, index) => (
                <motion.div
                  key={model.id}
                  role="option"
                  aria-selected={selectedModel === model.id}
                  className={cn(
                    "flex items-center gap-2.5 mx-1.5 px-2 py-1.5 text-xs transition-all cursor-pointer font-normal tracking-[-0.07em] rounded-lg",
                    selectedModel === model.id ? "bg-accent text-foreground" : "text-foreground hover:bg-accent"
                  )}
                  onClick={() => {
                    setSelectedModel(model.id);
                    setShowEmployeeMenu(false);
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.015 }}
                >
                  {/* Provider logo (or Auto glyph) in a consistent square slot */}
                  <div className="flex items-center justify-center flex-shrink-0 w-6 h-6">
                    {model.id === 'auto' ? (
                      <span className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">✦</span>
                    ) : model.logo ? (
                      <img
                        src={isDark && model.logoDark ? model.logoDark : model.logo}
                        alt={model.provider}
                        className={cn("w-5 h-5 object-contain", isDark && model.invertInDark && !model.logoDark && "invert")}
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-normal tracking-[-0.07em] truncate">{model.name}</div>
                    <div className="text-xs tracking-[-0.07em] truncate text-muted-foreground">{model.description}</div>
                  </div>
                  {selectedModel === model.id && (
                    <Check className="w-3 h-3 flex-shrink-0 text-foreground" />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
