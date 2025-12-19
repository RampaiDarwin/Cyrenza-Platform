import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Play
} from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';

export const TaskExecution: React.FC = () => {
  
  // Recent tasks data - using business tasks for demo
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
      title: 'H2 2025 Revenue Forecasting & Pipeline Analysis',
      description: 'Advanced sales forecasting model with predictive analytics, territory optimization, and quota recommendations based on current pipeline data',
      status: 'in-progress' as const,
      priority: 'high' as const,
      progress: 75,
      aiEmployee: 'data-analyst',
      createdAt: '2025-08-07T10:00:00Z',
      tags: ['sales analytics', 'forecasting', 'revenue operations'],
      toolsUsed: ['google-sheets', 'google-calendar', 'slack', 'zapier'],
      originalPrompt: 'Build an advanced sales forecasting model for H2 2025 with predictive analytics, territory optimization, and quota recommendations based on our current pipeline data'
    },
    {
      id: 'customer-health-analysis',
      title: 'Enterprise Customer Health Score & Churn Prevention',
      description: 'ML-powered customer health analysis identifying at-risk accounts, expansion opportunities, and automated intervention recommendations',
      status: 'completed' as const,
      priority: 'high' as const,
      progress: 100,
      aiEmployee: 'data-analyst',
      createdAt: '2025-08-06T11:00:00Z',
      tags: ['customer analytics', 'churn prevention', 'machine learning'],
      toolsUsed: ['google-sheets', 'google-drive', 'slack'],
      originalPrompt: 'Create an ML-powered customer health analysis to identify at-risk accounts, expansion opportunities, and automated intervention recommendations for our enterprise customers'
    },
    {
      id: 'product-roadmap-q4',
      title: 'AI Platform Feature Prioritization & Roadmap',
      description: 'Data-driven product roadmap analysis combining user feedback, usage analytics, and market demand to prioritize Q4 feature development',
      status: 'pending' as const,
      priority: 'high' as const,
      progress: 0,
      aiEmployee: 'innovation-specialist',
      createdAt: '2025-08-09T08:30:00Z',
      tags: ['product strategy', 'roadmap planning', 'feature prioritization'],
      toolsUsed: ['notion', 'google-docs', 'slack'],
      originalPrompt: 'Analyze our AI platform features and create a data-driven roadmap for Q4 development, combining user feedback, usage analytics, and market demand to prioritize features'
    },
    {
      id: 'compliance-audit-soc2',
      title: 'SOC 2 Type II Compliance Gap Analysis',
      description: 'Comprehensive security and compliance audit identifying gaps, remediation plans, and implementation timeline for SOC 2 Type II certification',
      status: 'in-progress' as const,
      priority: 'high' as const,
      progress: 60,
      aiEmployee: 'operations-manager',
      createdAt: '2025-08-05T14:00:00Z',
      tags: ['compliance', 'security audit', 'SOC 2'],
      toolsUsed: ['google-docs', 'google-drive', 'slack', 'notion'],
      originalPrompt: 'Conduct a comprehensive SOC 2 Type II compliance gap analysis, identify security gaps, create remediation plans, and provide an implementation timeline for certification'
    },
    {
      id: 'hr-talent-acquisition',
      title: 'Senior Engineering Talent Acquisition Strategy',
      description: 'Comprehensive hiring strategy for scaling engineering team including sourcing channels, compensation benchmarks, and interview process optimization',
      status: 'completed' as const,
      priority: 'medium' as const,
      progress: 100,
      aiEmployee: 'strategic-analyst',
      createdAt: '2025-08-04T09:30:00Z',
      tags: ['talent acquisition', 'hiring strategy', 'engineering'],
      toolsUsed: ['google-sheets', 'gmail', 'google-calendar', 'slack'],
      originalPrompt: 'Create a comprehensive hiring strategy for scaling our engineering team, including sourcing channels, compensation benchmarks, and interview process optimization for senior engineering roles'
    }
  ];

  return (
    <div className="h-full bg-gray-50 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
      <div className="h-full bg-white rounded-lg shadow-sm border border-gray-200 mt-8 mx-4 mb-4">
        <div className="h-full flex flex-col p-6">
          
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
                <Play className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-normal tracking-tighter text-gray-900">Task Execution</h1>
            </div>
            <p className="text-sm font-normal tracking-tighter text-gray-600">
              Monitor your AI employees as they work on tasks and view execution progress
            </p>
          </motion.div>

          {/* Middle Section - Recent Tasks Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1 mb-8"
          >
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Recent Task Executions</h2>
              <p className="text-sm text-gray-600">Click on any task to view execution details or rerun</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentTasks.slice(0, 9).map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-gray-50 rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  {/* Task Status Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      task.status === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                      task.status === 'in-progress' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      'bg-yellow-100 text-yellow-800 border border-yellow-200'
                    }`}>
                      {task.status.replace('-', ' ')}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {task.priority}
                    </span>
                  </div>

                  {/* Task Content */}
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2">{task.title}</h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed mb-3">{task.description}</p>
                  </div>

                  {/* AI Employee */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-4 h-4 bg-gray-900 rounded flex items-center justify-center">
                      <span className="text-xs font-medium text-white">Cy</span>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">{task.aiEmployee}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-500">Progress</span>
                      <span className="text-xs font-medium text-gray-900">{task.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-gray-900 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {task.tags.slice(0, 2).map((tag, tagIndex) => (
                      <span key={tagIndex} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        {tag}
                      </span>
                    ))}
                    {task.tags.length > 2 && (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        +{task.tags.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>2 days ago</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Updated</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Bottom Section - Animated AI Chat */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-50 rounded-lg p-4 border border-gray-200"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Start New Task Execution</h3>
              <p className="text-sm text-gray-600">Describe what you want your AI employees to work on</p>
            </div>
            
            <AnimatedAIChat 
              compact={true}
            />
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default TaskExecution;
