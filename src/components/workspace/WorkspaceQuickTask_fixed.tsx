import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import { TaskCarousel } from './TaskCarousel';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { WorkspaceHeader } from './WorkspaceHeader';
import { useWorkspace } from '@/store/workspace';

export const WorkspaceQuickTask: React.FC = () => {
  const { showTaskView, activeTaskId } = useWorkspace();
  
  // Recent tasks data - same as home page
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
    }
  ];

  return (
    <div className="h-full bg-gray-50 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
      <div className="min-h-full bg-white rounded-lg shadow-sm border border-gray-200 m-4">
        {/* Workspace Header */}
        <WorkspaceHeader 
          title="Run Task" 
          subtitle="Start a new task or delegate work to your AI employees"
          showQuickActions={true}
        />
        
        <div className="min-h-full flex flex-col">
        
        {showTaskView && activeTaskId ? (
          /* Task Execution View */
          <div className="p-6 flex flex-col min-h-full">
            {/* TaskViewPanel takes most of the space */}
            <div className="flex-1 min-h-0 mb-6">
              <TaskViewPanel />
            </div>
            
            {/* Animated Chat at Bottom */}
            <motion.div 
              className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-2xl mx-auto">
                <div className="mb-2">
                  <h3 className="text-sm font-medium text-gray-700">Continue conversation or start new task</h3>
                </div>
                <AnimatedAIChat compact={true} />
              </div>
            </motion.div>
          </div>
        ) : (
          /* Default Run Task View */
          <div className="p-6 flex flex-col min-h-full">
            {/* Header */}
            <motion.div
              className="text-center mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Run Task</h1>
              <p className="text-gray-600">Start a new task or delegate work to your AI employees</p>
            </motion.div>

            {/* Animated Chat Interface - Centered */}
            <motion.div 
              className="flex justify-center items-center mb-8 flex-grow"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="w-full max-w-2xl">
                <AnimatedAIChat />
              </div>
            </motion.div>

            {/* Recent Tasks Section */}
            <motion.div 
              className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Tasks</h2>
              <TaskCarousel tasks={recentTasks} />
            </motion.div>
          </div>
        )}
        
        </div>
      </div>
    </div>
  );
};
