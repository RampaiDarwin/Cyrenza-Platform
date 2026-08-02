import { useState, useRef } from 'react';
import { Paperclip, FileText, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFolder: (folderData: {
    name: string;
    files: File[];
  }) => void;
}

export function CreateFolderModal({ isOpen, onClose, onCreateFolder }: CreateFolderModalProps) {
  const [folderName, setFolderName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setFiles([...files, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (folderName.trim()) {
      onCreateFolder({
        name: folderName,
        files: files
      });
      // Reset form
      setFolderName('');
      setFiles([]);
      onClose();
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-background border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-normal tracking-[-0.025em] text-foreground">
            Create Folder
          </DialogTitle>
          <DialogDescription className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            Add documents to your secure vault
          </DialogDescription>
        </DialogHeader>

        {/* Content */}
        <div className="space-y-4">
          {/* Folder Name */}
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Folder Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={folderName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFolderName(e.target.value)}
              placeholder="e.g., Financial Documents"
              className="w-full px-0 py-2 text-sm font-normal tracking-[-0.025em] bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors text-foreground border-border focus:border-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* File Upload */}
          <div>
            <h3 className="text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">Upload Files</h3>
            <div 
              className="border border-dashed p-4 text-center transition-all duration-200 cursor-pointer group border-border hover:border-muted-foreground hover:bg-accent"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full transition-colors bg-muted group-hover:bg-accent">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-normal tracking-[-0.025em] text-foreground">Drop files or click to upload</p>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">PDF, DOC, TXT, Images up to 10MB</p>
                </div>
              </div>
            </div>
            
            <input
              id="folder-file-upload"
              name="folder-file-upload"
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
              onChange={handleFileSelect}
            />

            {files.length > 0 && (
              <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
                {files.map((file: File, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 group bg-muted rounded-lg">
                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                      <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-normal tracking-[-0.025em] truncate text-foreground">{file.name}</p>
                        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{formatFileSize(file.size)} • New upload</p>
                      </div>
                    </div>
                    <button
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        removeFile(index);
                      }}
                      className="p-1 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="px-3 py-1 text-xs font-normal tracking-[-0.025em] transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!folderName.trim()}
            className="px-3 py-1 text-xs font-normal tracking-[-0.025em] disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-foreground text-background hover:bg-foreground/90"
          >
            Create Folder
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
