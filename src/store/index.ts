import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIEmployee, User, Task, Conversation, UIState } from '@/types';
import { DEFAULT_AI_EMPLOYEES } from '@/utils/constants';

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      login: (user, token) => {
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },
      updateUser: (updates) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },
    }),
    {
      name: 'cyrenza-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// AI Employees Store
interface AIEmployeesState {
  employees: AIEmployee[];
  selectedEmployee: AIEmployee | null;
  loading: boolean;
  error: string | null;
  setEmployees: (employees: AIEmployee[]) => void;
  selectEmployee: (employee: AIEmployee | null) => void;
  updateEmployee: (id: string, updates: Partial<AIEmployee>) => void;
  addEmployee: (employee: AIEmployee) => void;
  removeEmployee: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAIEmployeesStore = create<AIEmployeesState>((set, get) => ({
  employees: DEFAULT_AI_EMPLOYEES,
  selectedEmployee: null,
  loading: false,
  error: null,
  setEmployees: (employees) => set({ employees }),
  selectEmployee: (employee) => set({ selectedEmployee: employee }),
  updateEmployee: (id, updates) => {
    const { employees } = get();
    const updatedEmployees = employees.map((emp) =>
      emp.id === id ? { ...emp, ...updates } : emp
    );
    set({ employees: updatedEmployees });
  },
  addEmployee: (employee) => {
    const { employees } = get();
    set({ employees: [...employees, employee] });
  },
  removeEmployee: (id) => {
    const { employees } = get();
    set({ employees: employees.filter((emp) => emp.id !== id) });
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));

// Tasks Store
interface TasksState {
  tasks: Task[];
  selectedTask: Task | null;
  loading: boolean;
  error: string | null;
  filters: {
    status?: string;
    priority?: string;
    assignee?: string;
    dateRange?: { start: Date; end: Date };
  };
  setTasks: (tasks: Task[]) => void;
  selectTask: (task: Task | null) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
  setFilters: (filters: TasksState['filters']) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getFilteredTasks: () => Task[];
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  selectedTask: null,
  loading: false,
  error: null,
  filters: {},
  setTasks: (tasks) => set({ tasks }),
  selectTask: (task) => set({ selectedTask: task }),
  addTask: (task) => {
    const { tasks } = get();
    set({ tasks: [task, ...tasks] });
  },
  updateTask: (id, updates) => {
    const { tasks } = get();
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    );
    set({ tasks: updatedTasks });
  },
  removeTask: (id) => {
    const { tasks } = get();
    set({ tasks: tasks.filter((task) => task.id !== id) });
  },
  setFilters: (filters) => set({ filters }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  getFilteredTasks: () => {
    const { tasks, filters } = get();
    let filtered = [...tasks];

    if (filters.status) {
      filtered = filtered.filter((task) => task.status === filters.status);
    }
    if (filters.priority) {
      filtered = filtered.filter((task) => task.priority === filters.priority);
    }
    if (filters.assignee) {
      filtered = filtered.filter((task) => task.assignedEmployeeId === filters.assignee);
    }
    if (filters.dateRange) {
      filtered = filtered.filter((task) => {
        const taskDate = new Date(task.createdAt);
        return taskDate >= filters.dateRange!.start && taskDate <= filters.dateRange!.end;
      });
    }

    return filtered;
  },
}));

// Conversations Store
interface ConversationsState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  loading: boolean;
  error: string | null;
  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (conversation: Conversation | null) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  removeConversation: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useConversationsStore = create<ConversationsState>((set, get) => ({
  conversations: [],
  activeConversation: null,
  loading: false,
  error: null,
  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (conversation) => set({ activeConversation: conversation }),
  addConversation: (conversation) => {
    const { conversations } = get();
    set({ conversations: [conversation, ...conversations] });
  },
  updateConversation: (id, updates) => {
    const { conversations } = get();
    const updatedConversations = conversations.map((conv) =>
      conv.id === id ? { ...conv, ...updates } : conv
    );
    set({ conversations: updatedConversations });
  },
  removeConversation: (id) => {
    const { conversations } = get();
    set({ conversations: conversations.filter((conv) => conv.id !== id) });
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));

// UI Store
interface UIStore extends UIState {
  toggleSidebar: () => void;
  setActiveConversation: (id?: string) => void;
  setSelectedAIEmployee: (id?: string) => void;
  setCurrentPage: (page: string) => void;
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
  setLoading: (key: string, loading: boolean) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      activeConversation: undefined,
      selectedAIEmployee: undefined,
      currentPage: 'dashboard',
      modals: {},
      loading: {},
      toggleSidebar: () => {
        const { sidebarCollapsed } = get();
        set({ sidebarCollapsed: !sidebarCollapsed });
      },
      setActiveConversation: (id) => set({ activeConversation: id }),
      setSelectedAIEmployee: (id) => set({ selectedAIEmployee: id }),
      setCurrentPage: (page) => set({ currentPage: page }),
      openModal: (modalId) => {
        const { modals } = get();
        set({ modals: { ...modals, [modalId]: true } });
      },
      closeModal: (modalId) => {
        const { modals } = get();
        set({ modals: { ...modals, [modalId]: false } });
      },
      setLoading: (key, loading) => {
        const { loading: currentLoading } = get();
        set({ loading: { ...currentLoading, [key]: loading } });
      },
    }),
    {
      name: 'cyrenza-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        currentPage: state.currentPage,
      }),
    }
  )
);

// Theme Store
interface ThemeState {
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'cyrenza-theme',
    }
  )
);
