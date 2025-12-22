/**
 * UI Store
 * 
 * Purpose: Purely visual + transient state
 * Includes: Theme, modals, toasts, AI employee selection
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIEmployee } from '@/types';

// ============================================================================
// Types
// ============================================================================

type Theme = 'light' | 'dark' | 'system';

type ModalType = 
  | 'settings' 
  | 'import' 
  | 'billing' 
  | 'connections' 
  | 'confirm-delete'
  | 'create-folder'
  | 'create-article'
  | null;

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

// Default AI Employees (Pilots)
const defaultAIEmployees: AIEmployee[] = [
  {
    id: 'cy-campaign-ops-pilot',
    name: 'Cy Marketing Pilot',
    role: 'Marketing Campaign Workflow Coordinator',
    department: 'Marketing',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Campaign Operations', 'Marketing Workflows', 'Creative Coordination'],
    description: 'Marketing campaign workflow coordination and creative asset management',
    personality: 'Organized and creative',
    capabilities: ['Campaign Operations', 'Marketing Workflows', 'Creative Coordination'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 89, avgResponseTime: 1.8, successRate: 97, lastActive: new Date() }
  },
  {
    id: 'cy-financial-pilot',
    name: 'Cy Financial Pilot',
    role: 'Financial Process Orchestrator',
    department: 'Finance',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Financial Workflows', 'Process Optimization', 'Task Management'],
    description: 'Financial process orchestration and workflow management',
    personality: 'Systematic and detail-oriented',
    capabilities: ['Financial Workflows', 'Process Optimization', 'Task Management'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 76, avgResponseTime: 2.1, successRate: 95, lastActive: new Date() }
  },
  {
    id: 'cy-property-ops-pilot',
    name: 'Cy CRE/RE Pilot',
    role: 'Real Estate Operations Coordinator',
    department: 'Real Estate',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Property Operations', 'Workflow Management', 'Task Coordination'],
    description: 'Real estate operations workflow coordination',
    personality: 'Efficient and reliable',
    capabilities: ['Property Operations', 'Workflow Management', 'Task Coordination'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 94, avgResponseTime: 1.5, successRate: 98, lastActive: new Date() }
  },
  {
    id: 'cy-consulting-project-pilot',
    name: 'Cy Consulting Pilot',
    role: 'Consulting Project Coordinator',
    department: 'Consulting',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Project Management', 'Consulting Workflows', 'Team Coordination'],
    description: 'Consulting project management and client deliverable coordination',
    personality: 'Strategic and collaborative',
    capabilities: ['Project Management', 'Consulting Workflows', 'Team Coordination'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 112, avgResponseTime: 1.9, successRate: 96, lastActive: new Date() }
  },
  {
    id: 'cy-task-management-pilot',
    name: 'Cy Business Pilot',
    role: 'Cross-Functional Task Orchestrator',
    department: 'Business Operations',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Task Management', 'Workflow Optimization', 'Team Coordination'],
    description: 'Cross-functional task orchestration and workflow optimization',
    personality: 'Organized and efficiency-focused',
    capabilities: ['Task Management', 'Workflow Optimization', 'Team Coordination'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 63, avgResponseTime: 2.8, successRate: 93, lastActive: new Date() }
  },
  {
    id: 'cy-claims-coordinator',
    name: 'Cy Insurance Pilot',
    role: 'Insurance Claims Workflow Manager',
    department: 'Insurance',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Claims Coordination', 'Workflow Management', 'Process Optimization'],
    description: 'Insurance claims workflow management and stakeholder coordination',
    personality: 'Detail-oriented and systematic',
    capabilities: ['Claims Coordination', 'Workflow Management', 'Process Optimization'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 87, avgResponseTime: 1.6, successRate: 96, lastActive: new Date() }
  },
  {
    id: 'cy-case-manager-pilot',
    name: 'Cy Legal Pilot',
    role: 'Legal Case Workflow Orchestrator',
    department: 'Legal',
    avatar: '/api/placeholder/32/32',
    status: 'available',
    expertise: ['Case Management', 'Legal Workflows', 'Document Coordination'],
    description: 'Legal case workflow orchestration and document coordination',
    personality: 'Methodical and thorough',
    capabilities: ['Case Management', 'Legal Workflows', 'Document Coordination'],
    workingHours: { timezone: 'UTC-8', schedule: '24/7 Available' },
    metrics: { tasksCompleted: 78, avgResponseTime: 2.0, successRate: 94, lastActive: new Date() }
  }
];

// ============================================================================
// Theme Helpers
// ============================================================================

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

const resolveTheme = (theme: Theme): 'light' | 'dark' => {
  if (theme === 'system') return getSystemTheme();
  return theme;
};

const applyTheme = (resolvedTheme: 'light' | 'dark') => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }
};

// ============================================================================
// Store Interface
// ============================================================================

interface UIState {
  // Theme
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  
  // AI Employees
  employees: AIEmployee[];
  selectedEmployee: AIEmployee | null;
  
  // Modals
  activeModal: ModalType;
  modalData: Record<string, unknown> | null;
  
  // Toasts
  toasts: Toast[];
  
  // UI State
  commandPaletteOpen: boolean;
  sidePeekOpen: boolean;
  sidePeekContent: 'chat' | 'insights' | 'details' | null;
  
  // Theme Actions
  setTheme: (theme: Theme) => void;
  
  // AI Employee Actions
  selectEmployee: (employee: AIEmployee | null) => void;
  setSelectedEmployee: (employee: AIEmployee | null) => void;
  
  // Modal Actions
  openModal: (modal: ModalType, data?: Record<string, unknown>) => void;
  closeModal: () => void;
  
  // Toast Actions
  notify: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
  
  // UI Actions
  toggleCommandPalette: () => void;
  openSidePeek: (content: 'chat' | 'insights' | 'details') => void;
  closeSidePeek: () => void;
}

// ============================================================================
// Store
// ============================================================================

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // Initial Theme State
      theme: 'light',
      resolvedTheme: 'light',
      
      // Initial AI Employees State
      employees: defaultAIEmployees,
      selectedEmployee: null,
      
      // Initial Modal State
      activeModal: null,
      modalData: null,
      
      // Initial Toast State
      toasts: [],
      
      // Initial UI State
      commandPaletteOpen: false,
      sidePeekOpen: false,
      sidePeekContent: null,

      // Theme Actions
      setTheme: (theme) => {
        const resolvedTheme = resolveTheme(theme);
        applyTheme(resolvedTheme);
        set({ theme, resolvedTheme });
      },

      // AI Employee Actions
      selectEmployee: (employee) => set({ selectedEmployee: employee }),
      setSelectedEmployee: (employee) => set({ selectedEmployee: employee }),

      // Modal Actions
      openModal: (modal, data) => set({ 
        activeModal: modal, 
        modalData: data || null 
      }),
      
      closeModal: () => set({ 
        activeModal: null, 
        modalData: null 
      }),
      
      // Toast Actions
      notify: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newToast = { ...toast, id };
        
        set((state) => ({ toasts: [...state.toasts, newToast] }));
        
        const duration = toast.duration ?? 5000;
        if (duration > 0) {
          setTimeout(() => {
            set((state) => ({ 
              toasts: state.toasts.filter(t => t.id !== id) 
            }));
          }, duration);
        }
      },
      
      dismissToast: (id) => set((state) => ({
        toasts: state.toasts.filter(t => t.id !== id)
      })),
      
      // UI Actions
      toggleCommandPalette: () => set((state) => ({ 
        commandPaletteOpen: !state.commandPaletteOpen 
      })),
      
      openSidePeek: (content) => set({ 
        sidePeekOpen: true, 
        sidePeekContent: content 
      }),
      
      closeSidePeek: () => set({ 
        sidePeekOpen: false, 
        sidePeekContent: null 
      })
    }),
    {
      name: 'cyrenza-ui',
      partialize: (state) => ({
        theme: state.theme,
        resolvedTheme: state.resolvedTheme
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolvedTheme = resolveTheme(state.theme);
          applyTheme(resolvedTheme);
        }
      }
    }
  )
);

// Legacy aliases for backwards compatibility during migration
export const useThemeStore = useUIStore;
export const useAIEmployeesStore = useUIStore;
