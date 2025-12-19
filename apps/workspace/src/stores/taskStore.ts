import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface Task {
  id: string;
  title: string;
  description?: string;
  date: Date;
  time?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee?: string;
  category: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

interface TaskStore {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  getTasksForDate: (date: Date) => Task[];
  getTasksByStatus: (status: Task['status']) => Task[];
  getTasksByPriority: (priority: Task['priority']) => Task[];
  getUpcomingTasks: (days?: number) => Task[];
  markTaskComplete: (id: string) => void;
  clearCompletedTasks: () => void;
}

export const useTaskStore = create<TaskStore>()(
  devtools(
    persist(
      (set, get) => ({
        tasks: [],
        
        addTask: (taskData) => {
          const newTask: Task = {
            ...taskData,
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => ({
            tasks: [...state.tasks, newTask]
          }));
        },
        
        updateTask: (id, updates) => {
          set((state) => ({
            tasks: state.tasks.map(task =>
              task.id === id
                ? { ...task, ...updates, updatedAt: new Date() }
                : task
            )
          }));
        },
        
        deleteTask: (id) => {
          set((state) => ({
            tasks: state.tasks.filter(task => task.id !== id)
          }));
        },
        
        getTasksForDate: (date) => {
          const { tasks } = get();
          return tasks.filter(task => {
            try {
              // Ensure task.date is a Date object
              const taskDate = task.date instanceof Date ? task.date : new Date(task.date);
              
              // Validate the date is valid
              if (isNaN(taskDate.getTime())) {
                console.warn('Invalid task date found:', task.date, 'for task:', task.id);
                return false;
              }
              
              return taskDate.toDateString() === date.toDateString();
            } catch (error) {
              console.error('Error comparing task date:', error, 'Task:', task.id);
              return false;
            }
          });
        },
        
        getTasksByStatus: (status) => {
          const { tasks } = get();
          return tasks.filter(task => task.status === status);
        },
        
        getTasksByPriority: (priority) => {
          const { tasks } = get();
          return tasks.filter(task => task.priority === priority);
        },
        
        getUpcomingTasks: (days = 7) => {
          const { tasks } = get();
          const today = new Date();
          const futureDate = new Date();
          futureDate.setDate(today.getDate() + days);
          
          return tasks.filter(task => {
            try {
              // Ensure task.date is a Date object
              const taskDate = task.date instanceof Date ? task.date : new Date(task.date);
              
              // Validate the date is valid
              if (isNaN(taskDate.getTime())) {
                console.warn('Invalid task date found in upcoming tasks:', task.date, 'for task:', task.id);
                return false;
              }
              
              return taskDate >= today && taskDate <= futureDate && task.status !== 'completed';
            } catch (error) {
              console.error('Error filtering upcoming task:', error, 'Task:', task.id);
              return false;
            }
          }).sort((a, b) => {
            try {
              const dateA = a.date instanceof Date ? a.date : new Date(a.date);
              const dateB = b.date instanceof Date ? b.date : new Date(b.date);
              return dateA.getTime() - dateB.getTime();
            } catch (error) {
              console.error('Error sorting upcoming tasks:', error);
              return 0;
            }
          });
        },
        
        markTaskComplete: (id) => {
          set((state) => ({
            tasks: state.tasks.map(task =>
              task.id === id
                ? { ...task, status: 'completed' as const, updatedAt: new Date() }
                : task
            )
          }));
        },
        
        clearCompletedTasks: () => {
          set((state) => ({
            tasks: state.tasks.filter(task => task.status !== 'completed')
          }));
        },
      }),
      {
        name: 'task-store',
        // Custom storage to handle Date objects
        storage: {
          getItem: (name) => {
            const str = localStorage.getItem(name);
            if (!str) return null;
            
            try {
              const parsed = JSON.parse(str);
              // Convert date strings back to Date objects
              if (parsed.state?.tasks) {
                parsed.state.tasks = parsed.state.tasks.map((task: any) => {
                  try {
                    return {
                      ...task,
                      date: new Date(task.date),
                      createdAt: new Date(task.createdAt),
                      updatedAt: new Date(task.updatedAt)
                    };
                  } catch (dateError) {
                    console.error('Error parsing task dates, removing corrupted task:', task.id, dateError);
                    return null; // Remove corrupted tasks
                  }
                }).filter(Boolean); // Remove null entries
              }
              return parsed;
            } catch (e) {
              console.error('Error parsing stored tasks, clearing localStorage:', e);
              localStorage.removeItem(name);
              return null;
            }
          },
          setItem: (name, value) => {
            try {
              localStorage.setItem(name, JSON.stringify(value));
            } catch (e) {
              console.error('Error saving tasks to localStorage:', e);
            }
          },
          removeItem: (name) => {
            localStorage.removeItem(name);
          },
        }
      }
    ),
    { name: 'task-store' }
  )
);
