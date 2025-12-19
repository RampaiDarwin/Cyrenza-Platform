import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp,
  Activity,
  Zap,
  FileText,
  ArrowUpRight,
  RefreshCw,
  MoreHorizontal,
  Bell
} from 'lucide-react';
import { TaskCarousel } from './TaskCarousel';
import { Tooltip } from '@/components/ui/tooltip';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import { APIGatewayTest } from '@/components/APIGatewayTest';

export const WorkspaceHome: React.FC = () => {
  const { user } = useAuthStore();
  
  // Dynamic welcome message with variety - Always greetings, never "goodnight"
  // Use useState with function initializer to set greeting only once on mount
  const [welcomeMessage] = useState(() => {
    const hour = new Date().getHours();
    const userName = user?.name?.split(' ')[0] || 'there'; // Get first name or fallback
    
    // Array of greeting variations for each time period
    const morningGreetings = [
      `Good morning, ${userName}`,
      `Morning, ${userName}`,
      `Hello, ${userName}`,
      `Hey there, ${userName}`,
      `Welcome back, ${userName}`
    ];
    
    const afternoonGreetings = [
      `Good afternoon, ${userName}`,
      `Afternoon, ${userName}`,
      `Hello, ${userName}`,
      `Hey, ${userName}`,
      `Welcome, ${userName}`
    ];
    
    const eveningGreetings = [
      `Good evening, ${userName}`,
      `Evening, ${userName}`,
      `Hello, ${userName}`,
      `Hey, ${userName}`,
      `Welcome back, ${userName}`
    ];
    
    const lateGreetings = [
      `Hello, ${userName}`,
      `Hey there, ${userName}`,
      `Welcome, ${userName}`,
      `Hi, ${userName}`,
      `Greetings, ${userName}`
    ];
    
    // Select random greeting based on time of day
    let greetings;
    if (hour < 12) {
      greetings = morningGreetings;
    } else if (hour < 17) {
      greetings = afternoonGreetings;
    } else if (hour < 21) {
      greetings = eveningGreetings;
    } else {
      greetings = lateGreetings;
    }
    
    // Return random greeting from the appropriate array
    return greetings[Math.floor(Math.random() * greetings.length)];
  });

  // Real business tasks for demo - using our comprehensive business tasks including consulting and industry-specific work
  const recentTasks = [
    {
      id: 'task-1',
      title: 'Q1 2025 SaaS Market Competitive Analysis',
      description: 'Comprehensive analysis of AI automation competitors, pricing strategies, market positioning, and opportunity gaps for Cyrenza Platform expansion',
      status: 'completed' as const,
      priority: 'high' as const,
      progress: 100,
      aiEmployee: 'strategic-analyst',
      createdAt: '2025-08-08T09:00:00Z',
      tags: ['market research', 'competitive analysis'],
      toolsUsed: ['google-sheets', 'google-docs', 'notion'],
      originalPrompt: 'Create a comprehensive competitive analysis for Q1 2025 SaaS market, focusing on AI automation competitors, their pricing strategies, market positioning, and identify opportunity gaps for Cyrenza Platform expansion'
    },
    {
      id: 'sales-forecast-h2',
      title: 'H2 2024 Sales Territory Optimization & Revenue Forecasting',
      description: 'Data-driven analysis of sales territories, rep performance optimization, and revenue projections with seasonal adjustments for subscription growth',
      status: 'in-progress' as const,
      priority: 'high' as const,
      progress: 75,
      aiEmployee: 'sales-analyst',
      createdAt: '2025-08-08T10:30:00Z',
      tags: ['sales', 'forecasting', 'territory management'],
      toolsUsed: ['salesforce', 'tableau', 'excel'],
      originalPrompt: 'Analyze our H2 2024 sales territories for optimization opportunities, create territory-specific revenue forecasting models with seasonal adjustments, and provide recommendations for subscription growth strategies'
    },
    {
      id: 'customer-health-analysis',
      title: 'Enterprise Customer Health Scoring & Churn Prevention Strategy',
      description: 'Predictive analytics model for customer health scoring, early churn detection, and personalized retention strategies for enterprise accounts',
      status: 'in-progress' as const,
      priority: 'medium' as const,
      progress: 60,
      aiEmployee: 'customer-success-analyst',
      createdAt: '2025-08-08T11:45:00Z',
      tags: ['innovation strategy', 'predictive analytics', 'technology trends'],
      toolsUsed: ['hubspot', 'mixpanel', 'google-analytics'],
      originalPrompt: 'Develop a comprehensive customer health scoring system using engagement metrics, usage patterns, and support ticket analysis to predict churn risk and create personalized retention strategies for our enterprise accounts'
    },
    {
      id: 'product-roadmap-q4',
      title: 'Q4 Product Roadmap Prioritization & Feature Impact Analysis',
      description: 'Strategic product roadmap analysis with user feedback integration, market demand assessment, and ROI projections for feature development',
      status: 'pending' as const,
      priority: 'medium' as const,
      progress: 25,
      aiEmployee: 'product-strategist',
      createdAt: '2025-08-08T14:20:00Z',
      tags: ['product strategy', 'roadmap', 'user feedback'],
      toolsUsed: ['productboard', 'amplitude', 'figma'],
      originalPrompt: 'Analyze user feedback, market demand, and technical feasibility to prioritize Q4 product roadmap features with detailed ROI projections and development timeline recommendations'
    },
    {
      id: 'compliance-audit-soc2',
      title: 'SOC 2 Type II Compliance Audit Preparation & Documentation',
      description: 'Comprehensive SOC 2 compliance preparation including control documentation, evidence collection, and audit readiness assessment',
      status: 'completed' as const,
      priority: 'high' as const,
      progress: 100,
      aiEmployee: 'compliance-specialist',
      createdAt: '2025-08-08T16:00:00Z',
      tags: ['compliance', 'security', 'audit'],
      toolsUsed: ['vanta', 'notion', 'google-drive'],
      originalPrompt: 'Prepare comprehensive SOC 2 Type II compliance documentation, organize all security controls evidence, create audit-ready documentation packages, and assess current compliance gaps with remediation recommendations'
    },
    {
      id: 'hr-talent-acquisition',
      title: 'Tech Talent Acquisition Strategy & Diversity Hiring Analysis',
      description: 'Strategic hiring plan for engineering and product roles with diversity metrics, compensation benchmarking, and talent pipeline development',
      status: 'in-progress' as const,
      priority: 'medium' as const,
      progress: 40,
      aiEmployee: 'hr-strategist',
      createdAt: '2025-08-08T13:15:00Z',
      tags: ['hr', 'talent acquisition', 'diversity'],
      toolsUsed: ['greenhouse', 'linkedin', 'glassdoor'],
      originalPrompt: 'Develop a comprehensive tech talent acquisition strategy focusing on engineering and product roles, including diversity hiring metrics, competitive compensation analysis, and sustainable talent pipeline development'
    },
    {
      id: 'financial-scenario-modeling',
      title: 'Multi-Scenario Financial Planning & Cash Flow Optimization',
      description: 'Advanced financial modeling with multiple growth scenarios, cash flow optimization strategies, and investment prioritization analysis',
      status: 'pending' as const,
      priority: 'high' as const,
      progress: 15,
      aiEmployee: 'financial-analyst',
      createdAt: '2025-08-08T15:30:00Z',
      tags: ['finance', 'modeling', 'cash flow'],
      toolsUsed: ['quickbooks', 'excel', 'tableau'],
      originalPrompt: 'Create comprehensive financial scenarios for different growth trajectories, optimize cash flow management strategies, and provide investment prioritization recommendations with risk assessment analysis'
    }
  ];

  // Task counting for overview
  const upcomingTasks = recentTasks.filter(task => task.status === 'pending').length;
  const inProgressTasks = recentTasks.filter(task => task.status === 'in-progress').length;
  const completedTasks = recentTasks.filter(task => task.status === 'completed').length;

  // Analytics data for dashboard
  const activityData = [
    { id: 1, type: 'task_completed', title: 'SOC 2 Compliance Audit completed', time: '2 hours ago', employee: 'Compliance Specialist' },
    { id: 2, type: 'integration', title: 'Salesforce integration activated', time: '4 hours ago', employee: 'Sales Analyst' },
    { id: 3, type: 'file_upload', title: 'Q4 Financial Models uploaded', time: '6 hours ago', employee: 'Financial Analyst' },
    { id: 4, type: 'task_completed', title: 'Market Analysis Report completed', time: '1 day ago', employee: 'Strategic Analyst' },
    { id: 5, type: 'integration', title: 'HubSpot sync completed', time: '1 day ago', employee: 'Innovation Strategy Analyst' }
  ];

  const suggestions = [
    { id: 1, title: 'Automate customer health scoring', description: 'Set up automated health score updates using HubSpot data', impact: 'high' },
    { id: 2, title: 'Schedule weekly sales reports', description: 'Create recurring Salesforce reporting automation', impact: 'medium' },
    { id: 3, title: 'Optimize task priorities', description: 'AI-powered task prioritization based on business impact', impact: 'high' },
    { id: 4, title: 'Streamline compliance workflows', description: 'Automate SOC 2 evidence collection processes', impact: 'medium' }
  ];

  // Helper functions for styling
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="w-full">
        <div className="w-full space-y-6">
          
          {/* Dynamic Welcome Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-5xl mx-auto text-center"
          >
            <h1 className="text-3xl font-normal tracking-tighter text-black mb-1">
              {welcomeMessage}
            </h1>
            <p className="text-body-medium text-secondary-content">
              Ready to get things done? Let's make today productive.
            </p>
          </motion.div>
          
          {/* AI Chat Component - Closer spacing */}
          <div className="max-w-5xl mx-auto -mt-4">
            <AnimatedAIChat />
          </div>

          {/* Key Metrics */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="max-w-5xl mx-auto space-y-2"
          >
            <h2 className="text-sm font-semibold text-gray-900">Key Metrics</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {/* Tasks Completed */}
              <div className="bg-gray-50 rounded-md p-2 border border-gray-200 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <div className="p-1.5 bg-gray-200 rounded-md">
                    <Activity className="h-3 w-3 text-gray-700" />
                  </div>
                  <span className="text-gray-800 text-xs font-medium flex items-center gap-1">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    +12%
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-0.5">248</h3>
                <p className="text-xs text-gray-600">Tasks Completed</p>
              </div>

              {/* Active Integrations */}
              <div className="bg-gray-50 rounded-md p-2 border border-gray-200 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <div className="p-1.5 bg-gray-200 rounded-md">
                    <Zap className="h-3 w-3 text-gray-700" />
                  </div>
                  <span className="text-gray-800 text-xs font-medium flex items-center gap-1">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    +8%
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-0.5">12</h3>
                <p className="text-xs text-gray-600">Active Integrations</p>
              </div>

              {/* Documents Managed */}
              <div className="bg-gray-50 rounded-md p-2 border border-gray-200 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <div className="p-1.5 bg-gray-200 rounded-md">
                    <FileText className="h-3 w-3 text-gray-700" />
                  </div>
                  <span className="text-gray-800 text-xs font-medium flex items-center gap-1">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    +24%
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-0.5">1,847</h3>
                <p className="text-xs text-gray-600">Documents Managed</p>
              </div>

              {/* Efficiency Score */}
              <div className="bg-gray-50 rounded-md p-2 border border-gray-200 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <div className="p-1.5 bg-gray-200 rounded-md">
                    <TrendingUp className="h-3 w-3 text-gray-700" />
                  </div>
                  <span className="text-gray-800 text-xs font-medium flex items-center gap-1">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    +18%
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-0.5">94%</h3>
                <p className="text-xs text-gray-600">Efficiency Score</p>
              </div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-5xl mx-auto space-y-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Recent Activity</h2>
              <button className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1">
                <RefreshCw className="h-2.5 w-2.5" />
                Refresh
              </button>
            </div>
            
            <div className="bg-gray-50 rounded-md p-2 border border-gray-200">
              <div className="space-y-2">
                {activityData.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-2">
                    <div className="flex-shrink-0 w-1.5 h-1.5 bg-gray-600 rounded-full mt-1.5"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{activity.title}</p>
                      <p className="text-xs text-gray-600">{activity.employee} • {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Recent Tasks Carousel */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="max-w-5xl mx-auto"
          >
            <TaskCarousel tasks={recentTasks} />
          </motion.div>

          {/* Active Tasks Overview */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-5xl mx-auto space-y-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Active Tasks</h2>
              <button className="text-xs text-gray-500 hover:text-gray-700">View All</button>
            </div>
            
            <div className="bg-gray-50 rounded-md p-2 border border-gray-200">
              <div className="space-y-1.5">
                {recentTasks.filter(task => task.status === 'in-progress').slice(0, 2).map((task) => (
                  <div key={task.id} className="flex items-center justify-between bg-white rounded-md p-2 border border-gray-200">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex-shrink-0 w-1.5 h-1.5 bg-gray-600 rounded-full"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-900 truncate">{task.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-xs px-1.5 py-0.5 rounded-md ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <span className="text-xs text-gray-600">{task.progress}% complete</span>
                        </div>
                      </div>
                    </div>
                    <button className="flex-shrink-0 p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal className="h-3 w-3 text-gray-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* AI Suggestions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="max-w-5xl mx-auto space-y-2"
          >
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-gray-900">AI Suggestions</h2>
              <div className="flex items-center gap-1 px-2 py-0.5 bg-gray-200 rounded-md">
                <Bell className="h-2.5 w-2.5 text-gray-700" />
                <span className="text-xs font-medium text-gray-700">2 new</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {suggestions.slice(0, 2).map((suggestion) => (
                <div key={suggestion.id} className="bg-gray-50 rounded-md p-2 border border-gray-200">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-xs font-medium text-gray-900">{suggestion.title}</h3>
                    <span className={`text-xs px-1.5 py-0.5 rounded-md ${suggestion.impact === 'high' ? 'bg-gray-800 text-white' : 'bg-gray-300 text-gray-800'}`}>
                      {suggestion.impact}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1.5">{suggestion.description}</p>
                  <button className="text-xs bg-gray-900 text-white px-2 py-1 rounded hover:bg-gray-800 transition-colors">
                    Implement
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Tasks Overview & Performance Combined */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-5xl mx-auto space-y-2"
          >
            <h2 className="text-sm font-semibold text-gray-900">Overview</h2>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {/* Tasks Overview */}
              <Tooltip content="Pending tasks" size="sm">
                <div className="bg-gray-50 rounded-md p-2 border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-4 h-4 bg-gray-200 rounded-md flex items-center justify-center">
                      <Clock className="w-2.5 h-2.5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 text-xs">Upcoming</h3>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">{upcomingTasks}</div>
                </div>
              </Tooltip>

              <Tooltip content="Active tasks" size="sm">
                <div className="bg-gray-50 rounded-md p-2 border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-4 h-4 bg-gray-200 rounded-md flex items-center justify-center">
                      <AlertCircle className="w-2.5 h-2.5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 text-xs">Active</h3>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">{inProgressTasks}</div>
                </div>
              </Tooltip>

              <Tooltip content="Completed tasks" size="sm">
                <div className="bg-gray-50 rounded-md p-2 border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-4 h-4 bg-gray-200 rounded-md flex items-center justify-center">
                      <CheckCircle2 className="w-2.5 h-2.5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 text-xs">Done</h3>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">{completedTasks}</div>
                </div>
              </Tooltip>

              {/* Performance Indicators */}
              <div className="bg-gray-50 rounded-md p-2 border border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Success</span>
                  <div className="w-1.5 h-1.5 bg-gray-600 rounded-full"></div>
                </div>
                <div className="text-sm font-bold text-gray-900">96.7%</div>
              </div>

              <div className="bg-gray-50 rounded-md p-2 border border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Avg. Time</span>
                  <div className="w-1.5 h-1.5 bg-gray-600 rounded-full"></div>
                </div>
                <div className="text-sm font-bold text-gray-900">2.3d</div>
              </div>

              <div className="bg-gray-50 rounded-md p-2 border border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Growth</span>
                  <div className="w-1.5 h-1.5 bg-gray-600 rounded-full"></div>
                </div>
                <div className="text-sm font-bold text-gray-900">+24%</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* API Gateway Test Section */}
      <div className="mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">API Gateway Status</h2>
          </div>
          <APIGatewayTest />
        </motion.div>
      </div>
    </div>
  );
};
