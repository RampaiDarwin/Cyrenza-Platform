import React, { useState } from 'react';
import { Info, Warning as AlertTriangle, WarningCircle as AlertCircle, X } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import type { SafetyWarning } from '@/stores/chat/types';

interface SafetyBannerProps {
  warning: SafetyWarning;
  className?: string;
}

const SEVERITY_CONFIG = {
  info: {
    icon: Info,
    borderColor: 'border-blue-500/30',
    bgColor: 'bg-blue-500/5',
    textColor: 'text-blue-600 dark:text-blue-400',
    iconColor: 'text-blue-500',
    dismissible: true,
  },
  warning: {
    icon: AlertTriangle,
    borderColor: 'border-amber-500/30',
    bgColor: 'bg-amber-500/5',
    textColor: 'text-amber-700 dark:text-amber-400',
    iconColor: 'text-amber-500',
    dismissible: true,
  },
  critical: {
    icon: AlertCircle,
    borderColor: 'border-red-500/30',
    bgColor: 'bg-red-500/5',
    textColor: 'text-red-600 dark:text-red-400',
    iconColor: 'text-red-500',
    dismissible: false,
  },
} as const;

/**
 * Human-facing title for a safety warning type. Falls back to "Content Notice"
 * for unknown types so new backend codes don't regress the UI.
 */
function titleFor(type: string): string {
  switch (type) {
    case 'pii_detected':
    case 'pii_in_output':
      return 'Sensitive Data Notice';
    case 'synthesis_quality_failed':
      return 'Artifact Quality Check';
    case 'artifact_generation_failed':
      return 'Artifact Generation Failed';
    default:
      return 'Content Notice';
  }
}

/**
 * Safety warning banner — shows safety notices from the pipeline.
 * Severity controls visual weight and dismissibility.
 * Critical warnings cannot be dismissed.
 */
export const SafetyBanner: React.FC<SafetyBannerProps> = React.memo(({
  warning,
  className,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const config = SEVERITY_CONFIG[warning.severity as keyof typeof SEVERITY_CONFIG] || SEVERITY_CONFIG.info;
  const Icon = config.icon;

  if (dismissed) return null;

  return (
    <div
      className={cn(
        'flex items-start gap-2 px-3 py-2 border mb-3 transition-all duration-250 ease-out',
        config.borderColor,
        config.bgColor,
        className,
      )}
    >
      <Icon className={cn('w-3.5 h-3.5 flex-shrink-0 mt-0.5', config.iconColor)} />
      <div className="flex-1 min-w-0">
        <p className={cn('text-xs font-medium tracking-[-0.025em]', config.textColor)}>
          {titleFor(warning.type)}
        </p>
        <p className={cn('text-xs font-normal tracking-[-0.025em] mt-0.5', config.textColor, 'opacity-80')}>
          {warning.message}
        </p>
      </div>
      {config.dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className={cn('ui-control-copy flex-shrink-0 p-0.5 transition-colors', config.textColor, 'opacity-50 hover:opacity-100')}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
});

SafetyBanner.displayName = 'SafetyBanner';

export default SafetyBanner;
