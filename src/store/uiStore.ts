import { create } from 'zustand';
import type { AIEmployee } from '@/types';

interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));

interface AIEmployeesState {
  employees: AIEmployee[];
  selectedEmployee: AIEmployee | null;
  selectEmployee: (employee: AIEmployee | null) => void;
  setSelectedEmployee: (employee: AIEmployee | null) => void;
}

export const useAIEmployeesStore = create<AIEmployeesState>((set) => ({
  employees: [
    {
      id: '1',
      name: 'Sarah Chen',
      role: 'Marketing Specialist',
      department: 'Marketing',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Content Marketing', 'Social Media', 'Email Marketing'],
      description: 'Expert in digital marketing strategies and campaign optimization',
      personality: 'Creative and data-driven',
      capabilities: ['Campaign Creation', 'Analytics', 'Content Strategy'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '9 AM - 5 PM PST'
      },
      metrics: {
        tasksCompleted: 45,
        avgResponseTime: 2.3,
        successRate: 94,
        lastActive: new Date()
      }
    },
    {
      id: '2',
      name: 'Alex Rodriguez',
      role: 'Data Analyst',
      department: 'Analytics',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Data Analysis', 'Machine Learning', 'Business Intelligence'],
      description: 'Specializes in data-driven insights and predictive analytics',
      personality: 'Analytical and detail-oriented',
      capabilities: ['Statistical Analysis', 'Data Visualization', 'Predictive Modeling'],
      workingHours: {
        timezone: 'UTC-5',
        schedule: '8 AM - 4 PM EST'
      },
      metrics: {
        tasksCompleted: 67,
        avgResponseTime: 1.8,
        successRate: 97,
        lastActive: new Date()
      }
    },
    {
      id: '3',
      name: 'Jordan Kim',
      role: 'Content Writer',
      department: 'Content',
      avatar: '/api/placeholder/32/32',
      status: 'offline',
      expertise: ['Technical Writing', 'SEO', 'Copywriting'],
      description: 'Creates engaging content across multiple platforms',
      personality: 'Creative and detail-focused',
      capabilities: ['Blog Writing', 'SEO Optimization', 'Content Strategy'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '10 AM - 6 PM PST'
      },
      metrics: {
        tasksCompleted: 23,
        avgResponseTime: 3.1,
        successRate: 89,
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      }
    }
  ],
  selectedEmployee: null,
  selectEmployee: (employee) => set({ selectedEmployee: employee }),
  setSelectedEmployee: (employee) => set({ selectedEmployee: employee }),
}));
