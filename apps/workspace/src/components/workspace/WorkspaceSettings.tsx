import { useState, useEffect, useCallback, useMemo } from 'react';

import {
  Users,
  Settings2,
  Trash2,
  LogOut,
  Crown,
  Copy,
  Archive,
  ChevronDown,
  X,
  Check,
  Plus,
  Shield,
  Eye,
  Edit2,
  Clock,
  UserX,
  RefreshCw,
  Bot,
  Loader2,
} from 'lucide-react';
import { useWorkspacesStore, useAuthStore } from '@/stores';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { Switch } from '@/components/ui/primitives/switch';
import { getAgentGradient } from '@/data/agentGradients';
import { agentsApi } from '@/lib/api';
import { workspacesApi } from '@/lib/api/workspaces';
import type { Agent } from '@/lib/api';
import type { MemberRole } from '@/stores/workspaces/types';

// =============================================================================
// TYPES
// =============================================================================

type Tab = 'general' | 'members' | 'agents';

const roleLabels: Record<MemberRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

const roleIcons: Record<MemberRole, typeof Crown> = {
  owner: Crown,
  admin: Shield,
  editor: Edit2,
  viewer: Eye,
};

// =============================================================================
// COMPONENT
// =============================================================================

export function WorkspaceSettings() {
  const [activeTab, setActiveTab] = useState<Tab>('general');

  // Workspace store
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);
  const currentWorkspace = useWorkspacesStore((s) =>
    s.currentWorkspaceId ? s.workspaces.get(s.currentWorkspaceId) : null
  );
  const membersMap = useWorkspacesStore((s) => s.members);
  const members = useMemo(
    () => (currentWorkspaceId ? membersMap.get(currentWorkspaceId) ?? [] : []),
    [membersMap, currentWorkspaceId]
  );
  const fetchMembers = useWorkspacesStore((s) => s.fetchMembers);
  const updateWorkspace = useWorkspacesStore((s) => s.updateWorkspace);
  const deleteWorkspace = useWorkspacesStore((s) => s.deleteWorkspace);
  const archiveWorkspace = useWorkspacesStore((s) => s.archiveWorkspace);
  const leaveWorkspace = useWorkspacesStore((s) => s.leaveWorkspace);
  const transferOwnership = useWorkspacesStore((s) => s.transferOwnership);
  const duplicateWorkspace = useWorkspacesStore((s) => s.duplicateWorkspace);
  const addMember = useWorkspacesStore((s) => s.addMember);
  const updateMemberRole = useWorkspacesStore((s) => s.updateMemberRole);
  const removeMember = useWorkspacesStore((s) => s.removeMember);
  const isSaving = useWorkspacesStore((s) => s.isSaving);

  // Auth store
  const currentUserId = useAuthStore((s) => s.user?.user_id);

  // Local editing state
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferTargetId, setTransferTargetId] = useState('');

  // Member invite state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<MemberRole>('editor');
  const [inviteError, setInviteError] = useState('');

  // Per-workspace agent allowlist state
  const [agentsList, setAgentsList] = useState<Agent[]>([]);
  const [isLoadingAgents, setIsLoadingAgents] = useState(false);
  const [savingAgentId, setSavingAgentId] = useState<string | null>(null);

  // Toast
  const [toast, setToast] = useState('');

  // Sync local state with workspace
  useEffect(() => {
    if (currentWorkspace) {
      setEditName(currentWorkspace.name);
      setEditDescription(currentWorkspace.description || '');
      setIsDirty(false);
    }
  }, [currentWorkspace]);

  // Fetch members when workspace or tab changes
  useEffect(() => {
    if (currentWorkspaceId && activeTab === 'members') {
      fetchMembers(currentWorkspaceId);
    }
  }, [currentWorkspaceId, activeTab, fetchMembers]);

  // Fetch the full tenant-available agent list when the agents tab opens.
  // We deliberately omit workspace_id here — the picker shows ALL agents the
  // tenant can access so admins can choose which to disable for this workspace.
  useEffect(() => {
    if (activeTab !== 'agents' || agentsList.length > 0) return;
    let cancelled = false;
    (async () => {
      setIsLoadingAgents(true);
      try {
        const response = await agentsApi.list(undefined, 1, 200);
        if (!cancelled) setAgentsList(response.items);
      } catch (err) {
        console.error('Failed to load agents for workspace allowlist', err);
      } finally {
        if (!cancelled) setIsLoadingAgents(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, agentsList.length]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  // Per-workspace agent allowlist toggle. Defined here (above the early
  // return) so the hook is called unconditionally on every render.
  const handleAgentToggle = useCallback(
    async (agentId: string) => {
      if (!currentWorkspaceId || !currentWorkspace) return;
      const disabled = currentWorkspace.settings?.disabled_agents ?? [];
      const updated = disabled.includes(agentId)
        ? disabled.filter((id) => id !== agentId)
        : [...disabled, agentId];

      setSavingAgentId(agentId);
      try {
        await workspacesApi.updateSettings(currentWorkspaceId, {
          disabled_agents: updated,
        });
        // Reflect into the workspace store so the picker filter updates immediately.
        await updateWorkspace(currentWorkspaceId, {
          settings: { ...currentWorkspace.settings, disabled_agents: updated },
        });
      } catch {
        showToast('Failed to update agent allowlist');
      } finally {
        setSavingAgentId(null);
      }
    },
    [currentWorkspaceId, currentWorkspace, updateWorkspace, showToast]
  );

  if (!currentWorkspace || !currentWorkspaceId) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        No workspace selected
      </div>
    );
  }

  const isOwner = currentWorkspace.user_role === 'owner';
  const isAdmin = isOwner || currentWorkspace.user_role === 'admin';
  const isPersonal = currentWorkspace.is_personal;
  // Backend Phase 11+ requires ADMIN for PUT /workspaces/{id}/settings,
  // POST /workspaces/{id}/members, and member-mutation endpoints. Editors
  // can read but no longer mutate workspace settings or membership.
  const canEdit = !isPersonal && isAdmin;

  // Split members into active and pending
  const activeMembers = useMemo(
    () => members.filter((m) => m.status !== 'invited'),
    [members]
  );
  const pendingMembers = useMemo(
    () => members.filter((m) => m.status === 'invited'),
    [members]
  );

  // =========================================================================
  // HANDLERS
  // =========================================================================

  const handleSave = async () => {
    if (!isDirty) return;
    try {
      await updateWorkspace(currentWorkspaceId, {
        name: editName.trim(),
        description: editDescription.trim() || undefined,
      });
      setIsDirty(false);
      showToast('Workspace updated');
    } catch {
      showToast('Failed to update workspace');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteWorkspace(currentWorkspaceId);
      setShowDeleteConfirm(false);
      showToast('Workspace deleted');
    } catch {
      showToast('Failed to delete workspace');
    }
  };

  const handleArchive = async () => {
    try {
      await archiveWorkspace(currentWorkspaceId);
      showToast('Workspace archived');
    } catch {
      showToast('Failed to archive workspace');
    }
  };

  const handleLeave = async () => {
    try {
      await leaveWorkspace(currentWorkspaceId);
      setShowLeaveConfirm(false);
      showToast('Left workspace');
    } catch {
      showToast('Failed to leave workspace');
    }
  };

  const handleDuplicate = async () => {
    try {
      const dup = await duplicateWorkspace(currentWorkspaceId, {
        name: `${currentWorkspace.name} (Copy)`,
        include_documents: true,
        include_artifacts: true,
      });
      if (dup) showToast(`Duplicated as "${dup.name}"`);
    } catch {
      showToast('Failed to duplicate workspace');
    }
  };

  const handleTransfer = async () => {
    if (!transferTargetId) return;
    try {
      await transferOwnership(currentWorkspaceId, { new_owner_id: transferTargetId });
      setShowTransferModal(false);
      setTransferTargetId('');
      showToast('Ownership transferred');
    } catch {
      showToast('Failed to transfer ownership');
    }
  };

  const handleInvite = async () => {
    const email = inviteEmail.trim().toLowerCase();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError('Invalid email address');
      return;
    }
    setInviteError('');
    try {
      await addMember(currentWorkspaceId, { email, role: inviteRole });
      setInviteEmail('');
      showToast(`Invited ${email}`);
    } catch {
      setInviteError('Failed to invite member');
    }
  };

  const handleRoleChange = async (userId: string, role: MemberRole) => {
    try {
      await updateMemberRole(currentWorkspaceId, userId, role);
    } catch {
      showToast('Failed to update role');
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      await removeMember(currentWorkspaceId, userId);
      showToast('Member removed');
    } catch {
      showToast('Failed to remove member');
    }
  };

  const handleCancelInvite = async (invitationId: string) => {
    try {
      const { workspacesApi } = await import('@/lib/api/workspaces');
      await workspacesApi.cancelInvite(currentWorkspaceId, invitationId);
      await fetchMembers(currentWorkspaceId);
      showToast('Invitation cancelled');
    } catch {
      showToast('Failed to cancel invitation');
    }
  };

  const handleResendInvite = async (invitationId: string) => {
    try {
      const { workspacesApi } = await import('@/lib/api/workspaces');
      await workspacesApi.resendInvite(currentWorkspaceId, invitationId);
      showToast('Invitation resent');
    } catch {
      showToast('Failed to resend invitation');
    }
  };

  // =========================================================================
  // RENDER
  // =========================================================================

  const tabs: { id: Tab; label: string; icon: typeof Settings2 }[] = [
    { id: 'general', label: 'General', icon: Settings2 },
    ...(!isPersonal ? [{ id: 'members' as Tab, label: 'Members', icon: Users }] : []),
    ...(!isPersonal && isAdmin ? [{ id: 'agents' as Tab, label: 'Agents', icon: Bot }] : []),
  ];

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Workspace Header */}
        <div className="mb-6">
          <h1 className="text-lg font-normal tracking-[-0.07em] text-foreground">
            {currentWorkspace.name}
          </h1>
          <p className="text-sm text-muted-foreground font-normal tracking-[-0.07em] mt-1">
            {isPersonal ? 'Personal workspace' : 'Shared workspace'}
            {' · '}
            {currentWorkspace.member_count} {currentWorkspace.member_count === 1 ? 'member' : 'members'}
            {' · '}
            {currentWorkspace.document_count} documents
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 rounded-none transition-colors ${
                  isActive
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div>
          {activeTab === 'general' && (
            <div className="space-y-1">
              {/* Name & Description */}
              <div className="p-6 border bg-card border-card">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                  Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                      Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setEditName(e.target.value);
                        setIsDirty(true);
                      }}
                      disabled={!canEdit}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground placeholder:text-muted-foreground disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                      Description
                    </label>
                    <textarea
                      value={editDescription}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                        setEditDescription(e.target.value);
                        setIsDirty(true);
                      }}
                      disabled={!canEdit}
                      rows={3}
                      placeholder="Describe this workspace..."
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground placeholder:text-muted-foreground resize-none disabled:opacity-50"
                    />
                  </div>
                </div>
                {isDirty && canEdit && (
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={handleSave}
                      disabled={isSaving || !editName.trim()}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-colors"
                    >
                      {isSaving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => {
                        setEditName(currentWorkspace.name);
                        setEditDescription(currentWorkspace.description || '');
                        setIsDirty(false);
                      }}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-6 border bg-card border-card">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                  Info
                </h2>
                <div className="space-y-3 text-sm font-normal tracking-[-0.07em]">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span className="text-foreground">{isPersonal ? 'Personal' : 'Shared'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Your role</span>
                    <span className="text-foreground">{roleLabels[currentWorkspace.user_role]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Members</span>
                    <span className="text-foreground">{currentWorkspace.member_count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Documents</span>
                    <span className="text-foreground">{currentWorkspace.document_count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Artifacts</span>
                    <span className="text-foreground">{currentWorkspace.artifact_count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span className="text-foreground">
                      {new Date(currentWorkspace.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-6 border bg-card border-card">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                  Actions
                </h2>
                <div className="space-y-2">
                  {!isPersonal && (
                    <button
                      onClick={handleDuplicate}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-normal tracking-[-0.07em] text-foreground hover:bg-accent transition-colors text-left"
                    >
                      <Copy className="w-4 h-4 text-muted-foreground" />
                      Duplicate workspace
                    </button>
                  )}
                  {isOwner && !isPersonal && (
                    <button
                      onClick={() => setShowTransferModal(true)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-normal tracking-[-0.07em] text-foreground hover:bg-accent transition-colors text-left"
                    >
                      <Crown className="w-4 h-4 text-muted-foreground" />
                      Transfer ownership
                    </button>
                  )}
                  {isOwner && !isPersonal && (
                    <button
                      onClick={handleArchive}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-normal tracking-[-0.07em] text-yellow-600 hover:bg-accent transition-colors text-left"
                    >
                      <Archive className="w-4 h-4" />
                      Archive workspace
                    </button>
                  )}
                  {!isOwner && !isPersonal && (
                    <button
                      onClick={() => setShowLeaveConfirm(true)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-normal tracking-[-0.07em] text-red-500 hover:bg-accent transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Leave workspace
                    </button>
                  )}
                  {isOwner && !isPersonal && (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-normal tracking-[-0.07em] text-red-500 hover:bg-accent transition-colors text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete workspace
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-1">
              {/* Invite */}
              {canEdit && !isPersonal && (
                <div className="p-6 border bg-card border-card">
                  <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                    Invite Members
                  </h2>
                  <div className="flex gap-2 items-center">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setInviteEmail(e.target.value);
                        setInviteError('');
                      }}
                      onKeyDown={(e: React.KeyboardEvent) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleInvite();
                        }
                      }}
                      placeholder="Email address"
                      className="flex-1 px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-1 px-2 py-1.5 text-xs bg-transparent border border-border hover:bg-accent transition-colors font-normal tracking-[-0.07em] text-foreground">
                          {roleLabels[inviteRole]}
                          <ChevronDown className="w-3 h-3 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="font-normal tracking-[-0.07em] min-w-[80px]">
                        <DropdownMenuItem onClick={() => setInviteRole('admin')} className="text-xs">
                          Admin
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setInviteRole('editor')} className="text-xs">
                          Editor
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setInviteRole('viewer')} className="text-xs">
                          Viewer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <button
                      onClick={handleInvite}
                      disabled={!inviteEmail.trim()}
                      className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {inviteError && (
                    <p className="text-xs font-normal tracking-[-0.07em] text-red-500 mt-2">
                      {inviteError}
                    </p>
                  )}
                </div>
              )}

              {/* Active Members List */}
              <div className="p-6 border bg-card border-card">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                  Members ({activeMembers.length})
                </h2>
                {activeMembers.length === 0 ? (
                  <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                    No members loaded yet
                  </p>
                ) : (
                  <div className="space-y-1">
                    {activeMembers.map((member) => {
                      const RoleIcon = roleIcons[member.role] || Eye;
                      const isCurrentUser = member.user_id === currentUserId;
                      const canManage = isOwner && !isCurrentUser;
                      const accessExpiry = member.access_expires_at
                        ? new Date(member.access_expires_at)
                        : null;
                      const isExpiringSoon = accessExpiry && accessExpiry.getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000;

                      return (
                        <div
                          key={member.user_id}
                          className="flex items-center justify-between py-2 px-2 hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-normal flex-shrink-0">
                              {(member.name || member.email)[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                                {member.name || member.email}
                                {isCurrentUser && (
                                  <span className="text-muted-foreground ml-1">(you)</span>
                                )}
                              </p>
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                                  {member.email}
                                </p>
                                {accessExpiry && (
                                  <span className={`text-[10px] font-normal tracking-[-0.07em] px-1.5 py-0.5 ${isExpiringSoon ? 'text-amber-600 bg-amber-50' : 'text-muted-foreground bg-muted/50'}`}>
                                    expires {accessExpiry.toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {canManage ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground border border-border hover:bg-accent transition-colors">
                                    <RoleIcon className="w-3 h-3" />
                                    {roleLabels[member.role]}
                                    <ChevronDown className="w-3 h-3" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="font-normal tracking-[-0.07em] min-w-[120px]">
                                  <DropdownMenuItem
                                    onClick={() => handleRoleChange(member.user_id, 'admin')}
                                    className="text-xs"
                                  >
                                    <Shield className="w-3 h-3 mr-2" />
                                    Admin
                                    {member.role === 'admin' && <Check className="w-3 h-3 ml-auto" />}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleRoleChange(member.user_id, 'editor')}
                                    className="text-xs"
                                  >
                                    <Edit2 className="w-3 h-3 mr-2" />
                                    Editor
                                    {member.role === 'editor' && <Check className="w-3 h-3 ml-auto" />}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleRoleChange(member.user_id, 'viewer')}
                                    className="text-xs"
                                  >
                                    <Eye className="w-3 h-3 mr-2" />
                                    Viewer
                                    {member.role === 'viewer' && <Check className="w-3 h-3 ml-auto" />}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleRemoveMember(member.user_id)}
                                    className="text-xs text-red-500"
                                  >
                                    <Trash2 className="w-3 h-3 mr-2" />
                                    Remove
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <span className="flex items-center gap-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                                <RoleIcon className="w-3 h-3" />
                                {roleLabels[member.role]}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pending Invitations */}
              {pendingMembers.length > 0 && (
                <div className="p-6 border bg-card border-card">
                  <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
                    Pending Invitations ({pendingMembers.length})
                  </h2>
                  <div className="space-y-1">
                    {pendingMembers.map((member) => (
                      <div
                        key={member.invitation_id || member.user_id}
                        className="flex items-center justify-between py-2 px-2 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-normal flex-shrink-0 border border-dashed border-border">
                            {(member.name || member.email)[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground truncate">
                              {member.email}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground">
                                Invited as {roleLabels[member.role]}
                              </span>
                              {member.invitation_expires && (
                                <span className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground">
                                  · expires {new Date(member.invitation_expires).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {canEdit && (
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {member.invitation_id && (
                              <button
                                onClick={() => handleResendInvite(member.invitation_id!)}
                                className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                                title="Resend invitation"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {member.invitation_id && (
                              <button
                                onClick={() => handleCancelInvite(member.invitation_id!)}
                                className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                                title="Cancel invitation"
                              >
                                <UserX className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'agents' && (
            <div className="space-y-1">
              <div className="p-6 border bg-card border-border">
                <p className="text-sm font-normal tracking-[-0.07em] text-foreground mb-1">
                  Workspace agent allowlist
                </p>
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-4">
                  Disable agents for this workspace only. Tenant-level enabled
                  industries still apply. Disabled agents do not appear in the
                  picker, and chat completions against them return 403.
                </p>

                {isLoadingAgents ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {agentsList.map((agent) => {
                      const disabledList =
                        currentWorkspace.settings?.disabled_agents ?? [];
                      const isAgentDisabled = disabledList.includes(agent.id);
                      const isSavingThis = savingAgentId === agent.id;
                      return (
                        <div
                          key={agent.id}
                          className="flex items-center justify-between py-2 border-b border-border last:border-b-0"
                        >
                          <div className="flex items-center gap-2.5 flex-1 min-w-0 mr-3">
                            <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
                              <img
                                src={getAgentGradient(agent.name, agent.industry)}
                                alt=""
                                className="w-full h-full object-cover rounded-full"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                                {agent.name}
                              </p>
                              <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                                {agent.industry}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={!isAgentDisabled}
                            onCheckedChange={() => handleAgentToggle(agent.id)}
                            disabled={isSavingThis}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Workspace"
        itemName={currentWorkspace.name}
        description="This action cannot be undone and all workspace data will be permanently removed."
        confirmLabel="Delete Workspace"
      />

      {/* Leave Confirmation */}
      <ConfirmDeleteModal
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={handleLeave}
        title="Leave Workspace"
        itemName={currentWorkspace.name}
        description="You will lose access to all workspace content."
        confirmLabel="Leave"
      />

      {/* Transfer Ownership Modal */}
        {showTransferModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              onClick={() => setShowTransferModal(false)}
              className="absolute inset-0 bg-black/50"
            />
            <div
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="relative z-10 w-full max-w-md p-6 bg-background border border-border"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground">
                  Transfer Ownership
                </h2>
                <button onClick={() => setShowTransferModal(false)} className="p-1 hover:bg-accent">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground mb-4">
                Select a member to transfer ownership to. You will become an editor.
              </p>
              <div className="space-y-1 mb-4 max-h-48 overflow-y-auto">
                {members
                  .filter((m) => m.user_id !== currentUserId)
                  .map((member) => (
                    <button
                      key={member.user_id}
                      onClick={() => setTransferTargetId(member.user_id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-left text-sm font-normal tracking-[-0.07em] transition-colors ${
                        transferTargetId === member.user_id
                          ? 'bg-accent text-foreground border border-border'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent'
                      }`}
                    >
                      <Shield className="w-4 h-4" />
                      <span className="truncate">{member.name || member.email}</span>
                      {transferTargetId === member.user_id && <Check className="w-4 h-4 ml-auto" />}
                    </button>
                  ))}
                {members.filter((m) => m.user_id !== currentUserId).length === 0 && (
                  <p className="text-sm text-muted-foreground px-3 py-2">
                    No other members to transfer to
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowTransferModal(false)}
                  className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTransfer}
                  disabled={!transferTargetId}
                  className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-colors"
                >
                  Transfer
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Toast */}
        {toast && (
          <div
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background z-50"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-[-0.07em]">{toast}</span>
          </div>
        )}
    </div>
  );
}
