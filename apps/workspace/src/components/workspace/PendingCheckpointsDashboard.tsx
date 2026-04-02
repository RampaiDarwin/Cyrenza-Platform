'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MessageSquare,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CountdownTimer } from '@/components/ui/feedback/countdown-timer';
import type { Checkpoint, RespondToCheckpointRequest } from '@/stores/workflows/types';

interface PendingCheckpointsDashboardProps {
  checkpoints: Checkpoint[];
  runTitles: Map<string, string>;
  onNavigateToRun: (runId: string) => void;
  onRespond: (runId: string, checkpointId: string, request: RespondToCheckpointRequest) => Promise<void>;
}

const TYPE_LABELS: Record<string, string> = {
  approval: 'Approval',
  decision: 'Decision',
  validation: 'Validation',
  input: 'Input',
  review: 'Review',
};

export function PendingCheckpointsDashboard({
  checkpoints,
  runTitles,
  onNavigateToRun,
  onRespond,
}: PendingCheckpointsDashboardProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const pending = checkpoints.filter((c) => c.status === 'pending');
  if (pending.length === 0) return null;

  const handleQuickApprove = async (checkpoint: Checkpoint) => {
    if (!checkpoint.run_id) return;
    setLoadingId(checkpoint.checkpoint_id);
    try {
      await onRespond(checkpoint.run_id, checkpoint.checkpoint_id, { decision: 'approve' });
    } finally {
      setLoadingId(null);
    }
  };

  const handleQuickReject = async (checkpoint: Checkpoint) => {
    if (!checkpoint.run_id) return;
    setLoadingId(checkpoint.checkpoint_id);
    try {
      await onRespond(checkpoint.run_id, checkpoint.checkpoint_id, { decision: 'reject' });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
        <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground">
          Pending Checkpoints
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">({pending.length})</span>
        </h3>
      </div>
      <div className="space-y-2">
        {pending.map((checkpoint) => {
          const runTitle = checkpoint.run_id ? runTitles.get(checkpoint.run_id) : null;
          const isLoading = loadingId === checkpoint.checkpoint_id;

          return (
            <div
              key={checkpoint.checkpoint_id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-amber-500/20 bg-amber-500/5"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                  {checkpoint.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-normal tracking-wider uppercase text-amber-500/70">
                    {TYPE_LABELS[checkpoint.type] || checkpoint.type}
                  </span>
                  {runTitle && (
                    <span className="text-[10px] text-muted-foreground truncate">
                      · {runTitle}
                    </span>
                  )}
                  {checkpoint.expires_at && (
                    <>
                      <span className="text-[10px] text-muted-foreground">·</span>
                      <CountdownTimer expiresAt={checkpoint.expires_at} />
                    </>
                  )}
                </div>
              </div>

              {/* Quick actions */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {checkpoint.type === 'approval' && (
                  <>
                    <button
                      onClick={() => handleQuickApprove(checkpoint)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-normal tracking-[-0.07em] rounded bg-green-600/90 text-white hover:bg-green-600 transition-colors disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <CheckCircle2 className="w-2.5 h-2.5" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleQuickReject(checkpoint)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-normal tracking-[-0.07em] rounded bg-red-600/90 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-2.5 h-2.5" />
                      Reject
                    </button>
                  </>
                )}
                {checkpoint.type !== 'approval' && checkpoint.run_id && (
                  <button
                    onClick={() => onNavigateToRun(checkpoint.run_id!)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-normal tracking-[-0.07em] rounded border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    <MessageSquare className="w-2.5 h-2.5" />
                    View
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
