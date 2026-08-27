import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { artifactsApi } from '@/lib/api';
import { dealListQueryOptions } from '@/lib/experience';
import { notify } from '@/lib/notify';
import { dealWorkPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore } from '@/stores';

interface ArtifactPromotionDialogProps {
  artifactId: string;
  artifactTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArtifactPromotionDialog({
  artifactId,
  artifactTitle,
  open,
  onOpenChange,
}: ArtifactPromotionDialogProps) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const [dealId, setDealId] = useState('');
  const [instruction, setInstruction] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dealsQuery = useQuery({
    ...dealListQueryOptions({
      workspaceId,
      params: { status: 'active', limit: 100, sort: 'latest_activity', order: 'desc' },
    }),
    enabled: open && Boolean(workspaceId),
  });
  const deals = useMemo(() => dealsQuery.data?.deals ?? [], [dealsQuery.data?.deals]);

  useEffect(() => {
    if (!open) return;
    setDealId('');
    setInstruction('');
  }, [open]);

  const handleContinue = async () => {
    const nextInstruction = instruction.trim();
    if (!dealId || !nextInstruction) return;
    setIsSubmitting(true);
    try {
      const result = await artifactsApi.continueAsProfessionalWork(artifactId, {
        deal_id: dealId,
        instruction: nextInstruction,
      });
      notify.success(
        result.already_promoted
          ? 'This document is already part of the Deal work.'
          : 'Continued as Professional Work.',
      );
      onOpenChange(false);
      navigateWorkspace(dealWorkPath(result.deal_id, result.professional_work_id));
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Could not continue this work.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-4 py-3">
          <DialogTitle className="truncate text-sm font-normal tracking-[-0.025em] text-foreground">
            Continue in a Deal
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choose the Deal and tell Cyrenza what should happen next.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-4">
          <p className="truncate text-xs text-muted-foreground">{artifactTitle}</p>

          <label className="block space-y-1.5">
            <span className="ui-control-copy text-muted-foreground">Deal</span>
            <select
              value={dealId}
              onChange={(event) => setDealId(event.target.value)}
              disabled={dealsQuery.isLoading || isSubmitting}
              className="h-9 w-full border border-border bg-background px-2.5 text-sm text-foreground outline-none focus:border-foreground/40"
            >
              <option value="">Choose a Deal</option>
              {deals.map((deal) => (
                <option key={deal.deal_id} value={deal.deal_id}>{deal.name}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="ui-control-copy text-muted-foreground">What should Cyrenza do next?</span>
            <textarea
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              disabled={isSubmitting}
              rows={4}
              className="w-full resize-none border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground/40"
              placeholder="For example: revise this into the committee memorandum using the Deal's admitted evidence."
            />
          </label>

          {!dealsQuery.isLoading && deals.length === 0 && (
            <p className="text-xs text-muted-foreground">There are no active Deals to continue this work in.</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="ui-control-copy h-8 px-3 text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={!dealId || !instruction.trim() || isSubmitting}
              className="ui-control-copy flex h-8 items-center gap-2 bg-foreground px-3 text-background disabled:opacity-40"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Continue work
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
