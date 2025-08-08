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
      id: 'cy-strategic-analyst',
      name: 'Cy Strategic Analyst',
      role: 'Strategic Analyst',
      department: 'Strategy',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Business Strategy', 'Market Analysis', 'Competitive Intelligence'],
      description: 'Expert in business strategy and market analysis with strategic planning and competitive intelligence',
      personality: 'Strategic and analytical',
      capabilities: ['Strategic Planning', 'Market Research', 'Competitive Analysis'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '24/7 Available'
      },
      metrics: {
        tasksCompleted: 89,
        avgResponseTime: 1.8,
        successRate: 97,
        lastActive: new Date()
      }
    },
    {
      id: 'cy-marketing-specialist',
      name: 'Cy Marketing Specialist',
      role: 'Marketing Specialist',
      department: 'Marketing',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Digital Campaigns', 'Customer Engagement', 'Brand Strategy'],
      description: 'Marketing expert specializing in digital campaigns, customer engagement strategies and brand storytelling',
      personality: 'Creative and results-driven',
      capabilities: ['Campaign Creation', 'Brand Storytelling', 'Customer Engagement'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '24/7 Available'
      },
      metrics: {
        tasksCompleted: 76,
        avgResponseTime: 2.1,
        successRate: 95,
        lastActive: new Date()
      }
    },
    {
      id: 'cy-operations',
      name: 'Cy Operations',
      role: 'Operations Manager',
      department: 'Operations',
      avatar: '/api/placeholder/32/32',
      status: 'busy',
      expertise: ['Process Optimization', 'Efficiency', 'Workflow Management'],
      description: 'Operations expert focused on streamlining processes and improving organizational efficiency',
      personality: 'Systematic and efficiency-focused',
      capabilities: ['Process Optimization', 'Workflow Design', 'Efficiency Analysis'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '24/7 Available'
      },
      metrics: {
        tasksCompleted: 94,
        avgResponseTime: 1.5,
        successRate: 98,
        lastActive: new Date()
      }
    },
    {
      id: 'cy-data-analyst',
      name: 'Cy Data Analyst',
      role: 'Data Analyst',
      department: 'Analytics',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Advanced Analytics', 'Business Intelligence', 'Data Science'],
      description: 'Data science expert specializing in advanced analytics and business intelligence solutions',
      personality: 'Analytical and detail-oriented',
      capabilities: ['Statistical Analysis', 'Data Visualization', 'Predictive Modeling'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '24/7 Available'
      },
      metrics: {
        tasksCompleted: 112,
        avgResponseTime: 1.9,
        successRate: 96,
        lastActive: new Date()
      }
    },
    {
      id: 'cy-innovations',
      name: 'Cy Innovations',
      role: 'Innovation Consultant',
      department: 'Research & Development',
      avatar: '/api/placeholder/32/32',
      status: 'available',
      expertise: ['Creative Solutions', 'Emerging Technology', 'Innovation Strategy'],
      description: 'Innovation expert driving creative solutions and exploring emerging technology opportunities',
      personality: 'Creative and forward-thinking',
      capabilities: ['Innovation Strategy', 'Technology Research', 'Creative Problem Solving'],
      workingHours: {
        timezone: 'UTC-8',
        schedule: '24/7 Available'
      },
      metrics: {
        tasksCompleted: 63,
        avgResponseTime: 2.8,
        successRate: 93,
        lastActive: new Date()
      }
    }
  ],
  selectedEmployee: null,
  selectEmployee: (employee) => set({ selectedEmployee: employee }),
  setSelectedEmployee: (employee) => set({ selectedEmployee: employee }),
}));
