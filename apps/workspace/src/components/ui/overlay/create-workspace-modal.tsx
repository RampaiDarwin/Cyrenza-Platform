import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dotted-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu';
import { useWorkspacesStore } from '@/stores';
import { workspacesApi, MemberRole, WorkspaceTemplate } from '@/lib/api/workspaces';
import { X, Plus, ChevronDown, LayoutTemplate } from 'lucide-react';

interface PendingMember {
  email: string;
  role: MemberRole;
}

interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateWorkspaceModal({ isOpen, onClose }: CreateWorkspaceModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Template state
  const [templates, setTemplates] = useState<WorkspaceTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  // Member invitation state
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<MemberRole>('editor');
  const [pendingMembers, setPendingMembers] = useState<PendingMember[]>([]);
  const [inviteErrors, setInviteErrors] = useState<string[]>([]);

  const createWorkspace = useWorkspacesStore((state) => state.createWorkspace);
  const switchWorkspace = useWorkspacesStore((state) => state.switchWorkspace);

  // Fetch templates when modal opens
  useEffect(() => {
    if (isOpen && templates.length === 0) {
      setTemplatesLoading(true);
      workspacesApi.listTemplates()
        .then((res) => setTemplates(res.templates))
        .catch(() => { /* Templates are optional — silently fail */ })
        .finally(() => setTemplatesLoading(false));
    }
  }, [isOpen, templates.length]);

  const isValidEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleAddMember = () => {
    const email = memberEmail.trim().toLowerCase();
    
    if (!email) return;
    
    if (!isValidEmail(email)) {
      return;
    }
    
    // Check for duplicates
    if (pendingMembers.some(m => m.email === email)) {
      return;
    }
    
    setPendingMembers([...pendingMembers, { email, role: memberRole }]);
    setMemberEmail('');
  };

  const handleRemoveMember = (email: string) => {
    setPendingMembers(pendingMembers.filter(m => m.email !== email));
  };

  const handleCreate = async () => {
    if (!name.trim()) return;

    setIsCreating(true);
    setInviteErrors([]);

    try {
      // Step 1: Create the workspace (from template or blank)
      let workspace;
      if (selectedTemplateId) {
        const apiWorkspace = await workspacesApi.createFromTemplate(selectedTemplateId, name.trim());
        // Map to store workspace shape by fetching through the store
        workspace = await useWorkspacesStore.getState().fetchWorkspace(apiWorkspace.workspace_id);
      } else {
        workspace = await createWorkspace({
          name: name.trim(),
          description: description.trim() || undefined,
        });
      }

      if (!workspace) {
        throw new Error('Failed to create workspace');
      }
      
      // Step 2: Invite members (if any)
      const errors: string[] = [];
      
      for (const member of pendingMembers) {
        try {
          await workspacesApi.addMember(workspace.workspace_id, {
            email: member.email,
            role: member.role,
          });
        } catch (err) {
          errors.push(`Failed to invite ${member.email}`);
          console.error(`Failed to invite ${member.email}:`, err);
        }
      }
      
      // Step 3: Switch to the newly created workspace
      switchWorkspace(workspace.workspace_id);
      console.log('[CreateWorkspaceModal] Switched to new workspace:', workspace.workspace_id);
      
      if (errors.length > 0) {
        setInviteErrors(errors);
        // Still close after a delay to show errors briefly
        setTimeout(() => {
          resetForm();
          onClose();
        }, 2000);
      } else {
        resetForm();
        onClose();
      }
    } catch (err) {
      console.error('Failed to create workspace:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setSelectedTemplateId(null);
    setMemberEmail('');
    setMemberRole('editor');
    setPendingMembers([]);
    setInviteErrors([]);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isCreating) {
      resetForm();
      onClose();
    }
  };

  const roleLabels: Record<MemberRole, string> = {
    owner: 'Owner',
    admin: 'Admin',
    editor: 'Editor',
    viewer: 'Viewer',
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px] bg-popover border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-normal tracking-[-0.025em] text-foreground">
            Create Workspace
          </DialogTitle>
          <DialogDescription className="sr-only">Set up a new workspace with team members</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {/* Workspace Name */}
          <div>
            <input
              type="text"
              placeholder="Workspace name"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
              autoFocus
              disabled={isCreating}
            />
          </div>
          
          {/* Templates */}
          {templates.length > 0 && (
            <div>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-2">
                Start from a template
              </p>
              <div className="flex gap-2 flex-wrap">
                <button
                  key="blank"
                  type="button"
                  onClick={() => setSelectedTemplateId(null)}
                  disabled={isCreating}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-normal tracking-[-0.025em] border transition-colors disabled:opacity-50 ${
                    !selectedTemplateId
                      ? 'border-foreground text-foreground bg-accent'
                      : 'border-border text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  Blank
                </button>
                {templates.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(tmpl.id);
                      if (!name) setName(tmpl.name);
                    }}
                    disabled={isCreating}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-normal tracking-[-0.025em] border transition-colors disabled:opacity-50 ${
                      selectedTemplateId === tmpl.id
                        ? 'border-foreground text-foreground bg-accent'
                        : 'border-border text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <LayoutTemplate className="w-3 h-3" />
                    {tmpl.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground resize-none"
              disabled={isCreating}
            />
          </div>

          {/* Invite Members Section */}
          <div className="pt-2">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-3">
              Invite team members (optional)
            </p>
            
            {/* Email + Role Input */}
            <div className="flex gap-2 items-center">
              <input
                type="email"
                placeholder="Email address"
                value={memberEmail}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMemberEmail(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMember();
                  }
                }}
                className="flex-1 px-0 py-1.5 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-ring text-foreground placeholder:text-muted-foreground"
                disabled={isCreating}
              />
              
              {/* Role Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild disabled={isCreating}>
                  <button className="flex items-center gap-1 px-2 py-1.5 text-xs bg-transparent border border-border hover:bg-accent transition-colors font-normal tracking-[-0.025em] text-foreground disabled:opacity-50 disabled:cursor-not-allowed">
                    {roleLabels[memberRole]}
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em] min-w-[80px]">
                  <DropdownMenuItem 
                    onClick={() => setMemberRole('editor')}
                    className="font-normal tracking-[-0.025em] text-xs"
                  >
                    Editor
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setMemberRole('viewer')}
                    className="font-normal tracking-[-0.025em] text-xs"
                  >
                    Viewer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <button
                type="button"
                onClick={handleAddMember}
                disabled={!memberEmail.trim() || !isValidEmail(memberEmail) || isCreating}
                className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Pending Members List */}
            {pendingMembers.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {pendingMembers.map((member) => (
                  <div
                    key={member.email}
                    className="flex items-center justify-between py-1.5 px-2 bg-muted/30"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                        {member.email}
                      </span>
                      <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                        {roleLabels[member.role]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.email)}
                      disabled={isCreating}
                      className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Invite Errors */}
            {inviteErrors.length > 0 && (
              <div className="mt-2 space-y-1">
                {inviteErrors.map((error, idx) => (
                  <p key={idx} className="text-xs font-normal tracking-[-0.025em] text-red-500">
                    {error}
                  </p>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Shared workspaces allow team collaboration
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            disabled={isCreating}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || isCreating}
            className="px-3 py-1.5 text-sm transition-colors font-normal tracking-[-0.025em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreating ? 'Creating...' : 'Create'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}