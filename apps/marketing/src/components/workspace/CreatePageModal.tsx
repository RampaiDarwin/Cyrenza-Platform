import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface CreatePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePage: (title: string, icon?: string) => void;
}

const pageTemplates = [
  { id: 'blank', name: 'Blank Page', icon: '📄', description: 'Start with an empty page' },
  { id: 'meeting', name: 'Meeting Notes', icon: '📝', description: 'Template for meeting notes' },
  { id: 'project', name: 'Project Plan', icon: '', description: 'Plan your next project' },
  { id: 'research', name: 'Research', icon: '🔬', description: 'Gather and organize research' },
  { id: 'brainstorm', name: 'Brainstorming', icon: '', description: 'Capture ideas and thoughts' },
];

export const CreatePageModal: React.FC<CreatePageModalProps> = ({
  isOpen,
  onClose,
  onCreatePage
}) => {
  const [title, setTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('blank');

  const handleCreate = () => {
    if (!title.trim()) return;
    
    const template = pageTemplates.find(t => t.id === selectedTemplate);
    onCreatePage(title, template?.icon);
    
    // Reset form
    setTitle('');
    setSelectedTemplate('blank');
    onClose();
  };

  const handleClose = () => {
    setTitle('');
    setSelectedTemplate('blank');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto border-0 bg-white/95 backdrop-blur-sm">
        <DialogHeader className="pb-3">
          <DialogTitle className="sr-only">
            Create New Page
          </DialogTitle>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <img src={CyrenzaLogo} alt="Cyrenza" className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-normal text-gray-900 tracking-tighter">Create New Page</h2>
              <p className="text-sm text-gray-600 font-normal tracking-tighter">Choose a template to get started</p>
            </div>
          </div>
        </div>

        <div className="py-4 space-y-6">
          {/* Page Title */}
          <div>
            <label className="block text-sm font-normal text-gray-700 mb-2 tracking-tighter">
              Page Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter page title..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors font-normal tracking-tighter"
              autoFocus
            />
          </div>

          {/* Templates */}
          <div>
            <label className="block text-sm font-normal text-gray-700 mb-3 tracking-tighter">
              Choose a Template
            </label>
            <div className="grid grid-cols-1 gap-3">
              {pageTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 text-left transition-all ${
                    selectedTemplate === template.id
                      ? 'border-gray-900 bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-2xl">{template.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-normal text-gray-900 tracking-tighter">{template.name}</h3>
                    <p className="text-sm text-gray-600 font-normal tracking-tighter">{template.description}</p>
                  </div>
                  {selectedTemplate === template.id && (
                    <div className="w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
          <Button variant="outline" className="flex-1 font-normal tracking-tighter" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            className="flex-1 bg-gray-900 text-white hover:bg-gray-800 font-normal tracking-tighter" 
            onClick={handleCreate}
            disabled={!title.trim()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Page
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
