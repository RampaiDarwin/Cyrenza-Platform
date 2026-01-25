import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

const tooltipVariants = cva(
  "absolute z-50 px-2 py-1 text-xs font-normal tracking-tighter rounded-md shadow-md pointer-events-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background",
        dark: "bg-foreground text-background",
        light: "bg-background text-foreground border border-border",
      },
      size: {
        sm: "px-1.5 py-0.5 text-xs",
        default: "px-2 py-1 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const tooltipPositionVariants = cva("", {
  variants: {
    position: {
      top: "bottom-full left-1/2 -translate-x-1/2 mb-1.5",
      "top-start": "bottom-full left-0 mb-1.5",
      "top-end": "bottom-full right-0 mb-1.5",
      bottom: "top-full left-1/2 -translate-x-1/2 mt-1.5",
      "bottom-start": "top-full left-0 mt-1.5",
      "bottom-end": "top-full right-0 mt-1.5",
      left: "right-full top-1/2 -translate-y-1/2 mr-1.5",
      right: "left-full top-1/2 -translate-y-1/2 ml-1.5",
    },
  },
  defaultVariants: {
    position: "top",
  },
})

const tooltipArrowVariants = cva("absolute w-0 h-0 border-2", {
  variants: {
    position: {
      top: "top-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent",
      "top-start": "top-full left-2 border-l-transparent border-r-transparent border-b-transparent",
      "top-end": "top-full right-2 border-l-transparent border-r-transparent border-b-transparent",
      bottom: "bottom-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent",
      "bottom-start": "bottom-full left-2 border-l-transparent border-r-transparent border-t-transparent",
      "bottom-end": "bottom-full right-2 border-l-transparent border-r-transparent border-t-transparent",
      left: "left-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent",
      right: "right-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent",
    },
    variant: {
      default: "border-t-foreground",
      dark: "border-t-foreground",
      light: "border-t-background",
    },
  },
  defaultVariants: {
    position: "top",
    variant: "default",
  },
})

interface TooltipProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof tooltipVariants> {
  content: string
  children: React.ReactNode
  position?: "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right"
  delay?: number
  disabled?: boolean
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      position = "top",
      delay = 300,
      disabled = false,
      variant,
      size,
      className,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = React.useState(false)
    const [timeoutId, setTimeoutId] = React.useState<NodeJS.Timeout | null>(null)

    const showTooltip = () => {
      if (disabled) return
      const id = setTimeout(() => {
        setIsVisible(true)
      }, delay)
      setTimeoutId(id)
    }

    const hideTooltip = () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
        setTimeoutId(null)
      }
      setIsVisible(false)
    }

    const getArrowBorderColor = () => {
      switch (variant) {
        case "light":
          return "border-t-background"
        default:
          return "border-t-foreground"
      }
    }

    return (
      <div
        ref={ref}
        className={cn("relative inline-flex", className)}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        {...props}
      >
        {children}
        <AnimatePresence>
          {isVisible && content && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{
                duration: 0.1,
                ease: [0.16, 1, 0.3, 1]
              }}
              className={cn(
                tooltipVariants({ variant, size }),
                tooltipPositionVariants({ position })
              )}
              role="tooltip"
            >
              {content}
              <div
                className={cn(
                  tooltipArrowVariants({ position, variant }),
                  position === "top" && getArrowBorderColor(),
                  position === "bottom" && "border-b-border",
                  position === "left" && "border-l-border", 
                  position === "right" && "border-r-border"
                )}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }
)

Tooltip.displayName = "Tooltip"

export { Tooltip, tooltipVariants }
