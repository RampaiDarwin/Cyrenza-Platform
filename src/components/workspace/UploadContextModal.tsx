import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { FileUpload } from '@/components/ui/FileUpload';
import { Badge } from '@/components/ui/badge';
import { DotLoader } from '@/components/ui/dot-loader';
import { 
  FileText, 
  Database, 
  Brain,
  CheckCircle
} from 'lucide-react';

interface UploadContextModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[], contextType: string, description: string) => void;
}

export function UploadContextModal({ isOpen, onClose, onUpload }: UploadContextModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [contextType, setContextType] = useState<string>('general');
  const [description, setDescription] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  const contextTypes = [
    {
      value: 'general',
      label: 'General Context',
      description: 'Documents, guidelines, or reference materials',
      icon: FileText
    },
    {
      value: 'data',
      label: 'Data Context',
      description: 'Spreadsheets, databases, or structured data',
      icon: Database
    },
    {
      value: 'knowledge',
      label: 'Knowledge Base',
      description: 'Training materials or domain-specific knowledge',
      icon: Brain
    }
  ];

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileRemove = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    try {
      await onUpload(selectedFiles, contextType, description);
      // Reset form
      setSelectedFiles([]);
      setDescription('');
      setContextType('general');
      onClose();
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const getTotalSize = () => {
    return selectedFiles.reduce((total, file) => total + file.size, 0);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader className="pb-3">
          <DialogTitle className="sr-only">Upload Context Files</DialogTitle>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
          <div className="flex-1">
            <h2 className="heading-secondary text-foreground">
              Upload Context
            </h2>
            <p className="text-body-small text-muted-foreground mt-1">
              Provide context files for AI employees to reference
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 py-4">
          {/* Context Type Selection */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Context Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {contextTypes.map((type) => {
                const IconComponent = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setContextType(type.value)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      contextType === type.value
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <IconComponent className="h-4 w-4" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{type.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors resize-none"
              placeholder="Describe what this context contains and how AI employees should use it..."
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Upload Files
            </label>
            <FileUpload
              onFileSelect={handleFileSelect}
              onFileRemove={handleFileRemove}
              files={selectedFiles}
              multiple={true}
              maxFiles={20}
              maxSize={50}
              accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.csv,.json,.md"
              placeholder="Upload context files (documents, spreadsheets, presentations)"
            />
          </div>

          {/* Upload Summary */}
          {selectedFiles.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-foreground">Upload Summary</h4>
                <Badge variant="secondary">
                  {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''}
                </Badge>
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>Total size: {formatFileSize(getTotalSize())}</span>
                <span>Type: {contextTypes.find(t => t.value === contextType)?.label}</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={uploading}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={selectedFiles.length === 0 || uploading}
              className="flex-1 gap-2"
            >
              {uploading ? (
                <div className="flex items-center space-x-2">
                  <DotLoader 
                    frames={[
                      [0, 1, 2], // Top row
                      [7, 8, 9], // Moving down
                      [14, 15, 16], // Center
                      [21, 22, 23], // Moving down
                      [28, 29, 30], // Moving down
                      [35, 36, 37], // Moving down
                      [42, 43, 44], // Bottom row
                    ]}
                    isPlaying={true}
                    duration={150}
                    dotClassName="bg-white/50 [&.active]:bg-white h-1 w-1"
                    className="scale-75"
                  />
                  <span>Uploading...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>Upload Context</span>
                </div>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
