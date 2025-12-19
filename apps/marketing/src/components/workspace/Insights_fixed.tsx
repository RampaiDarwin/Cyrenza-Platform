import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Filter,
  Calendar,
  User,
  Download,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface InsightItem {
  id: string;
  title: string;
  description: string;
  type: 'stat' | 'result' | 'insight' | 'recommendation';
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'new' | 'in-progress' | 'completed' | 'on-hold';
  createdAt: string;
  aiEmployee?: string;
  tags: string[];
  preview: {
    type: 'metric' | 'chart' | 'suggestion';
    value?: string | number;
    metric?: string;
  };
}

export const Insights: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedInsight, setSelectedInsight] = useState<InsightItem | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const sampleInsights: InsightItem[] = [
    {
      id: '1',
      title: 'Customer Satisfaction Trend',
      description: 'Monthly customer satisfaction scores show consistent improvement across all service touchpoints.',
      type: 'stat',
      category: 'Customer Experience',
      priority: 'high',
      status: 'completed',
      createdAt: '2024-01-15',
      aiEmployee: 'Sarah Chen',
      tags: ['Customer', 'Satisfaction', 'Performance'],
      preview: {
        type: 'metric',
        value: '+15%',
        metric: 'satisfaction'
      }
    },
    {
      id: '2',
      title: 'Process Optimization Opportunity',
      description: 'Data analysis reveals potential for 30% efficiency improvement in order processing workflow.',
      type: 'insight',
      category: 'Operations',
      priority: 'medium',
      status: 'in-progress',
      createdAt: '2024-01-14',
      aiEmployee: 'Marcus Rodriguez',
      tags: ['Process', 'Efficiency', 'Optimization'],
      preview: {
        type: 'suggestion',
        value: '30% faster',
        metric: 'processing'
      }
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-gray-50 text-gray-800 border-gray-200';
      case 'in-progress': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      case 'completed': return 'bg-green-50 text-green-600 border-green-200';
      case 'on-hold': return 'bg-gray-50 text-gray-600 border-gray-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-50 text-gray-600';
      case 'medium': return 'bg-gray-50 text-gray-700';
      case 'high': return 'bg-orange-50 text-orange-600';
      case 'critical': return 'bg-red-50 text-red-600';
      default: return 'bg-gray-50 text-gray-600';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const filteredInsights = sampleInsights.filter(insight => {
    if (selectedFilter === 'all') return true;
    return insight.category.toLowerCase().includes(selectedFilter.toLowerCase()) ||
           insight.type.toLowerCase().includes(selectedFilter.toLowerCase());
  });

  return (
    <div className="h-full overflow-y-auto">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-normal tracking-tighter text-black dark:text-white mb-1">
            Insights
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 font-normal tracking-tighter">
            AI-powered insights and recommendations from your workspace data
          </p>
        </div>

        {/* Filters */}
        <div className="mb-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-normal tracking-tighter text-gray-700">Filter by:</span>
            </div>
            
            {['all', 'customer', 'operations', 'performance'].map((filter) => (
              <Button
                key={filter}
                variant={selectedFilter === filter ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter(filter)}
                className="text-xs font-normal tracking-tighter capitalize"
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>

        {/* Insights Grid */}
        <div className="mb-8">
          {filteredInsights.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-gray-400" />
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
                  onClick={() => {
                    setSelectedInsight(insight);
                    setShowPreview(true);
                  }}
                  className="group/animated-card relative w-full max-w-[356px] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer dark:border-zinc-900 dark:bg-black"
                >
                  {/* Visual Preview - Top Section */}
                  <div className="h-[180px] w-full overflow-hidden">
                    <div className={`h-full w-full flex flex-col justify-center items-center relative ${
                      insight.type === 'stat' 
                        ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
                        : insight.type === 'result'
                        ? 'bg-gradient-to-br from-blue-50 to-blue-100'
                        : insight.type === 'insight'
                        ? 'bg-gradient-to-br from-purple-50 to-purple-100'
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
                      
                      {/* Chart Icon and Value */}
                      <div className="text-center">
                        <BarChart3 className={`w-8 h-8 mx-auto mb-2 ${
                          insight.type === 'stat' ? 'text-gray-700' :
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
                  </div>

                  {/* Content Section */}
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
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Preview Dialog */}
        {selectedInsight && (
          <Dialog open={showPreview} onOpenChange={setShowPreview}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-normal tracking-tighter">
                  <BarChart3 className="w-5 h-5" />
                  {selectedInsight.title}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Insight Content */}
                <div className="bg-gray-50 border rounded-lg p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column - Visual */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-normal tracking-tighter text-gray-900">Visual Representation</h3>
                      <div className={`h-64 w-full flex flex-col justify-center items-center relative rounded-lg ${
                        selectedInsight.type === 'stat' 
                          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
                          : selectedInsight.type === 'result'
                          ? 'bg-gradient-to-br from-blue-50 to-blue-100'
                          : selectedInsight.type === 'insight'
                          ? 'bg-gradient-to-br from-purple-50 to-purple-100'
                          : 'bg-gradient-to-br from-green-50 to-green-100'
                      }`}>
                        {selectedInsight.preview.type === 'metric' && (
                          <div className="text-center">
                            <div className="text-4xl font-normal tracking-tighter text-black mb-2">
                              {selectedInsight.preview.value}
                            </div>
                            <div className="text-sm text-gray-600">
                              {selectedInsight.category}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-normal tracking-tighter text-gray-900 mb-2">Details</h3>
                        <p className="text-sm text-gray-600 mt-1">{selectedInsight.description}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">Type</h4>
                          <p className="text-sm text-gray-600 capitalize">{selectedInsight.type}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">Category</h4>
                          <p className="text-sm text-gray-600">{selectedInsight.category}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">Priority</h4>
                          <p className="text-sm text-gray-600 capitalize">{selectedInsight.priority}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">Status</h4>
                          <p className="text-sm text-gray-600 capitalize">{selectedInsight.status}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">Created</h4>
                          <p className="text-sm text-gray-600">{selectedInsight.createdAt}</p>
                        </div>
                        {selectedInsight.aiEmployee && (
                          <div>
                            <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-1">AI Employee</h4>
                            <p className="text-sm text-gray-600">{selectedInsight.aiEmployee}</p>
                          </div>
                        )}
                      </div>

                      {selectedInsight.tags.length > 0 && (
                        <div>
                          <h4 className="text-sm font-normal tracking-tighter text-gray-900 mb-2">Tags</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedInsight.tags.map((tag, index) => (
                              <span key={index} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 transition-colors">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

export default Insights;
