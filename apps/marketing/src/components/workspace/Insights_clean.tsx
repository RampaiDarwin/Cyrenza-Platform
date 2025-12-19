import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Lightbulb,
  Calendar,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock data for insights
const sampleInsights = [
  {
    id: '1',
    title: 'Productivity Trend',
    description: 'Team productivity has increased by 23% this week compared to last week',
    type: 'insight',
    status: 'active',
    priority: 'high',
    aiEmployee: 'Aria Analytics',
    createdAt: '2024-01-15T10:30:00Z',
    preview: {
      type: 'metric',
      value: '+23%',
      trend: 'up'
    }
  },
  {
    id: '2',
    title: 'Resource Optimization',
    description: 'Consider redistributing tasks to optimize team capacity utilization',
    type: 'recommendation',
    status: 'pending',
    priority: 'medium',
    aiEmployee: 'Nova Optimizer',
    createdAt: '2024-01-14T14:20:00Z',
    preview: {
      type: 'suggestion',
      value: 'Optimize'
    }
  },
  {
    id: '3',
    title: 'Weekly Performance',
    description: 'Comprehensive analysis of weekly performance metrics and trends',
    type: 'result',
    status: 'completed',
    priority: 'low',
    aiEmployee: 'Data Analyst AI',
    createdAt: '2024-01-13T09:15:00Z',
    preview: {
      type: 'chart',
      value: '92%'
    }
  }
];

const Insights: React.FC = () => {
  const [insights] = useState(sampleInsights);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  // Filter insights based on active filter
  const filteredInsights = insights.filter(insight => {
    if (activeFilter === 'all') return true;
    return insight.type === activeFilter;
  });

  // Helper functions for styling
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-normal tracking-tighter text-gray-900">
              Insights
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              AI-powered analytics and recommendations for your workspace
            </p>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mt-4">
          {['all', 'finding', 'recommendation', 'report', 'alert', 'prediction', 'anomaly'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                activeFilter === filter
                  ? "bg-blue-100 text-blue-700 border border-blue-200"
                  : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
              )}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Insights Grid */}
      <div className="flex-1">
        {filteredInsights.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg md:text-xl font-normal tracking-tighter text-gray-900 mb-2">
              No insights found
            </h3>
            <p className="text-sm text-gray-600 max-w-sm">
              Create your first task to generate insights and recommendations
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 justify-items-center">
            {filteredInsights.map((insight, index) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="group/animated-card relative w-full max-w-[356px] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 dark:border-zinc-900 dark:bg-black">
                  
                  {/* Visual Preview - Top Section */}
                  <div className="h-[180px] w-full overflow-hidden">
                    {insight.preview.type === 'metric' && (
                      <div className={`h-full w-full flex flex-col justify-center items-center relative ${
                        insight.type === 'insight' 
                          ? 'bg-gradient-to-br from-purple-50 to-purple-100'
                          : insight.type === 'result'
                          ? 'bg-gradient-to-br from-blue-50 to-blue-100'
                          : 'bg-gradient-to-br from-green-50 to-green-100'
                      }`}>
                        {/* Type Badge */}
                        <div className="absolute top-3 right-3">
                          <div className="flex shrink-0 items-center rounded-full border border-zinc-200 bg-white/25 px-2 py-1 backdrop-blur-sm dark:border-zinc-800 dark:bg-black/25">
                            <span className="text-xs font-normal tracking-tighter text-black dark:text-white">
                              {insight.type.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Main Metric Display */}
                        <div className="text-center">
                          <div className="text-2xl font-normal tracking-tighter text-black dark:text-white mb-1">
                            {insight.preview.value}
                          </div>
                          {insight.preview.trend && (
                            <div className={`text-sm font-normal tracking-tighter ${
                              insight.preview.trend === 'up' ? 'text-green-600' :
                              insight.preview.trend === 'down' ? 'text-red-600' :
                              'text-gray-600'
                            }`}>
                              {insight.preview.trend === 'up' ? '↗' : insight.preview.trend === 'down' ? '↘' : '→'} Trending {insight.preview.trend}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {insight.preview.type === 'chart' && (
                      <div className={`h-full w-full flex flex-col justify-center items-center relative ${
                        insight.type === 'insight'
                          ? 'bg-gradient-to-br from-purple-50 to-purple-100'
                          : 'bg-gradient-to-br from-green-50 to-green-100'
                      }`}>
                        {/* Type Badge */}
                        <div className="absolute top-3 right-3">
                          <div className="flex shrink-0 items-center rounded-full border border-zinc-200 bg-white/25 px-2 py-1 backdrop-blur-sm dark:border-zinc-800 dark:bg-black/25">
                            <span className="text-xs font-medium text-black dark:text-white">
                              {insight.type.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Chart Icon and Value */}
                        <div className="text-center">
                          <BarChart3 className={`w-8 h-8 mx-auto mb-2 ${
                            insight.type === 'insight' ? 'text-purple-600' :
                            'text-green-600'
                          }`} />
                          {insight.preview.value && (
                            <div className="text-xl font-normal tracking-tighter text-black dark:text-white">
                              {insight.preview.value}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {insight.preview.type === 'suggestion' && (
                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 h-full w-full flex flex-col justify-center items-center relative">
                        {/* Type Badge */}
                        <div className="absolute top-3 right-3">
                          <div className="flex shrink-0 items-center rounded-full border border-zinc-200 bg-white/25 px-2 py-1 backdrop-blur-sm dark:border-zinc-800 dark:bg-black/25">
                            <span className="text-xs font-normal tracking-tighter text-black dark:text-white">
                              RECOMMENDATION
                            </span>
                          </div>
                        </div>
                        
                        {/* Suggestion Icon and Value */}
                        <div className="text-center">
                          <Lightbulb className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                          <div className="text-xl font-normal tracking-tighter text-black dark:text-white">
                            {insight.preview.value || 'Action Required'}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Fallback for other types */}
                    {!['metric', 'chart', 'suggestion'].includes(insight.preview.type) && (
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 h-full w-full flex flex-col justify-center items-center relative">
                        {/* Type Badge */}
                        <div className="absolute top-3 right-3">
                          <div className="flex shrink-0 items-center rounded-full border border-zinc-200 bg-white/25 px-2 py-1 backdrop-blur-sm dark:border-zinc-800 dark:bg-black/25">
                            <span className="text-xs font-medium text-black dark:text-white">
                              {insight.type.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Default Content */}
                        <div className="text-center">
                          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-2">
                            <div className="w-4 h-4 bg-gray-500 rounded-full" />
                          </div>
                          {insight.preview.value && (
                            <div className="text-xl font-normal tracking-tighter text-black dark:text-white">
                              {insight.preview.value}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content Section - Bottom Section */}
                  <div className="flex flex-col space-y-1.5 border-t border-zinc-200 p-4 dark:border-zinc-900">
                    {/* Title */}
                    <h3 className="text-lg font-normal leading-none tracking-tighter text-black dark:text-white line-clamp-2">
                      {insight.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-sm font-normal tracking-tighter text-neutral-500 dark:text-neutral-400 line-clamp-2">
                      {insight.description}
                    </p>

                    {/* Status and Priority */}
                    <div className="flex items-center justify-between pt-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-normal tracking-tighter ${getStatusColor(insight.status)}`}>
                        {insight.status.replace('-', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded font-normal tracking-tighter ${getPriorityColor(insight.priority)}`}>
                        {insight.priority}
                      </span>
                    </div>

                    {/* AI Employee and Date */}
                    <div className="flex items-center justify-between text-xs font-normal tracking-tighter text-neutral-500 dark:text-neutral-400 pt-1">
                      {insight.aiEmployee && (
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span className="font-normal tracking-tighter">{insight.aiEmployee}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span className="font-normal tracking-tighter">{formatDate(insight.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Insights;
