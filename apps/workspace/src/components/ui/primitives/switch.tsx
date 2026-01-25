import * as React from "react"
import { cn } from "@/lib/utils"

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, disabled = false, className, ...props }, ref) => {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        data-state={checked ? "checked" : "unchecked"}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        ref={ref}
        className={cn(
          // Base layout and interactions
          "peer inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
          // Sleek Size - Explicit !important to override any potential global styles
          "!h-4 !w-7", 
          // Colors
          checked ? "bg-primary" : "bg-neutral-200 dark:bg-neutral-700",
          className
        )}
        style={{ height: '16px', width: '28px' }} // Inline style as a backup hard override
        {...props}
      >
        <span
          data-state={checked ? "checked" : "unchecked"}
          className={cn(
            "pointer-events-none block rounded-full bg-background shadow-sm ring-0 transition-transform duration-200 ease-in-out",
            // Thumb size - Explicit !important
            "!h-3 !w-3",
            // Translation: 28px width - 12px thumb - 2px padding on each side = 12px travel
            // Using precise pixel values for transform to ensure perfect fit
            "shadow-[0_1px_2px_rgba(0,0,0,0.1)]",
            checked ? "translate-x-[14px]" : "translate-x-[2px]"
          )}
        />
      </button>
    );
  }
);

Switch.displayName = "Switch";

export { Switch };
