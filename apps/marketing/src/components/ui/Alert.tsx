"use client";

import React from 'react';

// Simple cn utility function for className merging
const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// Alert variant styles
const alertVariants = {
  variant: {
    default: "border-gray-200 bg-white text-gray-900",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-blue-200 bg-blue-50 text-blue-800",
  },
  size: {
    sm: "px-3 py-2",
    lg: "p-4",
  },
  isNotification: {
    true: "z-[100] max-w-sm bg-white shadow-lg shadow-black/10 border-gray-200",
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
  <h5 ref={ref} className={cn("text-sm font-medium leading-none tracking-tight", className)} {...props} />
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
