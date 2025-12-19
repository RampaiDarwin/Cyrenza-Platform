import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Folder,
  Users,
  Bot,
  Paperclip,
  Settings,
  X,
  Plus,
  Wrench,
  ChevronDown
} from 'lucide-react';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (projectData: ProjectFormData) => void;
}

interface ProjectFormData {
  name: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  teamMembers: TeamMemberData[];
  aiEmployees: string[];
  aiInstructions: string;
  tools: string[];
  dueDate?: string;
  attachedFiles: File[];
  settings: {
    requireApproval: boolean;
    notifications: {
      milestones: boolean;
      deadlines: boolean;
      aiUpdates: boolean;
    };
  };
}

interface TeamMemberData {
  email: string;
  role: 'admin' | 'editor' | 'viewer' | 'commenter';
}

const aiEmployees = [
  { id: 'strategic-analyst', name: 'Cy Strategic Analyst', icon: CyrenzaLogo },
  { id: 'marketing-specialist', name: 'Cy Marketing Specialist', icon: CyrenzaLogo },
  { id: 'data-analyst', name: 'Cy Data Analyst', icon: CyrenzaLogo },
  { id: 'operations-manager', name: 'Cy Operations', icon: CyrenzaLogo },
  { id: 'innovation-specialist', name: 'Cy Innovations', icon: CyrenzaLogo }
];

const availableTools = [
  { id: 'github', name: 'GitHub', description: 'Code repository integration' },
  { id: 'figma', name: 'Figma', description: 'Design collaboration' },
  { id: 'slack', name: 'Slack', description: 'Team communication' },
  { id: 'google-drive', name: 'Google Drive', description: 'File storage' },
  { id: 'jira', name: 'Jira', description: 'Issue tracking' },
  { id: 'confluence', name: 'Confluence', description: 'Documentation' },
  { id: 'zoom', name: 'Zoom', description: 'Video conferencing' },
  { id: 'calendar', name: 'Calendar', description: 'Schedule management' }
];

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject
}) => {
  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    priority: 'medium',
    teamMembers: [],
    aiEmployees: [],
    aiInstructions: '',
    tools: [],
    dueDate: '',
    attachedFiles: [],
    settings: {
      requireApproval: false,
      notifications: {
        milestones: true,
        deadlines: true,
        aiUpdates: true
      }
    }
  });

  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<TeamMemberData['role']>('editor');
  const [showToolsDropdown, setShowToolsDropdown] = useState(false);

  const handleAddTeamMember = () => {
    if (newMemberEmail && !formData.teamMembers.find(m => m.email === newMemberEmail)) {
      setFormData(prev => ({
        ...prev,
        teamMembers: [...prev.teamMembers, { email: newMemberEmail, role: newMemberRole }]
      }));
      setNewMemberEmail('');
    }
  };

  const handleRemoveTeamMember = (email: string) => {
    setFormData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.filter(m => m.email !== email)
    }));
  };

  const handleToggleAIEmployee = (employeeId: string) => {
    setFormData(prev => ({
      ...prev,
      aiEmployees: prev.aiEmployees.includes(employeeId)
        ? prev.aiEmployees.filter(id => id !== employeeId)
        : [...prev.aiEmployees, employeeId]
    }));
  };

  const handleToggleTool = (toolId: string) => {
    setFormData(prev => ({
      ...prev,
      tools: prev.tools.includes(toolId)
        ? prev.tools.filter(id => id !== toolId)
        : [...prev.tools, toolId]
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setFormData(prev => ({
      ...prev,
      attachedFiles: [...prev.attachedFiles, ...files]
    }));
  };

  const handleSubmit = () => {
    if (formData.name.trim()) {
      onCreateProject(formData);
      // Reset form
      setFormData({
        name: '',
        description: '',
        priority: 'medium',
        teamMembers: [],
        aiEmployees: [],
        aiInstructions: '',
        tools: [],
        dueDate: '',
        attachedFiles: [],
        settings: {
          requireApproval: false,
          notifications: {
            milestones: true,
            deadlines: true,
            aiUpdates: true
          }
        }
      });
      onClose();
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700';
      case 'editor': return 'bg-green-100 text-green-700';
      case 'viewer': return 'bg-blue-100 text-blue-700';
      case 'commenter': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Folder className="w-5 h-5" />
            Create New Project
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter project name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your project..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Users className="w-4 h-4 inline mr-2" />
              Team Members
            </label>
            
            <div className="border border-gray-200 rounded-md p-3 space-y-3">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="Enter email address..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="commenter">Commenter</option>
                </select>
                <Button size="sm" onClick={handleAddTeamMember}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.teamMembers.length > 0 && (
                <div className="space-y-2">
                  {formData.teamMembers.map((member, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{member.email}</span>
                        <Badge className={`text-xs ${getRoleColor(member.role)}`}>
                          {member.role}
                        </Badge>
                      </div>
                      <button
                        onClick={() => handleRemoveTeamMember(member.email)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Employees */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Bot className="w-4 h-4 inline mr-2" />
              AI Employees
            </label>
            
            <div className="grid grid-cols-1 gap-2 border border-gray-200 rounded-md p-3">
              {aiEmployees.map((employee) => (
                <div key={employee.id} className="flex items-center space-x-3">
                  <Checkbox
                    checked={formData.aiEmployees.includes(employee.id)}
                    onCheckedChange={() => handleToggleAIEmployee(employee.id)}
                  />
                  <img src={employee.icon} alt={employee.name} className="w-4 h-4" />
                  <span className="text-sm">{employee.name}</span>
                </div>
              ))}
            </div>

            {formData.aiEmployees.length > 0 && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instructions for AI Employees
                </label>
                <textarea
                  value={formData.aiInstructions}
                  onChange={(e) => setFormData(prev => ({ ...prev, aiInstructions: e.target.value }))}
                  placeholder="Provide specific instructions for the AI employees working on this project..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Tools */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Wrench className="w-4 h-4 inline mr-2" />
              Project Tools
            </label>
            
            <div className="relative">
              <button
                onClick={() => setShowToolsDropdown(!showToolsDropdown)}
                className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <span>Select tools for this project</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              
              {showToolsDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {availableTools.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleToggleTool(tool.id)}
                    >
                      <Checkbox
                        checked={formData.tools.includes(tool.id)}
                        onCheckedChange={() => handleToggleTool(tool.id)}
                        className="mr-3"
                      />
                      <div>
                        <div className="text-sm font-medium">{tool.name}</div>
                        <div className="text-xs text-gray-500">{tool.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formData.tools.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {formData.tools.map((toolId) => {
                  const tool = availableTools.find(t => t.id === toolId);
                  return (
                    <Badge key={toolId} className="bg-blue-100 text-blue-700">
                      {tool?.name}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>

          {/* File Attachments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Paperclip className="w-4 h-4 inline mr-2" />
              Attach Files
            </label>
            
            <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                <Paperclip className="w-6 h-6 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload files</span>
              </label>
            </div>

            {formData.attachedFiles.length > 0 && (
              <div className="mt-2 space-y-1">
                {formData.attachedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded text-sm">
                    <span>{file.name}</span>
                    <button
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        attachedFiles: prev.attachedFiles.filter((_, i) => i !== index)
                      }))}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Project Settings */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Settings className="w-4 h-4 inline mr-2" />
              Project Settings
            </label>
            
            <div className="space-y-3 border border-gray-200 rounded-md p-3">
              <div className="flex items-center space-x-3">
                <Checkbox
                  checked={formData.settings.requireApproval}
                  onCheckedChange={(checked) => setFormData(prev => ({
                    ...prev,
                    settings: { ...prev.settings, requireApproval: checked as boolean }
                  }))}
                />
                <div>
                  <div className="text-sm font-medium">Require Approval</div>
                  <div className="text-xs text-gray-500">All changes must be approved before going live</div>
                </div>
              </div>

              <div>
                <div className="text-sm font-medium mb-2">Notifications</div>
                <div className="space-y-2 ml-4">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={formData.settings.notifications.milestones}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          notifications: { ...prev.settings.notifications, milestones: checked as boolean }
                        }
                      }))}
                    />
                    <span className="text-sm">Milestone updates</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={formData.settings.notifications.deadlines}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          notifications: { ...prev.settings.notifications, deadlines: checked as boolean }
                        }
                      }))}
                    />
                    <span className="text-sm">Deadline reminders</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={formData.settings.notifications.aiUpdates}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          notifications: { ...prev.settings.notifications, aiUpdates: checked as boolean }
                        }
                      }))}
                    />
                    <span className="text-sm">AI employee updates</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!formData.name.trim()}>
            Create Project
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
