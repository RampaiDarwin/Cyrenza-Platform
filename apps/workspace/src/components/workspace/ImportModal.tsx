import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/overlay/dotted-dialog';
import { Button } from '@/components/ui/primitives/button';
import { 
  X,
  Upload,
  FileText,
  Upload as UploadIcon
} from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [saving, setSaving] = useState(false);

  const showSuccessMessage = (_message: string) => {
    // TODO: Wire to notification system
  };

  const showErrorMessage = (_message: string) => {
    // TODO: Wire to notification system
  };

  const ALLOWED_EXTENSIONS = new Set(['.zip', '.docx', '.pdf', '.csv', '.txt', '.md', '.html', '.epub', '.doc', '.rtf', '.odt']);

  const handleFileImport = async (file: File) => {
    try {
      setSaving(true);

      // Validate file size (25MB limit)
      if (file.size > 25 * 1024 * 1024) {
        throw new Error('File size exceeds 25MB limit');
      }

      // Validate file extension
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
        throw new Error(`Unsupported file type: ${ext}. Allowed: ${[...ALLOWED_EXTENSIONS].join(', ')}`);
      }
      
      // Auto-store in Resources/Wiki - Dispatch custom event
      const resourcesEvent = new CustomEvent('workspace-file-upload', {
        detail: {
          file,
          fileId: `settings-import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          source: 'workspace'
        }
      });
      window.dispatchEvent(resourcesEvent);
      
      // Simulate file processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      showSuccessMessage(`Successfully imported ${file.name} to Resources/Wiki`);
    } catch (error) {
      console.error('Import failed:', error);
      showErrorMessage(error instanceof Error ? error.message : 'Failed to import file');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden border-0 bg-card/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Import</DialogTitle>
          <DialogDescription>Import files to your workspace</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-[600px]">
          {/* Header */}
          <div className="p-4 border-b border-border flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-foreground" />
                <h2 className="text-lg font-normal text-foreground tracking-[-0.025em]">Import</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Import or migrate</h3>
                <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-4">Import data from files and external services</p>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="text-xs font-normal text-foreground tracking-[-0.025em] mb-2">File-based imports</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <FileText className="w-3 h-3 mr-1" />
                        Import CSV
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <FileText className="w-3 h-3 mr-1" />
                        Import HTML
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <FileText className="w-3 h-3 mr-1" />
                        Import Markdown
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <FileText className="w-3 h-3 mr-1" />
                        Import Word
                      </Button>
                    </div>
                  </div>

                  <div className="border border-dashed border-border p-4 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer group">
                    <div className="flex flex-col items-center gap-2">
                      <UploadIcon className="w-6 h-6 text-muted-foreground" />
                      <div>
                        <h4 className="text-xs font-normal text-foreground tracking-[-0.025em]">Import documents to pages</h4>
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Import DOCX, PDF, CSV, Text, Markdown, HTML, EPUB files or Zip archives to convert to pages</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-6 text-xs mt-1 font-normal tracking-[-0.025em]"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.id = 'import-modal-file-upload';
                          input.name = 'import-modal-file-upload';
                          input.accept = '.zip,.docx,.pdf,.csv,.txt,.md,.html,.epub,.doc,.rtf,.odt';
                          input.multiple = true;
                          input.onchange = (e) => {
                            const files = Array.from((e.target as HTMLInputElement).files || []);
                            if (files.length > 0) {
                              files.forEach(file => handleFileImport(file));
                            }
                          };
                          input.click();
                        }}
                        disabled={saving}
                      >
                        {saving ? 'Importing...' : 'Drag and drop files or browse'}
                      </Button>
                      <p className="text-xs text-muted-foreground/70 font-normal tracking-[-0.025em]">Maximum file size: 25MB</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-normal text-foreground tracking-[-0.025em] mb-2">Import from connected services</h4>
                    <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-2">Import data from your connected applications. Connect services in the <strong className="font-normal tracking-[-0.025em]">Connections</strong> tab first.</p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" 
                          alt="Notion"
                          className="w-3 h-3 mr-1"
                        />
                        From Notion
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" 
                          alt="Google Drive"
                          className="w-3 h-3 mr-1"
                        />
                        From Google Drive
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg" 
                          alt="Google Docs"
                          className="w-3 h-3 mr-1"
                        />
                        From Google Docs
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 text-xs justify-start font-normal tracking-[-0.025em]">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg" 
                          alt="Google Sheets"
                          className="w-3 h-3 mr-1"
                        />
                        From Google Sheets
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
