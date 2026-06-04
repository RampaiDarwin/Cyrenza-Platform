import { useState, useCallback, useEffect, useMemo } from 'react';
import { Loader2, AlertCircle, GitFork } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/forms/select';
import { useWorkflowsStore, useWorkspacesStore } from '@/stores';
import { notify } from '@/lib/notify';
import type { Workflow } from '@/lib/api/workflows';

interface ForkDialogProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: Workflow;
}

// MemberRole hierarchy: owner > admin > editor > viewer.
// The backend requires EDITOR or higher in the destination workspace to fork.
const ROLE_PRIORITY: Record<string, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  member: 2, // legacy alias for editor
  viewer: 1,
};

function canEdit(role?: string | null): boolean {
  if (!role) return false;
  return (ROLE_PRIORITY[role] ?? 0) >= ROLE_PRIORITY.editor;
}

export function ForkDialog({ isOpen, onClose, workflow }: ForkDialogProps) {
  const forkWorkflow = useWorkflowsStore((s) => s.forkWorkflow);
  const isForking = useWorkflowsStore((s) => s.isForking);
  const setCurrentWorkflow = useWorkflowsStore((s) => s.setCurrentWorkflow);

  const workspacesMap = useWorkspacesStore((s) => s.workspaces);
  const fetchWorkspaces = useWorkspacesStore((s) => s.fetchWorkspaces);
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);

  const eligibleWorkspaces = useMemo(() => {
    return Array.from(workspacesMap.values())
      .filter((ws) => canEdit(ws.user_role))
      .filter((ws) => !ws.is_archived);
  }, [workspacesMap]);

  const [workspaceId, setWorkspaceId] = useState<string>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Lazy-load workspaces if the store is empty (gallery may not have triggered a load)
  useEffect(() => {
    if (isOpen && workspacesMap.size === 0) {
      fetchWorkspaces().catch(() => {
        /* errors handled via notify in store */
      });
    }
  }, [isOpen, workspacesMap.size, fetchWorkspaces]);

  // Default the workspace selection — current workspace if eligible, else first eligible
  useEffect(() => {
    if (!isOpen) return;
    if (workspaceId) return;
    const current = currentWorkspaceId
      ? eligibleWorkspaces.find((w) => w.workspace_id === currentWorkspaceId)
      : null;
    const next = current ?? eligibleWorkspaces[0];
    if (next) setWorkspaceId(next.workspace_id);
  }, [isOpen, workspaceId, currentWorkspaceId, eligibleWorkspaces]);

  // Reset form when dialog opens for a different workflow
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setError(null);
    }
  }, [isOpen, workflow.workflow_id]);

  const handleFork = useCallback(async () => {
    if (!workspaceId) {
      setError('Choose a workspace to save your version into.');
      return;
    }
    setError(null);
    try {
      const forked = await forkWorkflow(workflow.workflow_id, {
        workspace_id: workspaceId,
        name: name.trim() || undefined,
        description: description.trim() || undefined,
      });
      notify.success(`Saved your version of "${forked.name}"`);
      onClose();
      // Land in the new fork's detail page so the user can edit immediately
      setCurrentWorkflow(forked.workflow_id);
    } catch (err) {
      const msg = (err as Error).message || 'Failed to fork procedure';
      if (msg.includes('400') || msg.toLowerCase().includes('already in your library')) {
        setError('This is already in your library — use Edit instead.');
      } else if (msg.includes('403')) {
        setError('You need editor access to that workspace to save a version there.');
      } else if (msg.includes('404')) {
        setError('This procedure no longer exists.');
      } else {
        setError(msg);
      }
    }
  }, [forkWorkflow, workflow.workflow_id, workspaceId, name, description, onClose, setCurrentWorkflow]);

  const handleOpenChange = (open: boolean) => {
    if (!open && !isForking) onClose();
  };

  const noEligible = workspacesMap.size > 0 && eligibleWorkspaces.length === 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[520px] bg-popover border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground flex items-center gap-2">
            <GitFork className="w-4 h-4" />
            Save your version of "{workflow.name}"
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fork this Cyrenza procedure into your workspace so you can customize it.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* Workspace picker */}
          <div>
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">
              Save into workspace
            </p>
            {noEligible ? (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground px-2 py-2 bg-muted/50 border border-border">
                You don't have editor access to any workspace. Ask a workspace admin to add you.
              </p>
            ) : (
              <Select
                value={workspaceId}
                onValueChange={setWorkspaceId}
                disabled={isForking || eligibleWorkspaces.length === 0}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      eligibleWorkspaces.length === 0 ? 'Loading…' : 'Choose a workspace'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {eligibleWorkspaces.map((ws) => (
                    <SelectItem key={ws.workspace_id} value={ws.workspace_id}>
                      {ws.name}
                      {ws.is_personal ? ' (personal)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Name override */}
          <div>
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">
              Name (optional)
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={workflow.name}
              disabled={isForking}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Description override */}
          <div>
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">
              Description (optional — what makes your version different)
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Customized for our 2026 indemnity playbook…"
              disabled={isForking}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
            />
          </div>

          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground border-t border-border pt-3">
            Forking creates an editable copy in your library. The Cyrenza version stays unchanged.
            Your version learns per-firm separately as your team uses it.
          </p>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 px-3 py-2 border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800/50 text-red-800 dark:text-red-200 text-xs font-normal tracking-[-0.07em]">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={isForking}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleFork}
            disabled={isForking || !workspaceId || noEligible}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {isForking ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <GitFork className="w-3.5 h-3.5" />
                Fork procedure
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
