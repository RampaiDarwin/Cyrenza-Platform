'use client';

import { cn } from '@/lib/utils';

interface SectionShellProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function SectionShell({
  action,
  children,
  className,
}: SectionShellProps) {
  return (
    <div className={cn('p-6 lg:p-8 max-w-6xl mx-auto', className)}>
      {action && (
        <div className="flex items-center justify-end mb-4">
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
