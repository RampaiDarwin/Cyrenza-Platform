/**
 * useWorkspacesData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for workspace components.
 */

import { useMemo, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useWorkspaces,
  useWorkspace,
  useWorkspaceMembers,
  useWorkspaceTemplates,
  useCreateWorkspace,
  useUpdateWorkspace,
  useDeleteWorkspace,
  useArchiveWorkspace,
  useDuplicateWorkspace,
  useLeaveWorkspace,
  useAddWorkspaceMember,
  useRemoveWorkspaceMember,
  workspaceKeys,
} from './useWorkspaces';
import { useWorkspacesUIStore } from '@/stores';
import type { WorkspaceResponse } from '@/lib/api/workspaces';

// =============================================================================
// TYPES
// =============================================================================

export interface AdaptedWorkspace {
  id: string;
  name: string;
  description?: string;
  type: 'personal' | 'team' | 'organization';
  icon?: string;
  color?: string;
  memberCount: number;
  isOwner: boolean;
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// ADAPTERS
// =============================================================================

const adaptWorkspace = (ws: WorkspaceResponse, userId?: string): AdaptedWorkspace => ({
  id: ws.workspace_id,
  name: ws.name,
  description: ws.description,
  type: ws.is_personal ? 'personal' : 'team',
  icon: undefined, // Not in API response
  color: undefined, // Not in API response
  memberCount: ws.member_count || 1,
  isOwner: ws.owner_id === userId,
  isShared: ws.shared || (ws.member_count || 0) > 1,
  createdAt: ws.created_at,
  updatedAt: ws.updated_at,
});

// =============================================================================
// HOOK
// =============================================================================

export function useWorkspacesData(userId?: string) {
  const queryClient = useQueryClient();

  // ---------------------------------------------------------------------------
  // CLIENT STATE (Zustand UI Store)
  // ---------------------------------------------------------------------------

  const {
    currentWorkspaceId,
    setCurrentWorkspace,
    switchWorkspace,
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    isSidebarExpanded,
    toggleSidebar,
    searchQuery,
    setSearchQuery,
    filterShared,
    setFilterShared,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    showCreateModal,
    openCreateModal,
    closeCreateModal,
    showDeleteModal,
    selectedWorkspaceId,
    openDeleteModal,
    closeDeleteModal,
    showInviteModal,
    openInviteModal,
    closeInviteModal,
    showSettingsModal,
    openSettingsModal,
    closeSettingsModal,
    showArchiveModal,
    openArchiveModal,
    closeArchiveModal,
    showLeaveModal,
    openLeaveModal,
    closeLeaveModal,
    showDuplicateModal,
    openDuplicateModal,
    closeDuplicateModal,
    selectedMemberIds,
    selectMember,
    deselectMember,
    clearMemberSelection,
    inviteEmails,
    addInviteEmail,
    removeInviteEmail,
    inviteRole,
    setInviteRole,
    resetInviteForm,
    isCreating,
    setIsCreating,
    isDeleting,
    setIsDeleting,
    selectedTemplateId,
    selectTemplate,
    showTemplates,
    setShowTemplates,
  } = useWorkspacesUIStore();

  // ---------------------------------------------------------------------------
  // SERVER STATE (React Query)
  // ---------------------------------------------------------------------------

  const {
    data: workspacesData,
    isLoading: isLoadingWorkspaces,
    error: workspacesError,
    refetch: refetchWorkspaces,
  } = useWorkspaces();

  const {
    data: currentWorkspaceData,
    isLoading: isLoadingCurrentWorkspace,
  } = useWorkspace(currentWorkspaceId || '');

  const {
    data: membersData,
    isLoading: isLoadingMembers,
  } = useWorkspaceMembers(currentWorkspaceId || '');

  const {
    data: templatesData,
    isLoading: isLoadingTemplates,
  } = useWorkspaceTemplates();

  // ---------------------------------------------------------------------------
  // MUTATIONS
  // ---------------------------------------------------------------------------

  const createMutation = useCreateWorkspace();
  const updateMutation = useUpdateWorkspace();
  const deleteMutation = useDeleteWorkspace();
  const archiveMutation = useArchiveWorkspace();
  const duplicateMutation = useDuplicateWorkspace();
  const leaveMutation = useLeaveWorkspace();
  const addMemberMutation = useAddWorkspaceMember();
  const removeMemberMutation = useRemoveWorkspaceMember();

  // ---------------------------------------------------------------------------
  // COMPUTED DATA
  // ---------------------------------------------------------------------------

  const workspaces = useMemo((): AdaptedWorkspace[] => {
    if (!workspacesData?.workspaces) return [];
    return workspacesData.workspaces.map((ws) => adaptWorkspace(ws, userId));
  }, [workspacesData, userId]);

  const currentWorkspace = useMemo((): AdaptedWorkspace | null => {
    if (!currentWorkspaceData) return null;
    return adaptWorkspace(currentWorkspaceData, userId);
  }, [currentWorkspaceData, userId]);

  const members = useMemo(() => {
    if (!membersData?.members) return [];
    return membersData.members.map((m) => ({
      id: m.user_id,
      workspace_id: currentWorkspaceId || '',
      ...m,
    }));
  }, [membersData, currentWorkspaceId]);

  const templates = useMemo(() => {
    return templatesData?.templates || [];
  }, [templatesData]);

  // Filter workspaces
  const filteredWorkspaces = useMemo(() => {
    let filtered = [...workspaces];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((ws) =>
        ws.name.toLowerCase().includes(query) ||
        ws.description?.toLowerCase().includes(query)
      );
    }

    // Shared filter
    if (filterShared !== null) {
      filtered = filtered.filter((ws) => ws.isShared === filterShared);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'updated':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'activity':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [workspaces, searchQuery, filterShared, sortBy, sortOrder]);

  // Personal workspaces
  const personalWorkspaces = useMemo(() => {
    return workspaces.filter((ws) => ws.type === 'personal' || ws.isOwner);
  }, [workspaces]);

  // Shared workspaces
  const sharedWorkspaces = useMemo(() => {
    return workspaces.filter((ws) => ws.isShared && !ws.isOwner);
  }, [workspaces]);

  // ---------------------------------------------------------------------------
  // EFFECTS
  // ---------------------------------------------------------------------------

  // Auto-select first workspace if none selected
  useEffect(() => {
    if (!currentWorkspaceId && workspaces.length > 0) {
      setCurrentWorkspace(workspaces[0].id);
    }
  }, [currentWorkspaceId, workspaces, setCurrentWorkspace]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const createWorkspace = useCallback(async (data: {
    name: string;
    description?: string;
    templateId?: string;
  }) => {
    setIsCreating(true);
    try {
      const result = await createMutation.mutateAsync({
        name: data.name,
        description: data.description,
      });
      closeCreateModal();
      // Switch to new workspace
      if (result.workspace_id) {
        setCurrentWorkspace(result.workspace_id);
      }
      return result;
    } finally {
      setIsCreating(false);
    }
  }, [createMutation, setIsCreating, closeCreateModal, setCurrentWorkspace]);

  const updateWorkspace = useCallback(async (workspaceId: string, updates: {
    name?: string;
    description?: string;
  }) => {
    await updateMutation.mutateAsync({ workspaceId, updates });
    closeSettingsModal();
  }, [updateMutation, closeSettingsModal]);

  const deleteWorkspace = useCallback(async (workspaceId: string) => {
    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync(workspaceId);
      closeDeleteModal();
      
      // If we deleted the current workspace, switch to another
      if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
        const nextWorkspace = workspaces.find((ws) => ws.id !== workspaceId);
        if (nextWorkspace) {
          setCurrentWorkspace(nextWorkspace.id);
        }
      }
    } finally {
      setIsDeleting(false);
    }
  }, [deleteMutation, setIsDeleting, closeDeleteModal, currentWorkspaceId, workspaces, setCurrentWorkspace]);

  const archiveWorkspace = useCallback(async (workspaceId: string) => {
    await archiveMutation.mutateAsync(workspaceId);
    closeArchiveModal();
  }, [archiveMutation, closeArchiveModal]);

  const duplicateWorkspace = useCallback(async (workspaceId: string, name: string) => {
    const result = await duplicateMutation.mutateAsync({
      workspaceId,
      data: { name },
    });
    closeDuplicateModal();
    return result;
  }, [duplicateMutation, closeDuplicateModal]);

  const leaveWorkspace = useCallback(async (workspaceId: string) => {
    await leaveMutation.mutateAsync(workspaceId);
    closeLeaveModal();
    
    // Switch to another workspace
    if (workspaceId === currentWorkspaceId && workspaces.length > 1) {
      const nextWorkspace = workspaces.find((ws) => ws.id !== workspaceId);
      if (nextWorkspace) {
        setCurrentWorkspace(nextWorkspace.id);
      }
    }
  }, [leaveMutation, closeLeaveModal, currentWorkspaceId, workspaces, setCurrentWorkspace]);

  const inviteMembers = useCallback(async () => {
    if (!currentWorkspaceId || inviteEmails.length === 0) return;
    
    // Map 'admin' to 'owner' for API compatibility
    const apiRole = inviteRole === 'admin' ? 'owner' : inviteRole;
    
    for (const email of inviteEmails) {
      await addMemberMutation.mutateAsync({
        workspaceId: currentWorkspaceId,
        data: { email, role: apiRole as 'owner' | 'editor' | 'viewer' },
      });
    }
    
    resetInviteForm();
    closeInviteModal();
  }, [currentWorkspaceId, inviteEmails, inviteRole, addMemberMutation, resetInviteForm, closeInviteModal]);

  const removeMember = useCallback(async (memberId: string) => {
    if (!currentWorkspaceId) return;
    
    await removeMemberMutation.mutateAsync({
      workspaceId: currentWorkspaceId,
      userId: memberId,
    });
    deselectMember(memberId);
  }, [currentWorkspaceId, removeMemberMutation, deselectMember]);

  const removeSelectedMembers = useCallback(async () => {
    const memberIds = Array.from(selectedMemberIds);
    for (const memberId of memberIds) {
      await removeMember(memberId);
    }
    clearMemberSelection();
  }, [selectedMemberIds, removeMember, clearMemberSelection]);

  const refresh = useCallback(() => {
    refetchWorkspaces();
    queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
  }, [refetchWorkspaces, queryClient]);

  // ---------------------------------------------------------------------------
  // RETURN
  // ---------------------------------------------------------------------------

  return {
    // Server State
    workspaces,
    filteredWorkspaces,
    personalWorkspaces,
    sharedWorkspaces,
    currentWorkspace,
    members,
    templates,
    isLoading: isLoadingWorkspaces,
    isLoadingWorkspaces,
    isLoadingCurrentWorkspace,
    isLoadingMembers,
    isLoadingTemplates,
    error: workspacesError,

    // Client State
    currentWorkspaceId,
    activeTab,
    viewMode,
    isSidebarExpanded,
    searchQuery,
    filterShared,
    sortBy,
    sortOrder,
    showCreateModal,
    showDeleteModal,
    showInviteModal,
    showSettingsModal,
    showArchiveModal,
    showLeaveModal,
    showDuplicateModal,
    selectedWorkspaceId,
    selectedMemberIds,
    inviteEmails,
    inviteRole,
    isCreating,
    isDeleting,
    selectedTemplateId,
    showTemplates,

    // Navigation
    setCurrentWorkspace,
    switchWorkspace,
    setActiveTab,
    setViewMode,
    toggleSidebar,

    // Search & Filter
    setSearchQuery,
    setFilterShared,
    setSortBy,
    setSortOrder,

    // Modal Actions
    openCreateModal,
    closeCreateModal,
    openDeleteModal,
    closeDeleteModal,
    openInviteModal,
    closeInviteModal,
    openSettingsModal,
    closeSettingsModal,
    openArchiveModal,
    closeArchiveModal,
    openLeaveModal,
    closeLeaveModal,
    openDuplicateModal,
    closeDuplicateModal,

    // Member Actions
    selectMember,
    deselectMember,
    clearMemberSelection,
    addInviteEmail,
    removeInviteEmail,
    setInviteRole,

    // Template Actions
    selectTemplate,
    setShowTemplates,

    // CRUD Actions
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    archiveWorkspace,
    duplicateWorkspace,
    leaveWorkspace,
    inviteMembers,
    removeMember,
    removeSelectedMembers,
    refresh,

    // Mutation States
    isUpdating: updateMutation.isPending,
    isArchiving: archiveMutation.isPending,
    isDuplicating: duplicateMutation.isPending,
    isLeaving: leaveMutation.isPending,
    isInviting: addMemberMutation.isPending,
    isRemovingMember: removeMemberMutation.isPending,
  };
}
