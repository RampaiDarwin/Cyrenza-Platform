import * as React from "react"
import { createPortal } from "react-dom"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

const tooltipVariants = cva(
  "absolute z-50 px-2 py-1 text-xs font-normal tracking-[-0.025em] rounded-md shadow-md pointer-events-none whitespace-nowrap",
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
      top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
      "top-start": "bottom-full left-0 mb-2",
      "top-end": "bottom-full right-0 mb-2",
      bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
      "bottom-start": "top-full left-0 mt-2",
      "bottom-end": "top-full right-0 mt-2",
      left: "right-full top-1/2 -translate-y-1/2 mr-2",
      right: "left-full top-1/2 -translate-y-1/2 ml-2",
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
  usePortal?: boolean
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      position = "top",
      delay = 300,
      disabled = false,
      usePortal = false,
      variant,
      size,
      className,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = React.useState(false)
    const timeoutId = React.useRef<ReturnType<typeof setTimeout> | null>(null)
    const triggerRef = React.useRef<HTMLDivElement>(null)
    const [tooltipPosition, setTooltipPosition] = React.useState({ top: 0, left: 0 })

    const updatePortalPosition = React.useCallback(() => {
        if (usePortal && triggerRef.current) {
          const rect = triggerRef.current.getBoundingClientRect()
          let top = 0
          let left = 0
          
          switch (position) {
            case "right":
              top = rect.top + rect.height / 2
              left = rect.right + 8
              break
            case "left":
              top = rect.top + rect.height / 2
              left = rect.left - 8
              break
            case "top":
              top = rect.top - 8
              left = rect.left + rect.width / 2
              break
            case "top-start":
              top = rect.top - 8
              left = rect.left
              break
            case "top-end":
              top = rect.top - 8
              left = rect.right
              break
            case "bottom":
              top = rect.bottom + 8
              left = rect.left + rect.width / 2
              break
            case "bottom-start":
              top = rect.bottom + 8
              left = rect.left
              break
            case "bottom-end":
              top = rect.bottom + 8
              left = rect.right
              break
          }
          
          setTooltipPosition({ top, left })
        }
    }, [position, usePortal])

    React.useEffect(() => () => { if (timeoutId.current) clearTimeout(timeoutId.current) }, [])
    React.useEffect(() => {
      if (!isVisible || !usePortal) return
      updatePortalPosition()
      window.addEventListener('resize', updatePortalPosition)
      window.addEventListener('scroll', updatePortalPosition, true)
      return () => {
        window.removeEventListener('resize', updatePortalPosition)
        window.removeEventListener('scroll', updatePortalPosition, true)
      }
    }, [isVisible, usePortal, updatePortalPosition, content])

    const showTooltip = () => {
      if (disabled) return
      if (timeoutId.current) clearTimeout(timeoutId.current)
      timeoutId.current = setTimeout(() => {
        timeoutId.current = null
        updatePortalPosition()
        setIsVisible(true)
      }, delay)
    }

    const hideTooltip = () => {
      if (timeoutId.current) {
        clearTimeout(timeoutId.current)
        timeoutId.current = null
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

    const getPortalTransform = () => {
      switch (position) {
        case "right":
          return "translateY(-50%)"
        case "left":
          return "translateX(-100%) translateY(-50%)"
        case "top":
          return "translateX(-50%) translateY(-100%)"
        case "top-start":
          return "translateY(-100%)"
        case "top-end":
          return "translateX(-100%) translateY(-100%)"
        case "bottom":
          return "translateX(-50%)"
        case "bottom-end":
          return "translateX(-100%)"
        default:
          return ""
      }
    }

    const tooltipContent = (
      <motion.div
        // Scaling here overwrote the positioning transform and put portal
        // tooltips over their buttons. Animate opacity without moving the anchor.
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: 0.1,
          ease: [0.16, 1, 0.3, 1]
        }}
        className={cn(
          tooltipVariants({ variant, size }),
          !usePortal && tooltipPositionVariants({ position })
        )}
        style={usePortal ? {
          position: 'fixed',
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          transform: getPortalTransform(),
          zIndex: 9999,
        } : undefined}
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
    )

    return (
      <div
        ref={(node) => {
          // Handle both refs
          if (typeof ref === 'function') {
            ref(node)
          } else if (ref) {
            ref.current = node
          }
          (triggerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        }}
        className={cn("relative inline-flex items-center justify-center", className)}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        {...props}
      >
        {children}
        {usePortal ? (
          createPortal(
            <AnimatePresence>
              {isVisible && content && tooltipContent}
            </AnimatePresence>,
            document.body
          )
        ) : (
          <AnimatePresence>
            {isVisible && content && tooltipContent}
          </AnimatePresence>
        )}
      </div>
    )
  }
)

Tooltip.displayName = "Tooltip"

export { Tooltip, tooltipVariants }
