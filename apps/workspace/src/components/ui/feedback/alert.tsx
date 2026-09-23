import React from 'react';

// Simple cn utility function for className merging
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// Alert variant styles
const alertVariants = {
  variant: {
    default: "border-border bg-card text-foreground",
    warning: "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300",
    error: "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300",
    success: "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300",
    info: "border-border bg-muted text-foreground",
  },
  size: {
    sm: "px-3 py-2",
    lg: "p-4",
  },
  isNotification: {
    true: "z-[100] max-w-sm bg-card shadow-lg shadow-black/10 border-border",
    false: "",
  },
};

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof alertVariants.variant;
  size?: keyof typeof alertVariants.size;
  isNotification?: boolean;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  layout?: "row" | "complex";
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = "default",
      size = "sm",
      isNotification = false,
      icon,
      action,
      layout = "row",
      children,
      ...props
    },
    ref,
  ) => {
    const variantClasses = alertVariants.variant[variant];
    const sizeClasses = alertVariants.size[size];
    const notificationClasses = isNotification ? alertVariants.isNotification.true : alertVariants.isNotification.false;

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "relative rounded-lg border",
          variantClasses,
          sizeClasses,
          notificationClasses,
          className,
        )}
        {...props}
      >
        {layout === "row" ? (
          // Single line variant
          <div className="flex items-center gap-2">
            <div className="grow flex items-center">
              {icon && <span className="me-3 inline-flex">{icon}</span>}
              {children}
            </div>
            {action && <div className="flex items-center shrink-0">{action}</div>}
          </div>
        ) : (
          // Multi-line variant
          <div className="flex gap-2">
            {icon && children ? (
              <div className="flex grow gap-3">
                <span className="mt-0.5 shrink-0">{icon}</span>
                <div className="grow">{children}</div>
              </div>
            ) : (
              <div className="grow">
                {icon && <span className="me-3 inline-flex">{icon}</span>}
                {children}
              </div>
            )}
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}
      </div>
    );
  },
);
Alert.displayName = "Alert";

export const AlertTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5 ref={ref} className={cn("text-sm font-normal leading-none tracking-[-0.025em]", className)} {...props} />
));
AlertTitle.displayName = "AlertTitle";

export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm opacity-90", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export const AlertContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("space-y-1", className)} {...props} />
));
AlertContent.displayName = "AlertContent";
