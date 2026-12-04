'use client';

import { X } from '@phosphor-icons/react';
import { VaultPickerPanel } from './VaultPickerPanel';

interface VaultPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: { type: 'vault_document' | 'vault_folder'; id: string; name: string }) => void;
  mode: 'file' | 'folder' | 'both';
}

/**
 * Modal-wrapped vault file/folder picker. Wraps `<VaultPickerPanel>` in a
 * fixed overlay for callers that want a full-screen picking experience
 * Used when a user needs to attach an existing Vault document. For callers that
 * already live inside another modal, prefer embedding the panel inside a
 * Popover or inline section so the user doesn't see modal-on-modal.
 */
export function VaultPickerModal({ isOpen, onClose, onSelect, mode }: VaultPickerModalProps) {
  if (!isOpen) return null;

  const handleSelect = (item: { type: 'vault_document' | 'vault_folder'; id: string; name: string }) => {
    onSelect(item);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-popover border border-border rounded-lg shadow-lg w-[420px] max-h-[480px] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
          <h3 className="text-sm font-medium tracking-[-0.025em] text-foreground">
            Select from Vault
          </h3>
          <button
            onClick={onClose}
            className="ui-control-copy text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <VaultPickerPanel
          onSelect={handleSelect}
          mode={mode}
          className="flex-1 min-h-0"
        />
      </div>
    </div>
  );
}
