import React from 'react';
import { Check, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfidenceIndicatorProps {
  level: 'high' | 'medium' | 'low';
  className?: string;
}

const CONFIDENCE_CONFIG = {
  high: {
    icon: Check,
    color: 'text-green-600 dark:text-green-500',
    label: 'High confidence',
  },
  medium: {
    icon: AlertTriangle,
    color: 'text-amber-500',
    label: 'Moderate confidence',
  },
  low: {
    icon: AlertCircle,
    color: 'text-red-500',
    label: 'Low confidence',
  },
} as const;

/**
 * Confidence indicator — subtle trust level badge shown near message footer.
 * For low confidence, renders as an inline warning banner above content.
 */
export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = React.memo(({
  level,
  className,
}) => {
  const config = CONFIDENCE_CONFIG[level];
  const Icon = config.icon;

  // Low confidence gets a more prominent banner treatment
  if (level === 'low') {
    return (
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 border border-red-500/20 bg-red-500/5 mb-3',
          className,
        )}
      >
        <Icon className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
        <span className="text-xs font-normal tracking-[-0.07em] text-red-500/80">
          Low confidence — verify key claims
        </span>
      </div>
    );
  }

  // High/medium get a subtle inline indicator
  return (
    <span
      className={cn('inline-flex items-center gap-1', className)}
      title={config.label}
    >
      <Icon className={cn('w-3 h-3', config.color)} />
      <span className={cn('text-[11px] tracking-[-0.07em]', config.color)}>
        {config.label}
      </span>
    </span>
  );
});

ConfidenceIndicator.displayName = 'ConfidenceIndicator';

export default ConfidenceIndicator;
