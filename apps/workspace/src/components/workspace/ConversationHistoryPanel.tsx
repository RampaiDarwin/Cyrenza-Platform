import { AnimatePresence, motion } from 'framer-motion';
import { SidebarSimple as PanelRight } from '@phosphor-icons/react';

import { Tooltip } from '@/components/ui/overlay/tooltip';
import { History } from './History';

export function ConversationHistoryPanel({
  isOpen,
  onClose,
  docked = true,
}: {
  isOpen: boolean;
  onClose: () => void;
  docked?: boolean;
}) {
  return <AnimatePresence initial={false}>
    {isOpen && <motion.aside
      aria-label="Conversation history"
      initial={docked ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 } : { opacity: 0, x: 12 }}
      animate={docked ? { opacity: 1, x: 0, width: 380, minWidth: 0, marginLeft: 10, borderWidth: 1 } : { opacity: 1, x: 0 }}
      exit={docked ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 } : { opacity: 0, x: 12 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`workspace-sidepeek ${docked ? 'workspace-sidepeek--docked' : 'workspace-sidepeek--floating'}`}
    >
      <div className="workspace-sidepeek-header">
        <p className="text-sm text-foreground">Conversations</p>
        <Tooltip content="Close history" position="bottom-end">
          <button type="button" aria-label="Close history" onClick={onClose} className="ui-control-copy workspace-sidepeek-control">
            <PanelRight mirrored className="h-4 w-4" />
          </button>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1"><History /></div>
    </motion.aside>}
  </AnimatePresence>;
}
