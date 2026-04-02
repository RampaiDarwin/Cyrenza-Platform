/**
 * Cyrenza UI Store Types
 */

// =============================================================================
// NAVIGATION STATE
// =============================================================================

export interface NavigationState {
  currentRoute: string;
  currentPage: string | null;
  breadcrumbTrail: { label: string; route?: string; onClick?: () => void }[];
  breadcrumbResetTrigger: number;
}

// =============================================================================
// SELECTED PANEL CONTENT
// =============================================================================

export interface SelectedCitation {
  text: string;
  source_id: string;
  source_title: string;
  page?: number;
}

export interface SelectedDocument {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
  /** When set to 'vault', DocPanel renders in read-only preview mode */
  source?: 'artifact' | 'vault';
  /** Vault file ID — used to fetch content via download API */
  fileId?: string;
  /** MIME type — used to choose the right preview renderer */
  mimeType?: string;
  /** Text to highlight in the document viewer (from citation source_text) */
  highlightText?: string;
  /** Paragraph number to scroll to (from citation ¶N) */
  scrollToParagraph?: number;
}

// =============================================================================
// WORKSPACE UI STATE
// =============================================================================

export interface WorkspaceUIState {
  // Current selections
  currentAIEmployee: string | null;
  currentProject: string | null;
  currentWorkspace: string | null;
  
  // Canvas state
  canvasTitle: string;
  currentCanvasType: string | null;
  currentWorkflowName: string;
  
  // Task state
  showTaskView: boolean;
  showQuickTask: boolean;
  activeTask: unknown | null;
  isTaskRunning: boolean;
  
  // Doc panel
  showDocPanel: boolean;
  docPanelContent: string;
  docPanelWidth: number;
  docPanelDragging: boolean;
  showCitationPanel: boolean;
  showSidebarWithPanels: boolean;
  
  // Selected content for panels
  selectedCitation: SelectedCitation | null;
  selectedDocument: SelectedDocument | null;
  
  // Modals
  showImportModal: boolean;
  showBillingModal: boolean;
  
  // Sidebar
  sidebarHidden: boolean;
  
  // View mode
  workspaceViewMode: 'all' | 'my-work';
}

// =============================================================================
// MODALS
// =============================================================================

export type ModalType =
  | 'create_conversation'
  | 'create_folder'
  | 'create_source'
  | 'create_workflow'
  | 'create_article'
  | 'connection_setup'
  | 'agent_selector'
  | 'model_selector'
  | 'file_upload'
  | 'export'
  | 'share'
  | 'delete_confirm'
  | 'settings'
  | 'keyboard_shortcuts';

export interface ModalState {
  type: ModalType;
  isOpen: boolean;
  props?: Record<string, unknown>;
}

// =============================================================================
// PANELS
// =============================================================================

export type PanelPosition = 'left' | 'right' | 'bottom';

export interface PanelState {
  id: string;
  position: PanelPosition;
  isOpen: boolean;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
}

// =============================================================================
// SIDEBAR
// =============================================================================

export interface SidebarState {
  isCollapsed: boolean;
  width: number;
  activeSection: string | null;
}

// =============================================================================
// COMMAND PALETTE
// =============================================================================

export interface CommandPaletteState {
  isOpen: boolean;
  query: string;
  context?: string;
}

// =============================================================================
// NOTIFICATIONS
// =============================================================================

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// =============================================================================
// TOAST
// =============================================================================

export interface Toast {
  id: string;
  message: string;
  type: NotificationType;
  duration: number;
}

// =============================================================================
// THEME
// =============================================================================

export type Theme = 'light' | 'dark' | 'system';

// =============================================================================
// UI STORE
// =============================================================================

export interface UIState {
  // Theme
  theme: Theme;
  resolvedTheme: 'light' | 'dark';

  // Sidebar
  sidebar: SidebarState;

  // Panels
  panels: Map<string, PanelState>;

  // Modals
  modals: Map<ModalType, ModalState>;

  // Command palette
  commandPalette: CommandPaletteState;

  // Notifications
  notifications: Notification[];
  toasts: Toast[];

  // Global loading
  isGlobalLoading: boolean;
  globalLoadingMessage?: string;

  // Focus
  focusedElementId: string | null;
  
  // Navigation state
  navigation: NavigationState;
  
  // Workspace UI state
  workspaceUI: WorkspaceUIState;
}

export interface UIActions {
  // Theme actions
  setTheme: (theme: Theme) => void;

  // Sidebar actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarWidth: (width: number) => void;
  setSidebarSection: (section: string | null) => void;
  toggleSidebarHidden: () => void;
  setSidebarHidden: (hidden: boolean) => void;

  // Panel actions
  openPanel: (id: string, position?: PanelPosition) => void;
  closePanel: (id: string) => void;
  togglePanel: (id: string) => void;
  resizePanel: (id: string, dimension: { width?: number; height?: number }) => void;

  // Modal actions
  openModal: (type: ModalType, props?: Record<string, unknown>) => void;
  closeModal: (type: ModalType) => void;
  closeAllModals: () => void;

  // Command palette actions
  openCommandPalette: (context?: string) => void;
  closeCommandPalette: () => void;
  setCommandPaletteQuery: (query: string) => void;

  // Notification actions
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Toast actions
  showToast: (message: string, type?: NotificationType, duration?: number) => string;
  hideToast: (id: string) => void;

  // Global loading
  setGlobalLoading: (loading: boolean, message?: string) => void;

  // Focus
  setFocusedElement: (id: string | null) => void;
  
  // Navigation actions
  setCurrentRoute: (route: string) => void;
  setCurrentPage: (page: string | null) => void;
  setBreadcrumbTrail: (trail: { label: string; route?: string; onClick?: () => void }[]) => void;
  triggerBreadcrumbReset: () => void;
  
  // Workspace UI actions
  setCurrentAIEmployee: (id: string | null) => void;
  setCurrentProject: (id: string | null) => void;
  setCurrentWorkspace: (id: string | null) => void;
  setCanvasTitle: (title: string) => void;
  setCurrentCanvasType: (type: string | null) => void;
  setWorkflowName: (name: string) => void;
  setShowTaskView: (show: boolean) => void;
  setShowQuickTask: (show: boolean) => void;
  setActiveTask: (task: unknown | null) => void;
  setIsTaskRunning: (running: boolean) => void;
  createTaskFromChat: (data: unknown) => void;
  setShowDocPanel: (show: boolean) => void;
  setDocPanelContent: (content: string) => void;
  updateDocPanelContent: (content: string) => void;
  setDocPanelWidth: (width: number) => void;
  setDocPanelDragging: (dragging: boolean) => void;
  setShowCitationPanel: (show: boolean) => void;
  setSelectedCitation: (citation: SelectedCitation | null) => void;
  setSelectedDocument: (document: SelectedDocument | null) => void;
  openCitationPanel: (citation: SelectedCitation) => void;
  openDocPanel: (document: SelectedDocument) => void;
  setShowSidebarWithPanels: (show: boolean) => void;
  setShowImportModal: (show: boolean) => void;
  closeImportModal: () => void;
  setShowBillingModal: (show: boolean) => void;
  closeBillingModal: () => void;
  setWorkspaceViewMode: (mode: 'all' | 'my-work') => void;

  // Reset
  reset: () => void;
}

export type UIStore = UIState & UIActions;
