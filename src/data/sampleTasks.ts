// Sample task data for TaskManagement component
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
  assignedAI: string;
  outputFormat: string;
  lastUpdated: string;
  userNotes?: string;
  archived?: boolean;
  archivedDate?: string;
  // Conversation and History Fields
  conversationId?: string;
  promptHistory: PromptHistoryEntry[];
  conversationCount: number;
  lastConversationAt?: string;
}

export interface PromptHistoryEntry {
  id: string;
  timestamp: string;
  userPrompt: string;
  aiResponse: string;
  aiEmployee: string;
  context?: string;
  executionTime?: number;
  status: 'success' | 'error' | 'pending';
}

// Reduced sample task data to prevent memory issues during build
export const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Market Research Analysis',
    description: 'Analyze competitor pricing strategies and market positioning for Q4 planning',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['notion', 'airtable', 'python'],
    estimatedTime: '2 hours',
    createdAt: '2025-01-15',
    lastUpdated: '2025-01-15T14:22:00Z',
    dueDate: '2025-01-18',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'pdf',
    userNotes: 'Keep it under 3 minutes, focus on key features',
    conversationId: 'conv-001',
    conversationCount: 8,
    lastConversationAt: '2025-01-15T14:20:00Z',
    promptHistory: [
      {
        id: 'prompt-001',
        timestamp: '2025-01-15T10:00:00Z',
        userPrompt: 'Analyze competitor pricing for SaaS products in our market segment',
        aiResponse: 'I\'ll analyze the top 10 competitors in your SaaS market segment. Let me gather data on their pricing tiers, features, and positioning...',
        aiEmployee: 'Cy Data Analyst',
        context: 'Initial market research request',
        executionTime: 45,
        status: 'success'
      },
      {
        id: 'prompt-002',
        timestamp: '2025-01-15T14:20:00Z',
        userPrompt: 'Focus on companies with freemium models similar to ours',
        aiResponse: 'Refining analysis to focus on freemium SaaS companies. Found 15 relevant competitors with similar models...',
        aiEmployee: 'Cy Data Analyst',
        context: 'Refinement request',
        executionTime: 32,
        status: 'success'
      }
    ]
  },
  {
    id: 'task-2',
    title: 'Social Media Content Calendar',
    description: 'Create 2-week content calendar for product launch campaign',
    status: 'completed',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['figma', 'notion', 'openai'],
    estimatedTime: '3 hours',
    completedTime: '2.5 hours',
    createdAt: '2025-01-12',
    lastUpdated: '2025-01-14T16:45:00Z',
    assignedAI: 'Cy Innovations',
    outputFormat: 'spreadsheet',
    conversationId: 'conv-002',
    conversationCount: 5,
    lastConversationAt: '2025-01-14T16:30:00Z',
    promptHistory: [
      {
        id: 'prompt-003',
        timestamp: '2025-01-12T09:00:00Z',
        userPrompt: 'Create a content calendar for our product launch',
        aiResponse: 'I\'ll create a comprehensive 2-week content calendar with posts for LinkedIn, Twitter, and Instagram...',
        aiEmployee: 'Cy Innovations (Content Creator)',
        context: 'Product launch campaign',
        executionTime: 28,
        status: 'success'
      }
    ]
  },
  {
    id: 'task-3',
    title: 'Customer Onboarding Automation',
    description: 'Set up automated email sequences for new user onboarding',
    status: 'not-started',
    priority: 'high',
    category: 'automation',
    toolsUsed: ['slack', 'python', 'github'],
    estimatedTime: '4 hours',
    createdAt: '2025-01-14',
    lastUpdated: '2025-01-15T08:30:00Z',
    dueDate: '2025-01-20',
    assignedAI: 'Cy Operations',
    outputFormat: 'code',
    userNotes: 'Include A/B testing for email sequences',
    conversationCount: 0,
    promptHistory: []
  }
];
