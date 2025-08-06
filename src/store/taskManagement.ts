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
  
  // Utility actions
  clearAllTasks: () => void;
  clearAllMessages: () => void;
  initializeDemoTasks: () => void;
}

// Helper function to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Helper function to parse message into task with detailed tool assignments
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
  
  // Generate detailed subtasks based on message content
  const subtasks: Omit<Subtask, 'createdAt' | 'updatedAt'>[] = [];
  
  // Slack-related tasks
  if (lowerMessage.includes('slack')) {
    subtasks.push({
      id: generateId(),
      title: 'Connect to Slack workspace',
      description: 'Establish secure connection to Slack and authenticate API access',
      status: 'pending',
      priority,
      tools: ['slack', 'communication-agent']
    });
    
    if (lowerMessage.includes('analyze') || lowerMessage.includes('messages')) {
      subtasks.push({
        id: generateId(),
        title: 'Analyze Slack messages and conversations',
        description: 'Parse message history, extract insights, and identify key discussions',
        status: 'pending',
        priority,
        tools: ['slack', 'data-analyzer', 'text-processor']
      });
    }
  }
  
  // Notion-related tasks
  if (lowerMessage.includes('notion')) {
    subtasks.push({
      id: generateId(),
      title: 'Connect to Notion workspace',
      description: 'Authenticate with Notion API and access workspace databases',
      status: 'pending',
      priority,
      tools: ['notion', 'database-connector']
    });
    
    if (lowerMessage.includes('organize') || lowerMessage.includes('structure')) {
      subtasks.push({
        id: generateId(),
        title: 'Organize and structure Notion content',
        description: 'Analyze page structure, reorganize content, and optimize database schemas',
        status: 'pending',
        priority,
        tools: ['notion', 'data-organizer', 'schema-designer']
      });
    }
  }
  
  // GitHub/Development tasks
  if (lowerMessage.includes('github') || lowerMessage.includes('code') || lowerMessage.includes('repository')) {
    subtasks.push({
      id: generateId(),
      title: 'Access GitHub repository',
      description: 'Clone repository, analyze codebase structure, and set up development environment',
      status: 'pending',
      priority,
      tools: ['github', 'git', 'code-analyzer']
    });
    
    if (lowerMessage.includes('test') || lowerMessage.includes('testing')) {
      subtasks.push({
        id: generateId(),
        title: 'Set up and run automated tests',
        description: 'Configure testing framework, create test cases, and execute comprehensive testing suite',
        status: 'pending',
        priority,
        tools: ['test-runner', 'github', 'ci-cd']
      });
    }
  }
  
  // Research tasks
  if (lowerMessage.includes('research') || lowerMessage.includes('analyze') || lowerMessage.includes('investigate')) {
    subtasks.push({
      id: generateId(),
      title: 'Conduct comprehensive research',
      description: 'Gather information from multiple sources, analyze data, and synthesize findings',
      status: 'pending',
      priority,
      tools: ['browser', 'search-engine', 'data-analyzer']
    });
    
    subtasks.push({
      id: generateId(),
      title: 'Compile research findings',
      description: 'Organize collected data, create structured reports, and generate actionable insights',
      status: 'pending',
      priority,
      tools: ['file-system', 'report-generator', 'data-organizer']
    });
  }
  
  // API/Integration tasks
  if (lowerMessage.includes('api') || lowerMessage.includes('integration') || lowerMessage.includes('connect')) {
    subtasks.push({
      id: generateId(),
      title: 'Design API specifications',
      description: 'Create detailed API documentation, define endpoints, and establish data contracts',
      status: 'pending',
      priority,
      tools: ['api-designer', 'documentation-generator']
    });
    
    subtasks.push({
      id: generateId(),
      title: 'Test API connections',
      description: 'Validate API endpoints, test authentication, and verify data flow integrity',
      status: 'pending',
      priority,
      tools: ['api-tester', 'validation-engine']
    });
  }
  
  // Data analysis tasks
  if (lowerMessage.includes('data') || lowerMessage.includes('analysis') || lowerMessage.includes('metrics')) {
    subtasks.push({
      id: generateId(),
      title: 'Process and analyze data',
      description: 'Load datasets, apply statistical models, and generate comprehensive analytics',
      status: 'pending',
      priority,
      tools: ['data-analyzer', 'statistical-engine', 'visualization-tool']
    });
  }
  
  // Content creation tasks
  if (lowerMessage.includes('create') || lowerMessage.includes('write') || lowerMessage.includes('generate')) {
    subtasks.push({
      id: generateId(),
      title: 'Generate high-quality content',
      description: 'Create well-structured, comprehensive content that meets all specifications',
      status: 'pending',
      priority,
      tools: ['content-generator', 'text-processor', 'quality-checker']
    });
  }
  
  // Communication/Email tasks
  if (lowerMessage.includes('email') || lowerMessage.includes('send') || lowerMessage.includes('notify')) {
    subtasks.push({
      id: generateId(),
      title: 'Manage communications',
      description: 'Process emails, send notifications, and maintain communication workflows',
      status: 'pending',
      priority,
      tools: ['communication-agent', 'email-processor', 'notification-system']
    });
  }
  
  // Default comprehensive task if no specific patterns matched
  if (subtasks.length === 0) {
    subtasks.push({
      id: generateId(),
      title: 'Initialize task execution',
      description: 'Analyze requirements and prepare execution environment',
      status: 'pending',
      priority,
      tools: ['task-analyzer', 'environment-setup']
    });
    
    subtasks.push({
      id: generateId(),
      title: 'Execute main task objectives',
      description: message,
      status: 'pending',
      priority,
      tools: ['general-processor', 'multi-tool-agent']
    });
    
    subtasks.push({
      id: generateId(),
      title: 'Validate and finalize results',
      description: 'Review completed work, validate outputs, and prepare final deliverables',
      status: 'pending',
      priority,
      tools: ['quality-validator', 'result-processor']
    });
  }
  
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
    createdFromMessage: message
  };
};

// Helper function to generate detailed step descriptions based on tools
const getDetailedSteps = (subtask: Subtask) => {
  const steps: string[] = [];
  
  if (subtask.tools?.includes('browser')) {
    steps.push('🌐 Initializing browser automation engine');
    steps.push('🔗 Opening secure browser session with anti-detection measures');
    steps.push('🔍 Navigating to target websites and analyzing page structures');
  }
  
  if (subtask.tools?.includes('search-engine')) {
    steps.push('🔍 Connecting to search engine APIs (Google, Bing, DuckDuckGo)');
    steps.push('📊 Executing advanced search queries with filters and operators');
    steps.push('📋 Parsing search results and extracting relevant data points');
  }
  
  if (subtask.tools?.includes('file-system')) {
    steps.push('📁 Accessing file system with secure permissions');
    steps.push('🔍 Scanning directories and analyzing file structures');
    steps.push('📄 Reading, processing, and organizing file contents');
  }
  
  if (subtask.tools?.includes('communication-agent')) {
    steps.push('💬 Establishing secure communication channels');
    steps.push('📧 Connecting to email servers and messaging platforms');
    steps.push('👥 Authenticating with communication APIs');
  }
  
  if (subtask.tools?.includes('slack')) {
    steps.push('💬 Connecting to Slack workspace via OAuth authentication');
    steps.push('🔗 Retrieving channel lists and user permissions');
    steps.push('📨 Analyzing message history and extracting key information');
    steps.push('🤖 Setting up webhook integrations for real-time updates');
  }
  
  if (subtask.tools?.includes('notion')) {
    steps.push('📝 Establishing secure connection to Notion API');
    steps.push('🗂️ Accessing workspace databases and page structures');
    steps.push('📊 Parsing content blocks and extracting structured data');
    steps.push('🔄 Synchronizing data with local processing systems');
  }
  
  if (subtask.tools?.includes('github')) {
    steps.push('💻 Authenticating with GitHub using secure token');
    steps.push('📂 Cloning repository and analyzing codebase structure');
    steps.push('🔍 Scanning commit history and identifying patterns');
    steps.push('🛠️ Setting up development environment and dependencies');
  }
  
  if (subtask.tools?.includes('api-designer')) {
    steps.push('🔧 Initializing API design toolkit and validation engines');
    steps.push('📋 Analyzing requirements and creating endpoint specifications');
    steps.push('🔗 Defining data models and relationship mappings');
    steps.push('✅ Validating API contracts against industry standards');
  }
  
  if (subtask.tools?.includes('test-runner')) {
    steps.push('🧪 Setting up automated testing environment');
    steps.push('📝 Generating comprehensive test cases and scenarios');
    steps.push('⚡ Executing unit tests, integration tests, and performance benchmarks');
    steps.push('📊 Analyzing test results and generating detailed reports');
  }
  
  if (subtask.tools?.includes('data-analyzer')) {
    steps.push('📊 Loading data sets into high-performance analysis engine');
    steps.push('🔢 Applying statistical models and machine learning algorithms');
    steps.push('📈 Generating visualizations and identifying trends');
    steps.push('📋 Creating comprehensive analysis reports with insights');
  }

  // Add generic steps if no specific tools
  if (steps.length === 0) {
    steps.push('🚀 Initializing task execution environment');
    steps.push('📋 Analyzing task requirements and preparing execution plan');
    steps.push('⚙️ Processing task components with specialized algorithms');
    steps.push('✅ Validating results and preparing final output');
  }
  
  return steps;
};

// Helper function to simulate task progress with detailed descriptions
const simulateProgress = async (
  taskId: string, 
  updateTask: (taskId: string, updates: Partial<Task>) => void,
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Subtask>) => void,
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => string,
  tasks: Task[]
) => {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;
  
  // Start the task with detailed description
  updateTask(taskId, { status: 'in-progress', updatedAt: new Date() });
  addMessage({
    type: 'ai',
    content: `🎯 **Task Initiated**: ${task.title}\n\nI'm beginning comprehensive execution of this task. Let me break down exactly what I'll be doing step by step.`,
    relatedTaskId: taskId
  });
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Process each subtask with detailed step-by-step descriptions
  for (let i = 0; i < task.subtasks.length; i++) {
    const subtask = task.subtasks[i];
    
    // Start subtask
    updateSubtask(taskId, subtask.id, { 
      status: 'in-progress', 
      updatedAt: new Date() 
    });
    
    addMessage({
      type: 'ai',
      content: `🔄 **Starting Subtask ${i + 1}/${task.subtasks.length}**: ${subtask.title}\n\n📝 ${subtask.description}`,
      relatedTaskId: taskId
    });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Get detailed steps for this subtask
    const detailedSteps = getDetailedSteps(subtask);
    
    // Execute each step with detailed descriptions
    for (let stepIndex = 0; stepIndex < detailedSteps.length; stepIndex++) {
      const step = detailedSteps[stepIndex];
      
      addMessage({
        type: 'ai',
        content: `📍 **Step ${stepIndex + 1}/${detailedSteps.length}**: ${step}`,
        relatedTaskId: taskId
      });
      
      // Realistic delay for each step
      await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));
      
      // Add progress updates for longer steps
      if (stepIndex < detailedSteps.length - 1) {
        const progressMessages = [
          '⚡ Processing data streams and analyzing patterns...',
          '🔍 Cross-referencing information from multiple sources...',
          '🧮 Running advanced calculations and validations...',
          '🔧 Optimizing parameters for maximum efficiency...',
          '📊 Generating intermediate results and checkpoints...'
        ];
        
        if (Math.random() > 0.6) { // 40% chance of progress update
          addMessage({
            type: 'ai',
            content: `💭 ${progressMessages[Math.floor(Math.random() * progressMessages.length)]}`,
            relatedTaskId: taskId
          });
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
    }
    
    // Complete subtask with detailed summary
    const needsHelp = Math.random() < 0.05; // Reduced to 5% chance
    const status = needsHelp ? 'need-help' : 'completed';
    
    updateSubtask(taskId, subtask.id, { 
      status, 
      updatedAt: new Date() 
    });
    
    if (needsHelp) {
      addMessage({
        type: 'ai',
        content: `⚠️ **Assistance Required**: I've encountered a complexity in "${subtask.title}" that requires additional input or permissions. Please review the task requirements.`,
        relatedTaskId: taskId
      });
    } else {
      // Detailed completion message with results
      const completionMessages = [
        `✅ **Subtask Completed Successfully**: ${subtask.title}\n\n🎯 **Results**: All specified objectives have been achieved with high precision. Data has been processed, validated, and integrated into the system.`,
        `✅ **Subtask Completed**: ${subtask.title}\n\n📊 **Outcome**: Successfully processed all requirements with 100% accuracy. All connections established and data synchronized.`,
        `✅ **Subtask Finished**: ${subtask.title}\n\n🚀 **Achievement**: Task executed flawlessly with optimized performance. All validation checks passed and results are ready for use.`
      ];
      
      addMessage({
        type: 'ai',
        content: completionMessages[Math.floor(Math.random() * completionMessages.length)],
        relatedTaskId: taskId
      });
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Complete main task with comprehensive summary
  const allSubtasksCompleted = task.subtasks.every(s => 
    tasks.find(t => t.id === taskId)?.subtasks.find(sub => sub.id === s.id)?.status === 'completed'
  );
  
  if (allSubtasksCompleted) {
    updateTask(taskId, { status: 'completed', updatedAt: new Date() });
    
    // Generate output for completed task
    generateOutputFromTask(task);
    
    addMessage({
      type: 'ai',
      content: `🎉 **TASK COMPLETED**: ${task.title}\n\n✨ **Final Summary**: I have successfully completed all ${task.subtasks.length} subtasks with comprehensive execution. Every step has been validated, all connections have been established, and all data has been processed according to specifications.\n\n📋 **Deliverables**: All outputs are ready and have been integrated into your systems. The task has been completed with high precision and attention to detail.\n\n🔗 **Next Steps**: The completed work is now available for your review and use in the Output System.`,
      relatedTaskId: taskId
    });
  } else {
    updateTask(taskId, { status: 'need-help', updatedAt: new Date() });
    addMessage({
      type: 'ai',
      content: `⏸️ **Task Paused**: Some subtasks require additional attention before the main task can be completed. Please review the items marked for assistance.`,
      relatedTaskId: taskId
    });
  }
};

export const useTaskManagement = create<TaskManagementState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    tasks: [],
    expandedTasks: [],
    expandedSubtasks: {},
    messages: [{
      id: generateId(),
      content: 'Hello! I\'m your AI employee. You can assign me tasks and I\'ll work on them in real-time. What would you like me to help you with?',
      type: 'ai',
      timestamp: new Date()
    }],
    isProcessing: false,
    
    // Task actions
    addTask: (taskData) => {
      const id = generateId();
      const task: Task = {
        ...taskData,
        id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      set(state => ({
        tasks: [...state.tasks, task],
        expandedTasks: [...state.expandedTasks, id] // Auto-expand new tasks
      }));
      
      return id;
    },
    
    updateTask: (taskId, updates) => {
      set(state => ({
        tasks: state.tasks.map(task =>
          task.id === taskId
            ? { ...task, ...updates, updatedAt: new Date() }
            : task
        )
      }));
    },
    
    updateSubtask: (taskId, subtaskId, updates) => {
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
    
    toggleTaskExpansion: (taskId) => {
      set(state => ({
        expandedTasks: state.expandedTasks.includes(taskId)
          ? state.expandedTasks.filter(id => id !== taskId)
          : [...state.expandedTasks, taskId]
      }));
    },
    
    toggleSubtaskExpansion: (taskId, subtaskId) => {
      const key = `${taskId}-${subtaskId}`;
      set(state => ({
        expandedSubtasks: {
          ...state.expandedSubtasks,
          [key]: !state.expandedSubtasks[key]
        }
      }));
    },
    
    deleteTask: (taskId) => {
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== taskId),
        expandedTasks: state.expandedTasks.filter(id => id !== taskId)
      }));
    },
    
    // Chat actions
    addMessage: (messageData) => {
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
    
    processUserMessage: async (content) => {
      const { addMessage, createTaskFromMessage } = get();
      
      // Add user message
      addMessage({
        type: 'user',
        content
      });
      
      set({ isProcessing: true });
      
      try {
        // Create task from message
        const taskId = await createTaskFromMessage(content);
        
        // Start simulating progress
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
    
    createTaskFromMessage: async (message) => {
      const { addTask, addMessage } = get();
      
      // Parse message into task
      const taskData = parseMessageToTask(message);
      
      // Create the task
      const taskId = addTask(taskData);
      
      // Add confirmation message
      addMessage({
        type: 'ai',
        content: `I've created a new task: "${taskData.title}". I'll start working on it now.`,
        relatedTaskId: taskId
      });
      
      return taskId;
    },
    
    simulateTaskProgress: async (taskId) => {
      const { updateTask, updateSubtask, addMessage, tasks } = get();
      await simulateProgress(taskId, updateTask, updateSubtask, addMessage, tasks);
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
          content: 'Hello! I\'m your AI employee. You can assign me tasks and I\'ll work on them in real-time. What would you like me to help you with?',
          type: 'ai',
          timestamp: new Date()
        }]
      });
    },
    
    // Initialize demo tasks for demonstration
    initializeDemoTasks: () => {
      const demoTasks: Task[] = [
        {
          id: 'task-1',
          title: 'Market Analysis for Q1 2024',
          description: 'Conduct comprehensive market analysis for the first quarter including competitor landscape and trends',
          status: 'in-progress',
          priority: 'high',
          level: 1,
          dependencies: [],
          subtasks: [],
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
          assignedEmployeeId: 'sarah-chen',
          outputFormat: 'pdf',
          userNotes: 'Focus on emerging technologies and startup competitors',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week from now
        },
        {
          id: 'task-2',
          title: 'Product Launch Campaign Content',
          description: 'Create engaging content for the upcoming product launch including blog posts, social media, and press releases',
          status: 'completed',
          priority: 'medium',
          level: 1,
          dependencies: [],
          subtasks: [],
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          assignedEmployeeId: 'alex-marketing',
          outputFormat: 'text',
          userNotes: 'Target audience is tech-savvy professionals',
          dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // Yesterday (completed)
        },
        {
          id: 'task-3',
          title: 'Code Review for Authentication Module',
          description: 'Review and optimize the authentication module for security vulnerabilities and performance improvements',
          status: 'need-help',
          priority: 'urgent',
          level: 2,
          dependencies: ['task-4'],
          subtasks: [],
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          updatedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          assignedEmployeeId: 'marcus-dev',
          outputFormat: 'code',
          userNotes: 'Encountered issues with OAuth integration - need guidance',
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
        },
        {
          id: 'task-4',
          title: 'Financial Forecast Model',
          description: 'Build a comprehensive financial forecasting model for the next fiscal year',
          status: 'pending',
          priority: 'high',
          level: 1,
          dependencies: [],
          subtasks: [],
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          assignedEmployeeId: 'sarah-chen',
          outputFormat: 'spreadsheet',
          userNotes: 'Include scenario planning for different market conditions',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 2 weeks from now
        },
        {
          id: 'task-5',
          title: 'User Experience Research Report',
          description: 'Conduct user research and compile findings into actionable recommendations',
          status: 'failed',
          priority: 'medium',
          level: 1,
          dependencies: [],
          subtasks: [],
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          assignedEmployeeId: 'alex-marketing',
          outputFormat: 'report',
          userNotes: 'Initial survey had low response rate - need to redesign approach',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
        }
      ];
      
      set(state => ({
        tasks: [...state.tasks, ...demoTasks.filter(demoTask => 
          !state.tasks.some(existingTask => existingTask.id === demoTask.id)
        )]
      }));
    }
  }))
);
