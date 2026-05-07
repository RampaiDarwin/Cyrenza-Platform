import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dotted-dialog';
import { useWorkflowsStore, useUIStore } from '@/stores';
import { notify } from '@/lib/notify';

interface SaveAsWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId: string;
  messageId?: string;
}

export function SaveAsWorkflowModal({ isOpen, onClose, conversationId, messageId }: SaveAsWorkflowModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveFromConversation = useWorkflowsStore((s) => s.saveFromConversation);
  const setCurrentWorkflow = useWorkflowsStore((s) => s.setCurrentWorkflow);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);

  const resetForm = () => {
    setName('');
    setDescription('');
    setIcon('');
    setError(null);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isSaving) {
      resetForm();
      onClose();
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return;

    setIsSaving(true);
    setError(null);

    try {
      const workflow = await saveFromConversation(
        conversationId,
        name.trim(),
        description.trim() || undefined,
        icon.trim() || undefined,
        messageId,
      );

      resetForm();
      onClose();

      notify.success('Saved as workflow', {
        action: {
          label: 'View',
          onClick: () => {
            setCurrentRoute('workflows');
            setCurrentWorkflow(workflow.workflow_id);
          },
        },
      });
    } catch (err) {
      const msg = (err as Error).message || 'Failed to save workflow';
      // Surface 422 with a clearer message
      if (msg.includes('no completed assistant') || msg.includes('no messages')) {
        setError('This conversation needs at least one assistant response before it can be saved as a workflow.');
      } else {
        setError(msg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px] bg-popover border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">
            Save as Workflow
          </DialogTitle>
          <DialogDescription className="sr-only">Save this conversation as a reusable workflow</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {/* Name */}
          <div>
            <input
              type="text"
              placeholder="Workflow name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              autoFocus
              disabled={isSaving}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSave();
                }
              }}
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
              disabled={isSaving}
            />
          </div>

          {/* Icon */}
          <div>
            <input
              type="text"
              placeholder="Icon (optional, e.g. ⚖️)"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              disabled={isSaving}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs font-normal tracking-[-0.07em] text-red-500">
              {error}
            </p>
          )}

          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            The conversation's prompt and response will be saved as the first golden example.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            disabled={isSaving}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || isSaving}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
