import { useState, useCallback } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { VaultPickerModal } from '@/components/workspace/VaultPickerModal';
import { useWorkflowsStore, useChatStore, useUIStore } from '@/stores';
import { notify } from '@/lib/notify';
import type { Workflow } from '@/lib/api/workflows';

interface RunWorkflowSheetProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: Workflow;
}

export function RunWorkflowSheet({ isOpen, onClose, workflow }: RunWorkflowSheetProps) {
  const spec = workflow.current_revision?.spec;

  const [messageOverride, setMessageOverride] = useState(spec?.intent ?? '');
  const [selectedFiles, setSelectedFiles] = useState<Array<{ id: string; name: string }>>([]);
  const [showVaultPicker, setShowVaultPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runWorkflow = useWorkflowsStore((s) => s.runWorkflow);
  const isRunning = useWorkflowsStore((s) => s.isRunning);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);

  const handleRun = useCallback(async () => {
    setError(null);
    try {
      const run = await runWorkflow(workflow.workflow_id, {
        message_override: messageOverride !== spec?.intent ? messageOverride : undefined,
        vault_file_ids: selectedFiles.length > 0 ? selectedFiles.map((f) => f.id) : undefined,
      });

      if (run.status === 'completed' && run.conversation_id) {
        onClose();
        selectConversation(run.conversation_id);
        setCurrentRoute('session');
        notify.success('Workflow complete');
      } else if (run.status === 'failed') {
        setError(run.error || 'Workflow run failed');
      } else {
        // Unexpected status — still show the result conversation if available
        if (run.conversation_id) {
          onClose();
          selectConversation(run.conversation_id);
          setCurrentRoute('session');
        }
      }
    } catch (err) {
      const msg = (err as Error).message || 'Failed to run workflow';
      // 424 — agent unavailable
      if (msg.includes('unavailable') || msg.includes('424')) {
        setError("This workflow's agent is no longer available. Save a new version from a different conversation.");
      // 409 — archived
      } else if (msg.includes('archived') || msg.includes('409')) {
        setError('This workflow is archived. Restore it to run.');
      } else {
        setError(msg);
      }
    }
  }, [runWorkflow, workflow.workflow_id, messageOverride, spec?.intent, selectedFiles, onClose, selectConversation, setCurrentRoute]);

  const handleAddFile = useCallback((item: { id: string; name: string }) => {
    if (selectedFiles.some((f) => f.id === item.id)) return;
    setSelectedFiles((prev) => [...prev, item]);
  }, [selectedFiles]);

  const handleRemoveFile = useCallback((fileId: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId));
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (!open && !isRunning) {
      onClose();
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-[520px] bg-popover border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-normal tracking-[-0.07em] text-foreground">
              Run {workflow.name}
            </DialogTitle>
            <DialogDescription className="sr-only">Configure and run this workflow</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">

            {/* Default Prompt (editable as message_override) */}
            <div>
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">Prompt</p>
              <textarea
                value={messageOverride}
                onChange={(e) => setMessageOverride(e.target.value)}
                rows={4}
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
                disabled={isRunning}
              />
            </div>

            {/* Default vault files from spec (info only) */}
            {spec?.input_shape.vault_file_ids && spec.input_shape.vault_file_ids.length > 0 && (
              <div>
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-1">Default files (from workflow)</p>
                <div className="space-y-1">
                  {spec.input_shape.vault_file_ids.map((id: string) => (
                    <div key={id} className="px-2 py-1 bg-muted/30 text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                      {id}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reference documents note */}
            {spec?.reference_document_ids && spec.reference_document_ids.length > 0 && (
              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                {spec.reference_document_ids.length} reference document{spec.reference_document_ids.length !== 1 ? 's' : ''} will be included automatically.
              </p>
            )}

            {/* Files for this run */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">Files for this run</p>
                <button
                  onClick={() => setShowVaultPicker(true)}
                  disabled={isRunning}
                  className="px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                >
                  + Attach files
                </button>
              </div>
              {selectedFiles.length > 0 ? (
                <div className="space-y-1">
                  {selectedFiles.map((f) => (
                    <div key={f.id} className="flex items-center justify-between py-1.5 px-2 bg-muted/30">
                      <span className="text-xs font-normal tracking-[-0.07em] text-foreground truncate">{f.name}</span>
                      <button
                        onClick={() => handleRemoveFile(f.id)}
                        disabled={isRunning}
                        className="p-0.5 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/70">
                  No files attached. The workflow will run with reference documents only.
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 px-3 py-2 border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800/50 text-red-800 dark:text-red-200 text-xs font-normal tracking-[-0.07em]">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            {error && (
              <button
                onClick={() => setError(null)}
                className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground"
              >
                Try again
              </button>
            )}
            <button
              onClick={onClose}
              disabled={isRunning}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleRun}
              disabled={isRunning}
              className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Running...
                </>
              ) : (
                'Run workflow'
              )}
            </button>
          </div>

          {/* Running indicator */}
          {isRunning && (
            <p className="text-center text-xs font-normal tracking-[-0.07em] text-muted-foreground mt-2">
              This usually takes 5–30 seconds.
            </p>
          )}
        </DialogContent>
      </Dialog>

      <VaultPickerModal
        isOpen={showVaultPicker}
        onClose={() => setShowVaultPicker(false)}
        onSelect={(item) => handleAddFile(item)}
        mode="file"
      />
    </>
  );
}
