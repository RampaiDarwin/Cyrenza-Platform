import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

const tooltipVariants = cva(
  "absolute z-50 px-2 py-1 text-xs rounded-md shadow-md pointer-events-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#2a2a2a] text-gray-900 dark:text-gray-100",
        dark: "bg-gray-900 text-white",
        light: "bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-[#2a2a2a]",
      },
      size: {
        sm: "px-1.5 py-0.5 text-xs",
        default: "px-2 py-1 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "light",
      size: "default",
    },
  }
)

const tooltipPositionVariants = cva("", {
  variants: {
    position: {
      top: "bottom-full left-1/2 transform -translate-x-1/2 mb-1",
      bottom: "top-full left-1/2 transform -translate-x-1/2 mt-1",
      left: "right-full top-1/2 transform -translate-y-1/2 mr-1",
      right: "left-full top-1/2 transform -translate-y-1/2 ml-1",
    },
  },
  defaultVariants: {
    position: "top",
  },
})

const tooltipArrowVariants = cva("absolute w-0 h-0 border-2", {
  variants: {
    position: {
      top: "top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent",
      bottom: "bottom-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent",
      left: "left-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent",
      right: "right-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent",
    },
    variant: {
      default: "border-t-white dark:border-t-[#1a1a1a]",
      dark: "border-t-gray-900",
      light: "border-t-white dark:border-t-[#1a1a1a]",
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
  position?: "top" | "bottom" | "left" | "right"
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
        case "dark":
          return "border-t-gray-900"
        case "light":
          return "border-t-white"
        default:
          return "border-t-white"
      }
    }

    return (
      <div
        ref={ref}
        className={cn("relative inline-block", className)}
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
