import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dotted-dialog';

/** A focused edit menu; the underlying listing remains read-only. */
export function EditMenuDialog({ open, onClose, title, description, busy = false, children }: {
  open: boolean; onClose: () => void; title: string; description: string; busy?: boolean; children: ReactNode;
}) {
  return <Dialog open={open} onOpenChange={(next) => { if (!next && !busy) onClose(); }}>
    <DialogContent overlayClassName="bg-black/20 dark:bg-black/60"
      className="workspace-edit-menu w-[calc(100%_-_2rem)] max-h-[85vh] max-w-lg gap-4 overflow-y-auto rounded-2xl border-0 bg-popover p-6 shadow-md sm:p-7"
      onEscapeKeyDown={(event) => { if (busy) event.preventDefault(); }}
      onPointerDownOutside={(event) => { if (busy) event.preventDefault(); }}>
      <DialogHeader className="space-y-1 text-left">
        <DialogTitle className="text-base font-medium leading-5 tracking-[-0.015em]">{title}</DialogTitle>
        <DialogDescription className="text-[13px] leading-5">{description}</DialogDescription>
      </DialogHeader>
      {children}
    </DialogContent>
  </Dialog>;
}
