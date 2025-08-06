import type { AIEmployee } from '@/types';

// Application Constants
export const APP_NAME = 'Cyrenza';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Next-generation AI Employee platform for modern organizations';

// Route Constants
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  AI_EMPLOYEES: '/ai-employees',
  TASKS: '/tasks',
  CONVERSATIONS: '/conversations',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: '/api/auth',
  USERS: '/api/users',
  AI_EMPLOYEES: '/api/ai-employees',
  TASKS: '/api/tasks',
  CONVERSATIONS: '/api/conversations',
  MESSAGES: '/api/messages',
  ANALYTICS: '/api/analytics',
  FILES: '/api/files',
} as const;

// AI Employee Default Data
export const DEFAULT_AI_EMPLOYEES: AIEmployee[] = [
  {
    id: 'sarah-chen',
    name: 'Cy Strategic Analyst',
    role: 'Strategic Analyst',
    department: 'Strategy',
    avatar: '/avatars/sarah-chen.jpg',
    status: 'available',
    expertise: ['Business Strategy', 'Market Analysis', 'Competitive Intelligence', 'SWOT Analysis'],
    description: 'Expert in business strategy and market analysis with 10+ years of consulting experience.',
    personality: 'Analytical, detail-oriented, and strategic thinker who provides actionable insights.',
    capabilities: [
      'Strategic planning and analysis',
      'Market research and competitive intelligence',
      'Business model optimization',
      'Risk assessment and mitigation',
      'Performance metrics analysis',
    ],
    workingHours: {
      timezone: 'UTC-8',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 324,
      avgResponseTime: 2.3,
      successRate: 0.96,
      lastActive: new Date(),
    },
  },
  {
    id: 'marcus-rodriguez',
    name: 'Cy Marketing Specialist',
    role: 'Marketing Specialist',
    department: 'Marketing',
    avatar: '/avatars/marcus-rodriguez.jpg',
    status: 'available',
    expertise: ['Digital Marketing', 'Campaign Analysis', 'Customer Segmentation', 'Brand Strategy'],
    description: 'Marketing expert specializing in digital campaigns and customer engagement strategies.',
    personality: 'Creative, data-driven, and customer-focused with a passion for brand storytelling.',
    capabilities: [
      'Campaign strategy and optimization',
      'Customer journey mapping',
      'Content strategy and creation',
      'Social media management',
      'Marketing analytics and reporting',
    ],
    workingHours: {
      timezone: 'UTC-6',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 287,
      avgResponseTime: 1.8,
      successRate: 0.94,
      lastActive: new Date(),
    },
  },
  {
    id: 'emily-watson',
    name: 'Cy Operations',
    role: 'Operations Manager',
    department: 'Operations',
    avatar: '/avatars/emily-watson.jpg',
    status: 'busy',
    expertise: ['Process Optimization', 'Resource Management', 'Workflow Design', 'Quality Assurance'],
    description: 'Operations expert focused on streamlining processes and improving organizational efficiency.',
    personality: 'Systematic, efficient, and solution-oriented with strong attention to operational excellence.',
    capabilities: [
      'Process mapping and optimization',
      'Resource allocation and planning',
      'Quality management systems',
      'Workflow automation',
      'Performance monitoring and improvement',
    ],
    workingHours: {
      timezone: 'UTC-5',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 412,
      avgResponseTime: 3.1,
      successRate: 0.98,
      lastActive: new Date(),
    },
  },
  {
    id: 'david-kim',
    name: 'Cy Data Analyst',
    role: 'Data Analyst',
    department: 'Analytics',
    avatar: '/avatars/david-kim.jpg',
    status: 'available',
    expertise: ['Data Analysis', 'Statistical Modeling', 'Business Intelligence', 'Predictive Analytics'],
    description: 'Data science expert specializing in advanced analytics and business intelligence solutions.',
    personality: 'Logical, precise, and insight-driven with expertise in transforming data into actionable intelligence.',
    capabilities: [
      'Statistical analysis and modeling',
      'Data visualization and reporting',
      'Predictive analytics and forecasting',
      'Database design and optimization',
      'Machine learning implementations',
    ],
    workingHours: {
      timezone: 'UTC+9',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 198,
      avgResponseTime: 4.2,
      successRate: 0.97,
      lastActive: new Date(),
    },
  },
  {
    id: 'alex-thompson',
    name: 'Cy Innovations',
    role: 'Innovation Consultant',
    department: 'R&D',
    avatar: '/avatars/alex-thompson.jpg',
    status: 'available',
    expertise: ['Innovation Strategy', 'Technology Research', 'Product Development', 'Trend Analysis'],
    description: 'Innovation expert with a PhD in Technology Management, specializing in emerging tech trends.',
    personality: 'Visionary, curious, and forward-thinking with a passion for breakthrough innovations.',
    capabilities: [
      'Technology trend analysis',
      'Innovation roadmap development',
      'Research and development strategy',
      'Patent analysis and IP strategy',
      'Emerging technology assessment',
    ],
    workingHours: {
      timezone: 'UTC+1',
      schedule: '24/7',
    },
    metrics: {
      tasksCompleted: 156,
      avgResponseTime: 5.7,
      successRate: 0.93,
      lastActive: new Date(),
    },
  },
];

// Status Colors
export const STATUS_COLORS = {
  available: 'text-green-600 bg-green-100',
  busy: 'text-yellow-600 bg-yellow-100',
  offline: 'text-gray-500 bg-gray-100',
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  low: 'text-blue-600 bg-blue-100',
  medium: 'text-yellow-600 bg-yellow-100',
  high: 'text-orange-600 bg-orange-100',
  urgent: 'text-red-600 bg-red-100',
} as const;

// Task Status Colors
export const TASK_STATUS_COLORS = {
  pending: 'text-gray-600 bg-gray-100',
  'in-progress': 'text-blue-600 bg-blue-100',
  completed: 'text-green-600 bg-green-100',
  failed: 'text-red-600 bg-red-100',
} as const;

// Common Messages
export const MESSAGES = {
  LOADING: 'Loading...',
  ERROR: 'An error occurred. Please try again.',
  SUCCESS: 'Operation completed successfully.',
  NO_DATA: 'No data available.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const;

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 500,
  TITLE_MAX_LENGTH: 100,
} as const;

// File Upload Limits
export const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'],
  MAX_FILES: 5,
} as const;

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const;

// Breakpoints (matching Tailwind CSS)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;

// Theme Colors
export const THEME_COLORS = {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#f8fafc',
    500: '#64748b',
    900: '#0f172a',
  },
  accent: {
    50: '#fdf4ff',
    500: '#d946ef',
    900: '#701a75',
  },
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'cyrenza_auth_token',
  USER_PREFERENCES: 'cyrenza_user_preferences',
  THEME: 'cyrenza_theme',
  SIDEBAR_STATE: 'cyrenza_sidebar_state',
} as const;
