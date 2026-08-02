import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { Download, Check } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const [exportFormat, setExportFormat] = useState('json');

  const exportFormats = [
    { id: 'json', label: 'JSON' },
    { id: 'csv', label: 'CSV' },
    { id: 'pdf', label: 'PDF' },
    { id: 'xlsx', label: 'Excel' }
  ];

  const handleExport = () => {
    console.log('Exporting as:', exportFormat);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xs p-5 bg-popover border-border">
        <DialogHeader className="sr-only">
          <DialogTitle>Export</DialogTitle>
          <DialogDescription>Choose an export format</DialogDescription>
        </DialogHeader>
        {/* Title */}
        <h2 className="text-sm font-normal tracking-[-0.025em] mb-4 text-foreground">
          Export
        </h2>

        {/* Format Options */}
        <div className="space-y-1 mb-5">
          {exportFormats.map((format) => (
            <button
              key={format.id}
              onClick={() => setExportFormat(format.id)}
              className={`w-full px-3 py-2 text-left text-xs font-normal tracking-[-0.025em] flex items-center justify-between transition-colors ${
                exportFormat === format.id
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              {format.label}
              {exportFormat === format.id && (
                <Check className="w-3 h-3" />
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button 
            onClick={onClose} 
            className="flex-1 px-3 py-2 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button 
            onClick={handleExport} 
            className="flex-1 px-3 py-2 text-xs font-normal tracking-[-0.025em] flex items-center justify-center gap-1.5 transition-colors bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Download className="w-3 h-3" />
            Export
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};