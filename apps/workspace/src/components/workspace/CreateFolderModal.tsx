import { useState, useRef } from 'react';
import { Paperclip, FileText, X } from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/overlay/dotted-dialog';
import { Button } from '@/components/ui/primitives/button';
import { Input } from '@/components/ui/primitives/input';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFolder: (folderData: {
    name: string;
    files: File[];
  }) => Promise<boolean>;
}

export function CreateFolderModal({ isOpen, onClose, onCreateFolder }: CreateFolderModalProps) {
  const [folderName, setFolderName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setFiles((current) => [...current, ...newFiles]);
      event.target.value = '';
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!folderName.trim() || isSaving) return;
    setIsSaving(true);
    try {
      if (await onCreateFolder({ name: folderName.trim(), files })) {
        setFolderName('');
        setFiles([]);
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isSaving) {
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
      <DialogContent className="max-w-md bg-background border-border font-sans text-sm font-normal tracking-[-0.025em]">
        <DialogHeader>
          <DialogTitle className="text-sm text-foreground">
            New folder
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Add documents to your secure vault
          </DialogDescription>
        </DialogHeader>

        {/* Content */}
        <div className="space-y-4">
          {/* Folder Name */}
          <div>
            <label htmlFor="vault-folder-name" className="block text-xs mb-2 text-foreground">
              Folder name
            </label>
            <Input
              id="vault-folder-name"
              required
              disabled={isSaving}
              type="text"
              value={folderName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFolderName(e.target.value)}
              placeholder="e.g., Financial Documents"
              className="h-9"
            />
          </div>

          {/* File Upload */}
          <div>
            <h3 className="text-xs mb-2 text-foreground">Upload files</h3>
            <button
              type="button"
              disabled={isSaving}
              className="w-full rounded-md border border-dashed p-4 text-center transition-colors group border-border hover:border-muted-foreground hover:bg-accent"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (isSaving) return;
                const droppedFiles = Array.from(event.dataTransfer.files);
                setFiles((current) => [...current, ...droppedFiles]);
              }}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full transition-colors bg-muted group-hover:bg-accent">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-normal tracking-[-0.025em] text-foreground">Drop files or click to upload</p>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">CRE source documents up to 100 MB each</p>
                </div>
              </div>
            </button>
            
            <input
              id="folder-file-upload"
              name="folder-file-upload"
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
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
                      type="button"
                      disabled={isSaving}
                      aria-label={`Remove ${file.name}`}
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        removeFile(index);
                      }}
                      className="ui-control-copy p-1 text-muted-foreground hover:text-destructive"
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
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSaving}
            onClick={onClose}
            className="h-8"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={!folderName.trim() || isSaving}
            className="h-8"
          >
            {isSaving ? 'Creating…' : 'Create folder'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
