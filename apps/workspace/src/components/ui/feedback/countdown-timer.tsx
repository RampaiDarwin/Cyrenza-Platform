'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  expiresAt: string;
  className?: string;
  onExpired?: () => void;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return 'Expired';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  if (minutes > 0) return `${minutes}m ${seconds}s remaining`;
  return `${seconds}s remaining`;
}

function getUrgencyClass(ms: number): string {
  if (ms <= 0) return 'text-red-500';
  if (ms < 15 * 60 * 1000) return 'text-red-500 animate-pulse';
  if (ms < 60 * 60 * 1000) return 'text-amber-500';
  return 'text-muted-foreground';
}

export function CountdownTimer({ expiresAt, className, onExpired }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(() => new Date(expiresAt).getTime() - Date.now());

  useEffect(() => {
    const target = new Date(expiresAt).getTime();
    const update = () => {
      const ms = target - Date.now();
      setRemaining(ms);
      if (ms <= 0) onExpired?.();
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpired]);

  return (
    <span className={cn('text-[10px] font-normal tracking-[-0.025em]', getUrgencyClass(remaining), className)}>
      {formatRemaining(remaining)}
    </span>
  );
}
