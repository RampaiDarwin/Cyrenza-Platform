import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, ExternalLink } from 'lucide-react';
import { useUIStore } from '@/stores';

interface CitationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const CitationPanel: React.FC<CitationPanelProps> = ({ isOpen, onClose }) => {
  // Get citation panel state from UI store
  const showDocPanel = useUIStore(state => state.workspaceUI.showDocPanel);
  const showSidebarWithPanels = useUIStore(state => state.workspaceUI.showSidebarWithPanels);
  const selectedCitation = useUIStore(state => state.workspaceUI.selectedCitation);

  // Sidebar offset when collapsed sidebar is shown with panels (56px)
  const sidebarOffset = showSidebarWithPanels ? 56 : 0;

  // Calculate effective width - if doc panel is also open, take 37.5%
  const effectiveWidth = showDocPanel ? 37.5 : 50;

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{
            duration: 0.5,
            ease: 'easeOut'
          }}
          style={{ width: `calc(${effectiveWidth}% - ${sidebarOffset / 2}px)` }}
          className="fixed right-0 top-12 h-[calc(100%-48px)] flex flex-col z-40 bg-[#FAFAFA] dark:bg-[#1a1a1a]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-[#2a2a2a]">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Source Reference
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded transition-colors hover:bg-gray-100 dark:hover:bg-[#252525]"
            >
              <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {selectedCitation ? (
              <div className="py-4 space-y-4">
                {/* Source Title */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    {selectedCitation.source_title}
                  </h3>
                  <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-[#252525] transition-colors flex-shrink-0">
                    <ExternalLink className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {/* Page Reference */}
                {selectedCitation.page && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Page {selectedCitation.page}
                  </div>
                )}

                {/* Citation Text */}
                <div className="p-4 rounded-lg bg-white dark:bg-[#252525] border border-gray-200 dark:border-[#2a2a2a]">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {selectedCitation.text}
                  </p>
                </div>

                {/* Source ID for debugging/reference */}
                <div className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                  Source ID: {selectedCitation.source_id}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Select a citation to view the source
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CitationPanel;
