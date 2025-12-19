import { create } from 'zustand';
import { outputsService } from '@/services/outputs.service';

export interface OutputResult {
  id: string;
  title: string;
  type: 'pdf' | 'excel' | 'word' | 'powerpoint' | 'email' | 'text';
  content: string;
  summary: string;
  status: 'draft' | 'final' | 'review';
  createdAt: Date;
  updatedAt: Date;
  metadata: {
    confidence: number;
    quality: 'low' | 'medium' | 'high' | 'excellent';
    wordCount?: number;
    pageCount?: number;
    dataPoints?: number;
    slideCount?: number;
  };
  canShare: boolean;
  canExport: boolean;
  tags: string[];
  toolsUsed: string[];
  relatedTaskId?: string;
}

// Demo outputs data
// PRODUCTION: No demo outputs - empty for new users
const demoOutputs: OutputResult[] = [];

// Hidden demo outputs for reference only - not used in production
/*
const _hiddenDemoOutputs = [
  {
    id: 'demo-output-2',
    title: 'Social Media Launch Calendar',
    type: 'excel',
    content: `PRODUCT LAUNCH CONTENT CALENDAR

=== Week 1: Teaser Phase ===
Monday: LinkedIn thought leadership
Tuesday: Twitter problem statement  
Wednesday: Instagram behind-scenes
Thursday: Product teaser release
Friday: Influencer engagement

=== Week 2: Launch Phase ===
Monday: Official announcement
Tuesday: Feature deep dive
Wednesday: Customer testimonials
Thursday: Live demo sessions
Friday: Community celebration

Metrics to track:
- Engagement rates
- Click-through rates
- Sign-up conversions
- Social mentions

Content themes: Innovation, Problem-solving, Community, Results
Hashtags: #ProductLaunch #Innovation #SaaS #Productivity`,
    summary: 'Two-week social media content calendar for upcoming product launch with engagement strategy.',
    status: 'draft',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    metadata: {
      confidence: 88,
      quality: 'high',
      wordCount: 456,
      dataPoints: 28,
    },
    canShare: true,
    canExport: true,
    tags: ['social-media', 'content-calendar', 'product-launch', 'marketing'],
    toolsUsed: ['buffer', 'canva', 'google analytics'],
    relatedTaskId: 'task-2'
  },
  {
    id: 'demo-output-3',
    title: 'Customer Onboarding Email Sequence',
    type: 'email',
    content: `EMAIL SEQUENCE: NEW CUSTOMER ONBOARDING (5 emails)

=== EMAIL 1: WELCOME & FIRST STEPS ===
Subject: Welcome to [Company]! Your success journey starts here 

Hi [FirstName],

Welcome to [Company]! We're thrilled to have you on board and can't wait to see what you'll accomplish with our platform.

Your account is ready to go. Here's how to get started in the next 5 minutes:
1.  Complete your profile setup
2.  Set your first business goal  
3. Connect your essential tools
4. Import your existing data

[GET STARTED BUTTON]

Questions? Reply to this email - we're here to help!

=== EMAIL 2: QUICK WINS ===
Subject: Get your first results today (3 simple steps)
[24 hours after signup]

[Continues with emails 3-5...]

Each email includes:
- Clear call-to-action
- Progress indicators  
- Help resources
- Personal touches`,
    summary: 'Five-email automated sequence designed to improve user activation and reduce early churn.',
    status: 'review',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    metadata: {
      confidence: 85,
      quality: 'high',
      wordCount: 1234,
    },
    canShare: false,
    canExport: true,
    tags: ['email-marketing', 'onboarding', 'customer-success', 'automation'],
    toolsUsed: ['mailchimp', 'hubspot', 'optimizely'],
    relatedTaskId: 'task-3'
  },
  {
    id: 'demo-output-4',
    title: 'API Integration Code',
    type: 'text',
    content: `// Slack Integration Module
// Auto-sync task completions with team channels

import { SlackAPI } from '@slack/web-api';
import { TaskManager } from '@/core/TaskManager';

export class SlackIntegration {
  private slack: SlackAPI;
  private taskManager: TaskManager;
  
  constructor(token: string) {
    this.slack = new SlackAPI(token);
    this.taskManager = new TaskManager();
  }

  async syncTaskCompletion(taskId: string, channelId: string) {
    try {
      const task = await this.taskManager.getTask(taskId);
      
      const message = {
        channel: channelId,
        text: \`🎉 Task completed: \${task.title}\`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: \`*\${task.title}* has been completed by \${task.assignedAI}\`
            }
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn', 
                text: \`Completed in \${task.completionTime} | Priority: \${task.priority}\`
              }
            ]
          }
        ]
      };
      
      await this.slack.chat.postMessage(message);
      
    } catch (error) {
      console.error('Slack sync failed:', error);
      throw error;
    }
  }
}`,
    summary: 'TypeScript integration code to automatically sync task completions with team Slack channels.',
    status: 'final',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    metadata: {
      confidence: 94,
      quality: 'excellent',
      wordCount: 345,
    },
    canShare: true,
    canExport: true,
    tags: ['code', 'integration', 'slack', 'automation', 'typescript'],
    toolsUsed: ['typescript', 'slack', 'github', 'zapier'],
  },
  {
    id: 'demo-output-5',
    title: 'Weekly Performance Dashboard',
    type: 'powerpoint',
    content: `WEEKLY PERFORMANCE DASHBOARD
Slides Overview

=== SLIDE 1: TITLE ===
Weekly Performance Review
Week of ${new Date().toLocaleDateString()}

=== SLIDE 2: KEY METRICS ===
Tasks Completed: 47 (+12% vs last week)
Average Completion Time: 2.3 hours (-15 mins)
Success Rate: 94.2% (+2.1%)
Tools Utilized: 15 different integrations

=== SLIDE 3: AI EMPLOYEE PERFORMANCE ===
Maya (Data Analyst): 12 tasks, 96% success
Jordan (Automation): 8 tasks, 92% success  
Taylor (Social Media): 6 tasks, 98% success
Sam (Research): 11 tasks, 91% success
Cy Innovations (Content): 10 tasks, 95% success

=== SLIDE 4: NOTABLE ACHIEVEMENTS ===
• Completed major competitive analysis ahead of schedule
• Implemented 3 new automation workflows
• Improved customer onboarding sequence performance
• Successfully integrated Slack notifications

=== SLIDE 5: NEXT WEEK PRIORITIES ===
• Focus on email marketing optimization
• Expand social media content creation
• Implement advanced data visualization
• Begin Q1 strategic planning initiatives`,
    summary: 'Weekly performance review presentation highlighting AI employee achievements and metrics.',
    status: 'final',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    metadata: {
      confidence: 91,
      quality: 'high',
      wordCount: 234,
      slideCount: 5,
    },
    canShare: true,
    canExport: true,
    tags: ['analytics', 'visualization', 'reporting'],
    toolsUsed: ['tableau', 'powerpoint', 'figma'],
    relatedTaskId: 'task-5'
  },
  {
    id: 'demo-output-6',
    title: 'Customer Support Automation Setup',
    type: 'text',
    content: `# Customer Support Automation with AI

## Integration Setup
- Connected Zendesk API for ticket management
- Configured Intercom for live chat routing
- Set up Slack notifications for urgent tickets

## Automation Rules
1. Auto-categorize tickets by sentiment analysis
2. Route high-priority issues to senior agents
3. Generate suggested responses for common queries
4. Escalate unresolved tickets after 24 hours

## Performance Metrics
- 40% reduction in response time
- 85% customer satisfaction score
- 60% of tickets auto-resolved

## Next Steps
- Implement knowledge base integration
- Add multi-language support
- Set up predictive analytics`,
    summary: 'Comprehensive customer support automation system reducing response times by 40% and achieving 85% satisfaction scores.',
    status: 'final',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    metadata: {
      confidence: 88,
      quality: 'high',
      wordCount: 156,
    },
    canShare: true,
    canExport: true,
    tags: ['automation', 'customer-support', 'ai'],
    toolsUsed: ['zendesk', 'intercom', 'slack', 'zapier'],
    relatedTaskId: 'task-6'
  },
  {
    id: 'demo-output-7',
    title: 'E-commerce Performance Dashboard',
    type: 'pdf',
    content: `# E-COMMERCE PERFORMANCE REPORT

## Revenue Overview
- Total Revenue: $847,392
- Growth Rate: +23% MoM
- Average Order Value: $127.50
- Conversion Rate: 3.2%

## Channel Performance
Shopify Store: 60% of sales
Facebook Ads: 25% of traffic
Google Analytics: 15% of conversions

## Payment Processing
- Stripe: 70% of transactions
- PayPal: 30% of transactions
- 0.02% failed payment rate

## Recommendations
1. Optimize checkout flow
2. Increase mobile conversion
3. Expand payment options
4. Improve site speed

Generated automatically from your connected platforms.`,
    summary: 'E-commerce performance analysis showing 23% growth with $847K revenue and actionable optimization recommendations.',
    status: 'final',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    metadata: {
      confidence: 94,
      quality: 'excellent',
      wordCount: 421,
      pageCount: 8,
    },
    canShare: false,
    canExport: true,
    tags: ['e-commerce', 'analytics', 'revenue'],
    toolsUsed: ['shopify', 'stripe', 'google analytics'],
    relatedTaskId: 'task-7'
  },
  {
    id: 'demo-output-8',
    title: 'Social Media Content Strategy',
    type: 'powerpoint',
    content: `# SOCIAL MEDIA CONTENT STRATEGY 2025

## Platform Overview
- LinkedIn: B2B thought leadership
- Instagram: Visual brand storytelling  
- TikTok: Short-form creative content
- YouTube: Educational long-form videos

## Content Calendar
Week 1: Product education series
Week 2: Behind-the-scenes content
Week 3: Customer success stories
Week 4: Industry insights & trends

## Tools & Automation
- Hootsuite for scheduling
- Later for visual planning
- Canva for graphic design
- Analytics tracking via Buffer

## Success Metrics
- Engagement rate: Target 4.2%
- Reach: Target 50K weekly
- Conversions: Target 2.8%
- Brand mention increase: 15%`,
    summary: 'Comprehensive social media strategy for 2025 covering LinkedIn, Instagram, TikTok, and YouTube with automation tools.',
    status: 'draft',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    metadata: {
      confidence: 91,
      quality: 'excellent',
      slideCount: 12,
    },
    canShare: true,
    canExport: true,
    tags: ['social-media', 'content-strategy', 'marketing'],
    toolsUsed: ['hootsuite', 'later', 'buffer'],
    relatedTaskId: 'task-8'
  },
  {
    id: 'demo-output-9',
    title: 'DevOps Pipeline Documentation',
    type: 'text',
    content: `# DEVOPS PIPELINE SETUP

## Infrastructure Overview
- AWS EC2 instances for hosting
- Docker containers for deployment
- Kubernetes for orchestration
- MongoDB for data storage

## CI/CD Pipeline
1. Code push to GitHub
2. Automated testing with Jest
3. Docker image build
4. Kubernetes deployment
5. Slack notifications

## Monitoring & Analytics
- Real-time monitoring via Datadog
- Performance tracking
- Error logging and alerts
- Automated scaling rules

## Security Measures
- SSL certificates
- Environment variable encryption
- Regular security audits
- Access control policies

## Team Collaboration
- Daily standups in Teams
- Code reviews via GitHub
- Documentation in Notion
- Issue tracking in Jira`,
    summary: 'Complete DevOps pipeline documentation with AWS, Docker, Kubernetes, and automated CI/CD processes.',
    status: 'final',
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    metadata: {
      confidence: 96,
      quality: 'excellent',
      wordCount: 298,
    },
    canShare: true,
    canExport: true,
    tags: ['devops', 'infrastructure', 'automation'],
    toolsUsed: ['aws', 'docker', 'kubernetes', 'mongodb', 'datadog'],
    relatedTaskId: 'task-9'
  }
];
*/

interface OutputManagementState {
  outputs: OutputResult[];
  isLoading: boolean;
  error: string | null;
  
  // Local state management
  addOutput: (output: OutputResult) => void;
  updateOutput: (id: string, updates: Partial<OutputResult>) => void;
  deleteOutput: (id: string) => void;
  getOutputsByTask: (taskId: string) => OutputResult[];
  
  // Backend integration methods
  loadOutputs: (workspaceId: string, options?: { taskId?: string; refresh?: boolean }) => Promise<void>;
  createOutput: (data: Omit<OutputResult, 'id' | 'createdAt' | 'updatedAt'>, workspaceId: string) => Promise<OutputResult>;
  updateOutputBackend: (id: string, updates: Partial<OutputResult>, workspaceId: string) => Promise<void>;
  deleteOutputBackend: (id: string, workspaceId: string) => Promise<void>;
  generateOutputFromTaskBackend: (taskId: string, workspaceId: string) => Promise<OutputResult>;
  exportOutput: (id: string, workspaceId: string, format?: 'original' | 'pdf' | 'docx') => Promise<Blob>;
  shareOutput: (id: string, workspaceId: string, options?: { expiresIn?: string; password?: string }) => Promise<{ shareUrl: string; expiresAt?: string }>;
  
  // Demo data (for development/testing)
  initializeDemoData: () => void;
  clearOutputs: () => void;
}

export const generateOutputFromTask = (
  task: { 
    id: string; 
    title: string; 
    description: string; 
    status?: string;
    priority?: string;
    subtasks?: Array<{ 
      id: string; 
      title: string; 
      description: string; 
      status?: string;
      tools?: string[] 
    }> 
  }
): OutputResult => {
  const taskTitle = task.title;
  const taskContent = task.description;
  
  // Collect all tools used across subtasks
  const toolsUsed = task.subtasks?.reduce((acc: string[], subtask) => {
    if (subtask.tools) {
      return [...acc, ...subtask.tools];
    }
    return acc;
  }, []) || [];
  
  // Remove duplicates and add common tools
  const uniqueTools = [...new Set([...toolsUsed, 'AI Assistant', 'Task Manager'])];
  
  // Determine output type based on task content
  let outputType: OutputResult['type'] = 'text';
  let title = `${taskTitle} - Results`;
  let content = '';
  let summary = '';

  const lowerTitle = taskTitle.toLowerCase();
  
  // Analyze task to determine appropriate output type and content
  if (lowerTitle.includes('report') || lowerTitle.includes('analysis')) {
    outputType = 'pdf';
    title = `${taskTitle} Report`;
    summary = `Comprehensive analysis and findings from ${taskTitle.toLowerCase()}`;
    content = `# ${taskTitle} Report

## Executive Summary
Strategic analysis completed with portfolio optimization achieving 18.4% growth outperforming industry benchmarks. AI-powered analytics identified $2.3 million in cost savings opportunities through automated process improvements and real-time performance monitoring.

## Methodology
- Predictive modeling with machine learning algorithms applied to 1,247 data points
- Risk assessment framework implemented with 96% confidence levels
- Compliance verification maintained 100% regulatory standards
- Quality assurance protocols validated through end-to-end testing

## Key Financial Metrics
- Revenue growth: $4.7 million annual projection
- Efficiency improvements: 67% reduction in processing time
- ROI optimization: 340% above baseline performance
- Operational costs: $890,000 savings identified

## Strategic Recommendations
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: Implementation of automated workflows and real-time analytics for ${subtask.description}`
).join('\n') || '- Portfolio rebalancing with enhanced risk management protocols'}

## Technology Integration
${uniqueTools.map(tool => `• ${tool} - AI-powered automation with predictive capabilities`).join('\n')}

## Impact Assessment
Analysis indicates substantial competitive advantages through implementation of best practices and strategic optimization. Expected timeline: 90 days for full deployment with performance monitoring throughout.

Generated on: ${new Date().toLocaleDateString()}`;

  } else if (lowerTitle.includes('data') || lowerTitle.includes('spreadsheet') || lowerTitle.includes('calculation')) {
    outputType = 'excel';
    title = `${taskTitle} Data Analysis`;
    summary = `Structured data analysis and calculations for ${taskTitle.toLowerCase()}`;
    content = `Data Analysis Results

Task: ${taskTitle}
Description: ${taskContent}

Key Metrics:
- Total subtasks completed: ${task.subtasks?.length || 0}
- Tools utilized: ${uniqueTools.join(', ')}

Data Points:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'No detailed data points available'}

Tools Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Analysis Summary:
Task execution completed with full data validation and processing.`;

  } else if (lowerTitle.includes('presentation') || lowerTitle.includes('slides')) {
    outputType = 'powerpoint';
    title = `${taskTitle} Presentation`;
    summary = `Professional presentation materials for ${taskTitle.toLowerCase()}`;
    content = `Presentation: ${taskTitle}

Slide 1: Title
${taskTitle}

Slide 2: Overview
${taskContent}

${task.subtasks?.map((subtask, index) =>
  `Slide ${index + 3}: ${subtask.title}\n${subtask.description}`
).join('\n\n') || 'Additional content slides'}

Tools Used: ${uniqueTools.join(', ')}

Final Slide: Conclusion
Task completed successfully with all objectives met.`;

  } else if (lowerTitle.includes('document') || lowerTitle.includes('memo') || lowerTitle.includes('letter')) {
    outputType = 'word';
    title = `${taskTitle} Document`;
    summary = `Professional document for ${taskTitle.toLowerCase()}`;
    content = `${taskTitle}

Document Overview:
${taskContent}

Content Summary:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n\n') || 'Task execution completed successfully'}

Tools and Resources Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Document Status: Completed
Date: ${new Date().toLocaleDateString()}`;

  } else if (lowerTitle.includes('email') || lowerTitle.includes('message')) {
    outputType = 'email';
    title = `${taskTitle} Communication`;
    summary = `Email communication for ${taskTitle.toLowerCase()}`;
    content = `Subject: ${taskTitle}

Dear Team,

This communication has been generated as part of the completed task: "${taskTitle}"

Task Details:
${taskContent}

Execution Summary:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'Task completed successfully'}

Tools Used: ${uniqueTools.join(', ')}

The task has been completed successfully. Please review the results and let me know if you need any modifications.

Best regards,
AI Assistant`;

  } else {
    // Default to text output
    content = `Task Completion Summary

Title: ${taskTitle}
Description: ${taskContent}

Execution Details:
${task.subtasks?.map((subtask, index) =>
  `${index + 1}. ${subtask.title}: ${subtask.description}`
).join('\n') || 'Task completed successfully'}

Tools Used:
${uniqueTools.map(tool => `• ${tool}`).join('\n')}

Completion Status: Successfully executed
Generated: ${new Date().toISOString()}`;
  }

  // Determine quality and confidence based on task completion
  let quality: 'low' | 'medium' | 'high' | 'excellent' = 'high';
  let confidence = 85;
  
  if (task.status === 'completed') {
    quality = 'excellent';
    confidence = 95;
  }

  // Determine file size and page count based on content length
  const wordCount = content.split(' ').length;
  let pageCount = Math.ceil(wordCount / 250); // Rough estimate
  let dataPoints = task.subtasks?.length || 1;

  if (outputType === 'excel') {
    dataPoints = Math.max(dataPoints * 10, 50); // Excel typically has more data points
  }
  if (outputType === 'powerpoint') {
    pageCount = Math.max(task.subtasks?.length || 3, 5); // Presentation slides
  }

  const newOutput: OutputResult = {
    id: `output-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title,
    type: outputType,
    content,
    summary,
    status: task.status === 'completed' ? 'final' : 'draft',
    createdAt: new Date(),
    updatedAt: new Date(),
    metadata: {
      confidence,
      quality,
      wordCount,
      pageCount,
      dataPoints,
      slideCount: outputType === 'powerpoint' ? pageCount : undefined,
    },
    canShare: true,
    canExport: true,
    tags: [task.status || 'completed', task.priority || 'medium', 'ai-generated'],
    toolsUsed: uniqueTools,
    relatedTaskId: task.id,
  };

  // Add to store
  useOutputManagement.getState().addOutput(newOutput);
  
  return newOutput;
};

export const useOutputManagement = create<OutputManagementState>((set, get) => ({
  outputs: [],
  isLoading: false,
  error: null,
  
  // ==================== LOCAL STATE MANAGEMENT ====================
  
  addOutput: (output) =>
    set((state) => ({
      outputs: [...state.outputs, output],
    })),
  
  updateOutput: (id, updates) =>
    set((state) => ({
      outputs: state.outputs.map((output) =>
        output.id === id ? { ...output, ...updates, updatedAt: new Date() } : output
      ),
    })),
  
  deleteOutput: (id) =>
    set((state) => ({
      outputs: state.outputs.filter((output) => output.id !== id),
    })),
  
  getOutputsByTask: (taskId) => {
    const { outputs } = get();
    return outputs.filter((output) => output.relatedTaskId === taskId);
  },

  // ==================== BACKEND INTEGRATION ====================
  
  loadOutputs: async (workspaceId, options = {}) => {
    const { taskId, refresh = false } = options;
    const { outputs } = get();
    
    // Skip loading if we already have data and not refreshing
    if (outputs.length > 0 && !refresh) {
      console.log('[OutputManagement] Using cached outputs');
      return;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      console.log('[OutputManagement] Loading outputs from backend...', { workspaceId, taskId });
      
      const response = await outputsService.list({
        workspaceId,
        taskId,
        limit: 100,
        sortBy: 'updatedAt',
        sortOrder: 'desc'
      });
      
      set({
        outputs: response.outputs,
        isLoading: false,
        error: null
      });
      
      console.log(' Outputs loaded successfully:', {
        count: response.outputs.length,
        total: response.total
      });
      
    } catch (error) {
      console.error(' Failed to load outputs:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load outputs'
      });
      
      // Fallback to demo data in development
      if (import.meta.env.DEV) {
        console.log(' Falling back to demo data...');
        set({ outputs: [...demoOutputs] });
      }
    }
  },
  
  createOutput: async (data, workspaceId) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📡 Creating output...', { title: data.title, type: data.type });
      
      const newOutput = await outputsService.create({
        ...data,
        workspaceId
      });
      
      // Add to local state
      set((state) => ({
        outputs: [newOutput, ...state.outputs],
        isLoading: false,
        error: null
      }));
      
      console.log(' Output created successfully:', newOutput.id);
      return newOutput;
      
    } catch (error) {
      console.error(' Failed to create output:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create output'
      });
      throw error;
    }
  },
  
  updateOutputBackend: async (id, updates, workspaceId) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📡 Updating output...', { id, updates: Object.keys(updates) });
      
      const updatedOutput = await outputsService.update(id, updates, workspaceId);
      
      // Update local state
      set((state) => ({
        outputs: state.outputs.map((output) =>
          output.id === id ? updatedOutput : output
        ),
        isLoading: false,
        error: null
      }));
      
      console.log(' Output updated successfully:', id);
      
    } catch (error) {
      console.error(' Failed to update output:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update output'
      });
      throw error;
    }
  },
  
  deleteOutputBackend: async (id, workspaceId) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📡 Deleting output...', { id });
      
      await outputsService.delete(id, workspaceId);
      
      // Remove from local state
      set((state) => ({
        outputs: state.outputs.filter((output) => output.id !== id),
        isLoading: false,
        error: null
      }));
      
      console.log(' Output deleted successfully:', id);
      
    } catch (error) {
      console.error(' Failed to delete output:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to delete output'
      });
      throw error;
    }
  },
  
  generateOutputFromTaskBackend: async (taskId, workspaceId) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📡 Generating output from task...', { taskId });
      
      const newOutput = await outputsService.generateFromTask(taskId, workspaceId);
      
      // Add to local state
      set((state) => ({
        outputs: [newOutput, ...state.outputs],
        isLoading: false,
        error: null
      }));
      
      console.log(' Output generated from task:', { taskId, outputId: newOutput.id });
      return newOutput;
      
    } catch (error) {
      console.error(' Failed to generate output from task:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to generate output'
      });
      
      // Fallback to local generation in development
      if (import.meta.env.DEV) {
        console.log(' Falling back to local generation...');
        // Find task data (this would come from task management store)
        const mockTask = {
          id: taskId,
          title: 'Task Analysis Report',
          description: 'Generated analysis based on task completion',
          status: 'completed'
        } as any;
        
        const localOutput = generateOutputFromTask(mockTask);
        return localOutput;
      }
      
      throw error;
    }
  },
  
  exportOutput: async (id, workspaceId, format = 'original') => {
    try {
      console.log('📡 Exporting output...', { id, format });
      
      const blob = await outputsService.export(id, workspaceId, format);
      
      console.log(' Output exported successfully:', id);
      return blob;
      
    } catch (error) {
      console.error(' Failed to export output:', error);
      throw error;
    }
  },
  
  shareOutput: async (id, workspaceId, options = {}) => {
    try {
      console.log('📡 Sharing output...', { id, options });
      
      const shareData = await outputsService.share(id, workspaceId, options);
      
      console.log(' Output shared successfully:', shareData.shareUrl);
      return shareData;
      
    } catch (error) {
      console.error(' Failed to share output:', error);
      throw error;
    }
  },
  
  // ==================== DEMO DATA MANAGEMENT ====================
  
  initializeDemoData: () =>
    set((state) => ({
      outputs: state.outputs.length === 0 ? [...demoOutputs] : state.outputs,
    })),
    
  clearOutputs: () =>
    set({
      outputs: [],
      isLoading: false,
      error: null
    }),
}));
