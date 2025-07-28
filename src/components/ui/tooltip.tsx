import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const tooltipVariants = cva(
  "absolute z-50 px-3 py-2 text-sm rounded-lg shadow-lg pointer-events-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-background border border-border text-foreground",
        dark: "bg-gray-900 text-white",
        light: "bg-white text-gray-900 border border-gray-200",
      },
      size: {
        sm: "px-2 py-1 text-xs",
        default: "px-3 py-2 text-sm",
        lg: "px-4 py-3 text-base",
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
      top: "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
      bottom: "top-full left-1/2 transform -translate-x-1/2 mt-2",
      left: "right-full top-1/2 transform -translate-y-1/2 mr-2",
      right: "left-full top-1/2 transform -translate-y-1/2 ml-2",
    },
  },
  defaultVariants: {
    position: "top",
  },
})

const tooltipArrowVariants = cva("absolute w-0 h-0 border-4", {
  variants: {
    position: {
      top: "top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent",
      bottom: "bottom-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent",
      left: "left-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent",
      right: "right-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent",
    },
    variant: {
      default: "",
      dark: "border-t-gray-900",
      light: "border-t-white",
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
      delay = 500,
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
          return "border-t-border"
      }
    }

    return (
      <div
        ref={ref}
        className="relative inline-block"
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        {...props}
      >
        {children}
        {isVisible && content && (
          <div
            className={cn(
              tooltipVariants({ variant, size }),
              tooltipPositionVariants({ position }),
              className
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
          </div>
        )}
      </div>
    )
  }
)

Tooltip.displayName = "Tooltip"

export { Tooltip, tooltipVariants }
