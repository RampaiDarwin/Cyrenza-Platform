import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  X,
  Layers
} from 'lucide-react';

interface TeamspacesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeamspacesModal: React.FC<TeamspacesModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Teamspaces</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[600px]">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-black" />
                <h2 className="text-lg font-normal text-black tracking-tighter">Teamspaces</h2>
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
                <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Team Workspaces</h3>
                <p className="text-xs text-gray-800 font-normal tracking-tighter mb-4">Manage shared workspaces and team collaboration spaces</p>
                
                <div className="p-4 border border-gray-200 rounded-lg text-center">
                  <p className="text-sm text-gray-500 mb-2">No teamspaces created yet</p>
                  <Button className="w-full h-8 text-xs font-normal tracking-tighter">
                    <Layers className="w-3 h-3 mr-1" />
                    Create Your First Teamspace
                  </Button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Teamspace Settings</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="text-xs font-normal text-black tracking-tighter">Auto-join new team members</h4>
                      <p className="text-xs text-gray-800 font-normal tracking-tighter">Automatically add new workspace members to default teamspaces</p>
                    </div>
                    <Checkbox defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="text-xs font-normal text-black tracking-tighter">Cross-teamspace visibility</h4>
                      <p className="text-xs text-gray-800 font-normal tracking-tighter">Allow teams to see and collaborate across different teamspaces</p>
                    </div>
                    <Checkbox />
                  </div>
                  
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="text-xs font-normal text-black tracking-tighter">Guest access</h4>
                      <p className="text-xs text-gray-800 font-normal tracking-tighter">Allow external guests to be invited to specific teamspaces</p>
                    </div>
                    <Checkbox defaultChecked />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Usage & Analytics</h3>
                <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-normal text-black tracking-tighter">Active Teamspaces</h4>
                      <p className="text-lg font-normal text-black tracking-tighter">0</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-normal text-black tracking-tighter">Total Members</h4>
                      <p className="text-lg font-normal text-black tracking-tighter">1</p>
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
