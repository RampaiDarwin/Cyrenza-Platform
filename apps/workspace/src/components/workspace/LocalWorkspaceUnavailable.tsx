'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/primitives/button';

export function LocalWorkspaceUnavailable({ message }: { message: string }) {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-6">
      <section role="alert" className="w-full max-w-md space-y-4 border border-border/40 bg-card p-6">
        <h1 className="text-sm font-normal tracking-[-0.025em] text-foreground">Local workspace unavailable</h1>
        <p className="text-sm leading-6 text-muted-foreground">{message}</p>
        <Button
          type="button"
          size="sm"
          disabled={isRetrying}
          onClick={() => startTransition(() => router.refresh())}
        >
          {isRetrying ? 'Connecting…' : 'Retry workspace'}
        </Button>
      </section>
    </main>
  );
}
