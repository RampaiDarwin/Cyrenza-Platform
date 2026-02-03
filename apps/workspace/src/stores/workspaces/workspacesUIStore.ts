/**
 * Cyrenza Workspaces UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the workspaces UI
 * Server state (workspaces list, members) is managed by React Query hooks
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// =============================================================================
// TYPES
// =============================================================================

export type WorkspaceTab = 'overview' | 'members' | 'settings' | 'activity';
export type WorkspaceView = 'grid' | 'list';

export interface WorkspacesUIState {
  // Current workspace (persisted)
  currentWorkspaceId: string | null;

  // Navigation
  activeTab: WorkspaceTab;
  viewMode: WorkspaceView;

  // Sidebar
  isSidebarExpanded: boolean;
  expandedSections: Set<string>;

  // Search & Filter
  searchQuery: string;
  filterShared: boolean | null; // null = all, true = shared, false = personal
  sortBy: 'name' | 'created' | 'updated' | 'activity';
  sortOrder: 'asc' | 'desc';

  // Modals
  showCreateModal: boolean;
  showDeleteModal: boolean;
  showInviteModal: boolean;
  showSettingsModal: boolean;
  showTransferModal: boolean;
  showArchiveModal: boolean;
  showLeaveModal: boolean;
  showDuplicateModal: boolean;

  // Selected items
  selectedWorkspaceId: string | null; // for actions
  selectedMemberIds: Set<string>;

  // Member invite form
  inviteEmails: string[];
  inviteRole: 'admin' | 'editor' | 'viewer';

  // Processing states
  isCreating: boolean;
  isDeleting: boolean;
  isArchiving: boolean;
  isTransferring: boolean;
  isInviting: boolean;

  // Template selection
  selectedTemplateId: string | null;
  showTemplates: boolean;
}

export interface WorkspacesUIActions {
  // Current workspace
  setCurrentWorkspace: (workspaceId: string | null) => void;
  switchWorkspace: (workspaceId: string) => void;

  // Navigation
  setActiveTab: (tab: WorkspaceTab) => void;
  setViewMode: (mode: WorkspaceView) => void;

  // Sidebar
  toggleSidebar: () => void;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSection: (section: string) => void;

  // Search & Filter
  setSearchQuery: (query: string) => void;
  setFilterShared: (filter: boolean | null) => void;
  setSortBy: (sortBy: 'name' | 'created' | 'updated' | 'activity') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;

  // Modals
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openDeleteModal: (workspaceId: string) => void;
  closeDeleteModal: () => void;
  openInviteModal: () => void;
  closeInviteModal: () => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  openTransferModal: (workspaceId: string) => void;
  closeTransferModal: () => void;
  openArchiveModal: (workspaceId: string) => void;
  closeArchiveModal: () => void;
  openLeaveModal: (workspaceId: string) => void;
  closeLeaveModal: () => void;
  openDuplicateModal: (workspaceId: string) => void;
  closeDuplicateModal: () => void;

  // Member selection
  selectMember: (memberId: string) => void;
  deselectMember: (memberId: string) => void;
  toggleMemberSelection: (memberId: string) => void;
  clearMemberSelection: () => void;

  // Invite form
  setInviteEmails: (emails: string[]) => void;
  addInviteEmail: (email: string) => void;
  removeInviteEmail: (email: string) => void;
  setInviteRole: (role: 'admin' | 'editor' | 'viewer') => void;
  resetInviteForm: () => void;

  // Processing states
  setIsCreating: (isCreating: boolean) => void;
  setIsDeleting: (isDeleting: boolean) => void;
  setIsArchiving: (isArchiving: boolean) => void;
  setIsTransferring: (isTransferring: boolean) => void;
  setIsInviting: (isInviting: boolean) => void;

  // Templates
  selectTemplate: (templateId: string | null) => void;
  setShowTemplates: (show: boolean) => void;

  // Reset
  reset: () => void;
}

export type WorkspacesUIStore = WorkspacesUIState & WorkspacesUIActions;

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: WorkspacesUIState = {
  // Current workspace
  currentWorkspaceId: null,

  // Navigation
  activeTab: 'overview',
  viewMode: 'grid',

  // Sidebar
  isSidebarExpanded: true,
  expandedSections: new Set(['workspaces', 'recent']),

  // Search & Filter
  searchQuery: '',
  filterShared: null,
  sortBy: 'updated',
  sortOrder: 'desc',

  // Modals
  showCreateModal: false,
  showDeleteModal: false,
  showInviteModal: false,
  showSettingsModal: false,
  showTransferModal: false,
  showArchiveModal: false,
  showLeaveModal: false,
  showDuplicateModal: false,

  // Selected items
  selectedWorkspaceId: null,
  selectedMemberIds: new Set(),

  // Member invite form
  inviteEmails: [],
  inviteRole: 'viewer',

  // Processing states
  isCreating: false,
  isDeleting: false,
  isArchiving: false,
  isTransferring: false,
  isInviting: false,

  // Templates
  selectedTemplateId: null,
  showTemplates: false,
};

// =============================================================================
// STORE
// =============================================================================

export const useWorkspacesUIStore = create<WorkspacesUIStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // CURRENT WORKSPACE
        // =====================================================================

        setCurrentWorkspace: (workspaceId) => {
          set({ currentWorkspaceId: workspaceId });
        },

        switchWorkspace: (workspaceId) => {
          set({
            currentWorkspaceId: workspaceId,
            activeTab: 'overview',
            selectedMemberIds: new Set(),
          });
        },

        // =====================================================================
        // NAVIGATION
        // =====================================================================

        setActiveTab: (tab) => {
          set({ activeTab: tab });
        },

        setViewMode: (mode) => {
          set({ viewMode: mode });
        },

        // =====================================================================
        // SIDEBAR
        // =====================================================================

        toggleSidebar: () => {
          set((state) => ({ isSidebarExpanded: !state.isSidebarExpanded }));
        },

        setSidebarExpanded: (expanded) => {
          set({ isSidebarExpanded: expanded });
        },

        toggleSection: (section) => {
          const { expandedSections } = get();
          const newSections = new Set(expandedSections);
          if (newSections.has(section)) {
            newSections.delete(section);
          } else {
            newSections.add(section);
          }
          set({ expandedSections: newSections });
        },

        // =====================================================================
        // SEARCH & FILTER
        // =====================================================================

        setSearchQuery: (query) => {
          set({ searchQuery: query });
        },

        setFilterShared: (filter) => {
          set({ filterShared: filter });
        },

        setSortBy: (sortBy) => {
          set({ sortBy });
        },

        setSortOrder: (order) => {
          set({ sortOrder: order });
        },

        // =====================================================================
        // MODALS
        // =====================================================================

        openCreateModal: () => {
          set({ showCreateModal: true });
        },

        closeCreateModal: () => {
          set({ showCreateModal: false, selectedTemplateId: null, showTemplates: false });
        },

        openDeleteModal: (workspaceId) => {
          set({ showDeleteModal: true, selectedWorkspaceId: workspaceId });
        },

        closeDeleteModal: () => {
          set({ showDeleteModal: false, selectedWorkspaceId: null });
        },

        openInviteModal: () => {
          set({ showInviteModal: true });
        },

        closeInviteModal: () => {
          const { resetInviteForm } = get();
          resetInviteForm();
          set({ showInviteModal: false });
        },

        openSettingsModal: () => {
          set({ showSettingsModal: true });
        },

        closeSettingsModal: () => {
          set({ showSettingsModal: false });
        },

        openTransferModal: (workspaceId) => {
          set({ showTransferModal: true, selectedWorkspaceId: workspaceId });
        },

        closeTransferModal: () => {
          set({ showTransferModal: false, selectedWorkspaceId: null });
        },

        openArchiveModal: (workspaceId) => {
          set({ showArchiveModal: true, selectedWorkspaceId: workspaceId });
        },

        closeArchiveModal: () => {
          set({ showArchiveModal: false, selectedWorkspaceId: null });
        },

        openLeaveModal: (workspaceId) => {
          set({ showLeaveModal: true, selectedWorkspaceId: workspaceId });
        },

        closeLeaveModal: () => {
          set({ showLeaveModal: false, selectedWorkspaceId: null });
        },

        openDuplicateModal: (workspaceId) => {
          set({ showDuplicateModal: true, selectedWorkspaceId: workspaceId });
        },

        closeDuplicateModal: () => {
          set({ showDuplicateModal: false, selectedWorkspaceId: null });
        },

        // =====================================================================
        // MEMBER SELECTION
        // =====================================================================

        selectMember: (memberId) => {
          const { selectedMemberIds } = get();
          const newSelected = new Set(selectedMemberIds);
          newSelected.add(memberId);
          set({ selectedMemberIds: newSelected });
        },

        deselectMember: (memberId) => {
          const { selectedMemberIds } = get();
          const newSelected = new Set(selectedMemberIds);
          newSelected.delete(memberId);
          set({ selectedMemberIds: newSelected });
        },

        toggleMemberSelection: (memberId) => {
          const { selectedMemberIds } = get();
          const newSelected = new Set(selectedMemberIds);
          if (newSelected.has(memberId)) {
            newSelected.delete(memberId);
          } else {
            newSelected.add(memberId);
          }
          set({ selectedMemberIds: newSelected });
        },

        clearMemberSelection: () => {
          set({ selectedMemberIds: new Set() });
        },

        // =====================================================================
        // INVITE FORM
        // =====================================================================

        setInviteEmails: (emails) => {
          set({ inviteEmails: emails });
        },

        addInviteEmail: (email) => {
          const { inviteEmails } = get();
          if (!inviteEmails.includes(email)) {
            set({ inviteEmails: [...inviteEmails, email] });
          }
        },

        removeInviteEmail: (email) => {
          const { inviteEmails } = get();
          set({ inviteEmails: inviteEmails.filter((e) => e !== email) });
        },

        setInviteRole: (role) => {
          set({ inviteRole: role });
        },

        resetInviteForm: () => {
          set({ inviteEmails: [], inviteRole: 'viewer' });
        },

        // =====================================================================
        // PROCESSING STATES
        // =====================================================================

        setIsCreating: (isCreating) => {
          set({ isCreating });
        },

        setIsDeleting: (isDeleting) => {
          set({ isDeleting });
        },

        setIsArchiving: (isArchiving) => {
          set({ isArchiving });
        },

        setIsTransferring: (isTransferring) => {
          set({ isTransferring });
        },

        setIsInviting: (isInviting) => {
          set({ isInviting });
        },

        // =====================================================================
        // TEMPLATES
        // =====================================================================

        selectTemplate: (templateId) => {
          set({ selectedTemplateId: templateId });
        },

        setShowTemplates: (show) => {
          set({ showTemplates: show });
        },

        // =====================================================================
        // RESET
        // =====================================================================

        reset: () => {
          const { currentWorkspaceId } = get();
          set({ ...initialState, currentWorkspaceId }); // Preserve current workspace
        },
      }),
      {
        name: 'workspaces-ui-storage',
        partialize: (state) => ({
          currentWorkspaceId: state.currentWorkspaceId,
          viewMode: state.viewMode,
          isSidebarExpanded: state.isSidebarExpanded,
        }),
      }
    ),
    { name: 'workspaces-ui-store' }
  )
);
