"use client";

import * as React from "react";
import { Switch as ArkSwitch } from "@ark-ui/react/switch";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

/**
 * Toggle Switch Component
 * 
 * Uses Ark UI Switch for accessibility and state management.
 * Styled to match Cyrenza design system (no blue - uses foreground colors).
 */
const Switch = React.forwardRef<HTMLLabelElement, SwitchProps>(
  ({ checked, onCheckedChange, disabled = false, className, id }, ref) => {
    return (
      <ArkSwitch.Root
        ref={ref}
        id={id}
        checked={checked}
        onCheckedChange={(details: { checked: boolean }) => onCheckedChange?.(details.checked)}
        disabled={disabled}
        className={cn("inline-flex items-center", className)}
      >
        <ArkSwitch.Control
          className={cn(
            "relative inline-flex w-8 h-4 p-0.5 items-center rounded-full transition-colors duration-200 ease-in-out",
            "bg-[hsl(var(--border-strong))]",
            "data-[state=checked]:bg-foreground",
            "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          )}
        >
          <ArkSwitch.Thumb
            className={cn(
              "w-3 h-3 rounded-full shadow-sm transition-transform duration-200 ease-in-out",
              "bg-card",
              "data-[state=checked]:translate-x-4",
              "data-[state=checked]:bg-background"
            )}
          />
        </ArkSwitch.Control>
        <ArkSwitch.HiddenInput />
      </ArkSwitch.Root>
    );
  }
);

Switch.displayName = "Switch";

/**
 * Switch with Label
 * Convenience wrapper for switch with inline label
 */
interface SwitchWithLabelProps extends SwitchProps {
  label: string;
  description?: string;
  size?: "default" | "sm";
}

function SwitchWithLabel({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className,
  id,
  size = "default",
}: SwitchWithLabelProps) {
  const isSmall = size === "sm";
  return (
    <ArkSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={(details: { checked: boolean }) => onCheckedChange?.(details.checked)}
      disabled={disabled}
      className={cn("flex items-center justify-between gap-4 w-full", className)}
    >
      <div className="flex-1">
        <ArkSwitch.Label className="text-sm font-normal tracking-[-0.025em] text-foreground cursor-pointer">
          {label}
        </ArkSwitch.Label>
        {description && (
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
            {description}
          </p>
        )}
      </div>
      <ArkSwitch.Control
        className={cn(
          "relative inline-flex p-0.5 items-center rounded-full transition-colors duration-200 ease-in-out flex-shrink-0",
          "bg-[hsl(var(--border-strong))]",
          "data-[state=checked]:bg-foreground",
          "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isSmall ? "w-8 h-4" : "w-11"
        )}
      >
        <ArkSwitch.Thumb
          className={cn(
            "rounded-full shadow-sm transition-transform duration-200 ease-in-out",
            "bg-card",
            "data-[state=checked]:bg-background",
            isSmall
              ? "w-3 h-3 data-[state=checked]:translate-x-4"
              : "w-5 h-5 data-[state=checked]:translate-x-full"
          )}
        />
      </ArkSwitch.Control>
      <ArkSwitch.HiddenInput />
    </ArkSwitch.Root>
  );
}

export { Switch, SwitchWithLabel };
