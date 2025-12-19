import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Download } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const [exportFormat, setExportFormat] = useState('json');
  const [includeDatabases, setIncludeDatabases] = useState(false);
  const [includeContent, setIncludeContent] = useState(true);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([]);

  const exportFormats = [
    { id: 'json', label: 'JSON', description: 'Standard data format' },
    { id: 'csv', label: 'CSV', description: 'Spreadsheet compatible' },
    { id: 'pdf', label: 'PDF', description: 'Document format' },
    { id: 'xlsx', label: 'Excel', description: 'Excel workbook' }
  ];

  const teamMembers = [
    { id: 'john', name: 'John Smith', email: 'john@company.com', avatar: 'JS' },
    { id: 'sarah', name: 'Sarah Wilson', email: 'sarah@company.com', avatar: 'SW' },
    { id: 'mike', name: 'Mike Johnson', email: 'mike@company.com', avatar: 'MJ' },
    { id: 'emma', name: 'Emma Davis', email: 'emma@company.com', avatar: 'ED' }
  ];

  const handleTeamMemberToggle = (memberId: string) => {
    setSelectedTeamMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleExport = () => {
    console.log('Exporting with options:', {
      format: exportFormat,
      includeDatabases,
      includeContent,
      teamMembers: selectedTeamMembers
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Workspace
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Export Format */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Export Format
            </label>
            <div className="grid grid-cols-2 gap-2">
              {exportFormats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => setExportFormat(format.id)}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    exportFormat === format.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium text-sm">{format.label}</div>
                  <div className="text-xs text-gray-500">{format.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Export Options
            </label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="databases"
                  checked={includeDatabases}
                  onCheckedChange={(checked) => setIncludeDatabases(checked === true)}
                />
                <label htmlFor="databases" className="text-sm text-gray-700">
                  Include databases
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="content"
                  checked={includeContent}
                  onCheckedChange={(checked) => setIncludeContent(checked === true)}
                />
                <label htmlFor="content" className="text-sm text-gray-700">
                  Include content
                </label>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Share with Team Members
            </label>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {teamMembers.map((member) => (
                <div key={member.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={member.id}
                    checked={selectedTeamMembers.includes(member.id)}
                    onCheckedChange={() => handleTeamMemberToggle(member.id)}
                  />
                  <div className="flex items-center gap-2 flex-1">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white font-medium">
                      {member.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {member.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {member.email}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-6">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleExport} className="flex-1">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
