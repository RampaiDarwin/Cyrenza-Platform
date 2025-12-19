import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dotted-dialog';
import { Download, Check } from 'lucide-react';
import { useThemeStore } from '@/store/theme';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const [exportFormat, setExportFormat] = useState('json');
  
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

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
      <DialogContent className={`max-w-xs p-5 ${isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-gray-200'}`}>
        {/* Title */}
        <h2 className={`text-sm font-normal tracking-tighter mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
          Export
        </h2>

        {/* Format Options */}
        <div className="space-y-1 mb-5">
          {exportFormats.map((format) => (
            <button
              key={format.id}
              onClick={() => setExportFormat(format.id)}
              className={`w-full px-3 py-2 text-left text-xs font-normal tracking-tighter flex items-center justify-between transition-colors ${
                exportFormat === format.id
                  ? isDark 
                    ? 'bg-[#252525] text-white' 
                    : 'bg-gray-100 text-black'
                  : isDark 
                    ? 'text-gray-400 hover:bg-[#252525] hover:text-gray-200' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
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
            className={`flex-1 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
              isDark 
                ? 'text-gray-400 hover:text-gray-200' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Cancel
          </button>
          <button 
            onClick={handleExport} 
            className={`flex-1 px-3 py-2 text-xs font-normal tracking-tighter flex items-center justify-center gap-1.5 transition-colors ${
              isDark 
                ? 'bg-white text-black hover:bg-gray-100' 
                : 'bg-black text-white hover:bg-gray-800'
            }`}
          >
            <Download className="w-3 h-3" />
            Export
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};