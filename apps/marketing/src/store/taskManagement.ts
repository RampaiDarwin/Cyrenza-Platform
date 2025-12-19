import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// Import output management for task completion integration
import { generateOutputFromTask } from './outputManagement';

// Enhanced type definitions
export interface Subtask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'need-help' | 'failed';
  priority: 'low' | 'medium' | 'high';
  tools?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'need-help' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  level: number;
  dependencies: string[];
  subtasks: Subtask[];
  createdAt: Date;
  updatedAt: Date;
  createdFromMessage?: string; // Track if task was created from chat
  assignedEmployeeId?: string; // AI Employee assigned to this task
  outputFormat?: 'text' | 'pdf' | 'slides' | 'spreadsheet' | 'code' | 'image' | 'report';
  userNotes?: string; // Optional user notes
  dueDate?: Date;
  source?: 'chat' | 'api' | 'demo' | 'manual'; // Source of task creation
  createdFromChat?: boolean; // Flag for real chat-created tasks
}

export interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'ai' | 'system';
  timestamp: Date;
  relatedTaskId?: string; // Link messages to tasks
}

interface TaskManagementState {
  // Task state
  tasks: Task[];
  expandedTasks: string[];
  expandedSubtasks: { [key: string]: boolean };
  
  // Chat state
  messages: ChatMessage[];
  isProcessing: boolean;
  demoTypingMessage?: string; // For demo typing animation in chat
  
  // Actions for tasks
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Subtask>) => void;
  toggleTaskExpansion: (taskId: string) => void;
  toggleSubtaskExpansion: (taskId: string, subtaskId: string) => void;
  deleteTask: (taskId: string) => void;
  
  // Actions for chat
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => string;
  processUserMessage: (content: string) => Promise<void>;
  
  // Actions for integration
  createTaskFromMessage: (message: string) => Promise<string>;
  simulateTaskProgress: (taskId: string) => Promise<void>;
  simulateDemoTaskExecution: (taskDescription: string, taskId?: string) => Promise<string>;
  
  // Getter functions
  getTasks: () => Task[];
  getTaskMetrics: () => {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    pendingTasks: number;
    failedTasks: number;
    efficiency: number;
  };
  
  // Utility actions
  clearAllTasks: () => void;
  clearAllMessages: () => void;
  initializeDemoTasks: () => void;
}

// Helper function to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Helper function to parse message into task
const parseMessageToTask = (message: string): Omit<Task, 'id' | 'createdAt' | 'updatedAt'> => {
  const lowerMessage = message.toLowerCase();
  
  let priority: 'low' | 'medium' | 'high' = 'medium';
  if (lowerMessage.includes('urgent') || lowerMessage.includes('asap') || lowerMessage.includes('critical')) {
    priority = 'high';
  } else if (lowerMessage.includes('when you can') || lowerMessage.includes('low priority')) {
    priority = 'low';
  }
  
  // Generate title from message
  let title = message;
  if (message.length > 50) {
    title = message.substring(0, 47) + '...';
  }
  
  // Generate basic subtasks
  const subtasks: Omit<Subtask, 'createdAt' | 'updatedAt'>[] = [
    {
      id: generateId(),
      title: 'Initialize task execution',
      description: 'Analyze requirements and prepare execution environment',
      status: 'pending',
      priority,
      tools: ['task-analyzer']
    },
    {
      id: generateId(),
      title: 'Execute main task objectives',
      description: message,
      status: 'pending',
      priority,
      tools: ['general-processor']
    },
    {
      id: generateId(),
      title: 'Validate and finalize results',
      description: 'Review completed work and prepare deliverables',
      status: 'pending',
      priority,
      tools: ['quality-validator']
    }
  ];
  
  return {
    title,
    description: message,
    status: 'pending',
    priority,
    level: 0,
    dependencies: [],
    subtasks: subtasks.map(st => ({
      ...st,
      createdAt: new Date(),
      updatedAt: new Date()
    })),
    source: 'chat',
    createdFromChat: true
  };
};

export const useTaskManagement = create<TaskManagementState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    tasks: [],
    expandedTasks: [],
    expandedSubtasks: {},
    messages: [{
      id: generateId(),
      content: 'Ready to assist. You can assign tasks and I\'ll begin processing them immediately.',
      type: 'ai',
      timestamp: new Date()
    }],
    isProcessing: false,
    demoTypingMessage: undefined,
    
    // Task actions
    addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
      const id = generateId();
      const task: Task = {
        ...taskData,
        id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      set(state => ({
        tasks: [...state.tasks, task],
        expandedTasks: [...state.expandedTasks, id]
      }));
      
      return id;
    },
    
    updateTask: (taskId: string, updates: Partial<Task>) => {
      set(state => ({
        tasks: state.tasks.map(task =>
          task.id === taskId
            ? { ...task, ...updates, updatedAt: new Date() }
            : task
        )
      }));
    },
    
    updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Subtask>) => {
      set(state => ({
        tasks: state.tasks.map(task =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map(subtask =>
                  subtask.id === subtaskId
                    ? { ...subtask, ...updates, updatedAt: new Date() }
                    : subtask
                ),
                updatedAt: new Date()
              }
            : task
        )
      }));
    },
    
    toggleTaskExpansion: (taskId: string) => {
      set(state => ({
        expandedTasks: state.expandedTasks.includes(taskId)
          ? state.expandedTasks.filter(id => id !== taskId)
          : [...state.expandedTasks, taskId]
      }));
    },
    
    toggleSubtaskExpansion: (taskId: string, subtaskId: string) => {
      const key = `${taskId}-${subtaskId}`;
      set(state => ({
        expandedSubtasks: {
          ...state.expandedSubtasks,
          [key]: !state.expandedSubtasks[key]
        }
      }));
    },
    
    deleteTask: (taskId: string) => {
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== taskId),
        expandedTasks: state.expandedTasks.filter(id => id !== taskId)
      }));
    },
    
    // Chat actions
    addMessage: (messageData: Omit<ChatMessage, 'id' | 'timestamp'>) => {
      const id = generateId();
      const message: ChatMessage = {
        ...messageData,
        id,
        timestamp: new Date()
      };
      
      set(state => ({
        messages: [...state.messages, message]
      }));
      
      return id;
    },
    
    processUserMessage: async (content: string) => {
      const { addMessage, createTaskFromMessage } = get();
      
      addMessage({
        type: 'user',
        content
      });
      
      set({ isProcessing: true });
      
      try {
        const taskId = await createTaskFromMessage(content);
        setTimeout(() => {
          get().simulateTaskProgress(taskId);
        }, 1000);
      } catch (error) {
        addMessage({
          type: 'ai',
          content: 'I encountered an error processing your request. Please try again.'
        });
      } finally {
        set({ isProcessing: false });
      }
    },
    
    createTaskFromMessage: async (message: string) => {
      const { addTask, addMessage } = get();
      
      const taskData = parseMessageToTask(message);
      const taskId = addTask(taskData);
      
      addMessage({
        type: 'ai',
        content: `I've created a new task: "${taskData.title}". I'll start working on it now.`,
        relatedTaskId: taskId
      });
      
      return taskId;
    },
    
    simulateTaskProgress: async (taskId: string) => {
      const { updateTask, updateSubtask, addMessage, tasks } = get();
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;
      
      updateTask(taskId, { status: 'in-progress', updatedAt: new Date() });
      addMessage({
        type: 'ai',
        content: ` **Task Initiated**: ${task.title}`,
        relatedTaskId: taskId
      });
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      for (let i = 0; i < task.subtasks.length; i++) {
        const subtask = task.subtasks[i];
        
        updateSubtask(taskId, subtask.id, { 
          status: 'in-progress', 
          updatedAt: new Date() 
        });
        
        addMessage({
          type: 'ai',
          content: ` **Starting Subtask ${i + 1}/${task.subtasks.length}**: ${subtask.title}`,
          relatedTaskId: taskId
        });
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        updateSubtask(taskId, subtask.id, { 
          status: 'completed', 
          updatedAt: new Date() 
        });
        
        addMessage({
          type: 'ai',
          content: ` **Subtask Completed**: ${subtask.title}`,
          relatedTaskId: taskId
        });
        
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      updateTask(taskId, { status: 'completed', updatedAt: new Date() });
      generateOutputFromTask(task);
      
      addMessage({
        type: 'ai',
        content: `🎉 **TASK COMPLETED**: ${task.title}`,
        relatedTaskId: taskId
      });
    },

    simulateDemoTaskExecution: async (taskDescription: string) => {
      const { addTask, addMessage } = get();
      
      // Production mode - no demo typing animations
      set({ isProcessing: true });
      
      try {
        // Create task with user's actual description - no demo data
        const title = taskDescription.length > 50 
          ? taskDescription.substring(0, 47) + '...' 
          : taskDescription;
        
        const taskData = {
          title,
          description: taskDescription,
          status: 'pending' as const,
          priority: 'medium' as const,
          level: 0,
          dependencies: [],
          subtasks: [],
          source: 'chat' as const,
          createdFromChat: true
        };
        
        const createdTaskId = addTask(taskData);
        
        addMessage({
          type: 'ai',
          content: `I've created your task: "${title}". I'll start working on it now.`,
          relatedTaskId: createdTaskId
        });
        
        // Start simulating progress after a short delay
        setTimeout(() => {
          get().simulateTaskProgress(createdTaskId);
        }, 1000);
        
        return createdTaskId;
      } catch (error) {
        addMessage({
          type: 'ai',
          content: 'I encountered an error processing your request. Please try again.'
        });
        throw error;
      } finally {
        set({ isProcessing: false });
      }
    },
    
    // Getter functions
    getTasks: () => get().tasks,
    
    getTaskMetrics: () => {
      const tasks = get().tasks;
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
      const pendingTasks = tasks.filter(t => t.status === 'pending').length;
      const failedTasks = tasks.filter(t => t.status === 'failed').length;
      const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      
      return {
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        failedTasks,
        efficiency
      };
    },
    
    // Utility actions
    clearAllTasks: () => {
      set({
        tasks: [],
        expandedTasks: [],
        expandedSubtasks: {}
      });
    },
    
    clearAllMessages: () => {
      set({
        messages: [{
          id: generateId(),
          content: 'Ready to assist. You can assign tasks and I\'ll begin processing them immediately.',
          type: 'ai',
          timestamp: new Date()
        }]
      });
    },
    
    // Initialize demo tasks for demonstration
    initializeDemoTasks: () => {
      // PRODUCTION: No demo tasks - empty for new users
      const demoTasks: Task[] = [];
      
      set(state => ({
        ...state,
        tasks: [...state.tasks, ...demoTasks.filter(newTask => 
          !state.tasks.some(existingTask => existingTask.id === newTask.id)
        )]
      }));
      
      console.log(' No demo tasks for production - clean workspace');
    }
  }))
);
