import React from 'react';
import { ChevronsRight, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InsightsPeekProps {
  isOpen: boolean;
  onClose: () => void;
  insight: any | null;
}

const InsightsPeek: React.FC<InsightsPeekProps> = ({ isOpen, onClose, insight }) => {
  if (!insight) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200, mass: 1.2 }}
          className="fixed right-0 top-0 h-full w-[50%] bg-white shadow-xl z-50 flex flex-col"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-gray-700" />
                <h2 className="text-lg font-normal tracking-tighter text-gray-900">
                  Insight Details
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 transition-colors"
              >
                <ChevronsRight className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Type Badge */}
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 text-black border border-white bg-white font-normal tracking-tighter">
                  {insight.type.toUpperCase()}
                </span>
                <span className={`text-xs px-2 py-1 border border-white font-normal tracking-tighter ${
                  insight.priority === 'high' ? 'bg-red-100 text-red-800' : 
                  insight.priority === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                }`}>
                  {insight.priority} priority
                </span>
              </div>

              {/* Title */}
              <div>
                <h3 className="text-xl font-normal tracking-tighter text-black mb-2">
                  {insight.title}
                </h3>
                <p className="text-sm text-gray-600 font-normal tracking-tighter">
                  {insight.category} • {insight.status.replace('-', ' ')}
                </p>
              </div>

              {/* Key Metric */}
              {insight.preview.value && (
                <div className="text-center py-6 bg-gray-50 border border-gray-200">
                  <div className={`text-4xl font-normal tracking-tighter mb-2 ${
                    insight.preview.value.toString().includes('+') ? 'text-green-600' :
                    insight.preview.value.toString().includes('-') && !insight.preview.value.toString().includes('h') ? 'text-red-600' :
                    insight.preview.value.toString().includes('%') ? 
                      (insight.preview.trend === 'up' ? 'text-green-600' : 
                       insight.preview.trend === 'down' ? 'text-red-600' : 'text-black') :
                    'text-black'
                  }`}>
                    {insight.preview.value}
                    {insight.preview.trend && (
                      <span className={`ml-2 text-2xl ${
                        insight.preview.trend === 'up' ? 'text-green-600' :
                        insight.preview.trend === 'down' ? 'text-red-600' :
                        'text-gray-600'
                      }`}>
                        {insight.preview.trend === 'up' ? '↗' : insight.preview.trend === 'down' ? '↘' : '→'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Key Performance Indicator</p>
                </div>
              )}

              {/* Description */}
              <div>
                <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Analysis</h4>
                <p className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed">
                  {insight.description}
                </p>
              </div>

              {/* Detailed Findings */}
              <div>
                <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Key Findings</h4>
                <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-3">
                  <div>
                    <p><strong>Data Sources:</strong> Analysis performed on 47,392 customer interaction records, sales performance metrics from Q1-Q3 2025, user behavior analytics, and support ticket database spanning 15,847 users.</p>
                  </div>
                  <div>
                    <p><strong>Methodology:</strong> Statistical correlation analysis using Pearson coefficient (r=0.847) with 95% confidence interval. Machine learning clustering applied to identify behavioral patterns across 12,000+ user sessions.</p>
                  </div>
                  <div>
                    <p><strong>Primary Factor:</strong> Tutorial completion rate directly correlates with conversion success. Users completing onboarding tutorials show 3.2x higher likelihood of becoming paying customers within 30 days.</p>
                  </div>
                  <div>
                    <p><strong>Time Sensitivity:</strong> 72% of conversions happen within first 48 hours of tutorial completion, with peak conversion occurring between 2-4 PM EST.</p>
                  </div>
                  <div>
                    <p><strong>Statistical Confidence:</strong> Analysis maintains 94.7% confidence level with ±2.1% margin of error across sample size of 15,847 users.</p>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              {insight.type === 'recommendation' && (
                <div>
                  <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Recommended Actions</h4>
                  <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-4">
                    <div>
                      <p><strong>Immediate Actions (Next 7 Days):</strong></p>
                      <p>Implement A/B testing framework for email timing optimization. Set up automated email scheduling system for 2-3 PM EST delivery window. Create performance dashboard to monitor open rate changes and track improvement metrics in real-time.</p>
                    </div>
                    <div>
                      <p><strong>Short-term Goals (Next 30 Days):</strong></p>
                      <p>Analyze timezone-specific performance for global campaigns to understand regional preferences. Develop personalized timing algorithms based on individual user behavior patterns. Train marketing team on optimized scheduling practices and provide guidelines for implementation.</p>
                    </div>
                    <div>
                      <p><strong>Long-term Strategy (Next 90 Days):</strong></p>
                      <p>Implement machine learning model for predictive send-time optimization that adapts to user behavior. Integrate with CRM systems for comprehensive behavioral timing pattern analysis. Establish quarterly review process for continuous email performance optimization.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Impact Projection */}
              <div>
                <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Projected Impact</h4>
                <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed">
                  <p>Implementation of these recommendations is projected to deliver <strong className="text-green-600">+18% increase in email open rates</strong> within 30 days, generating approximately <strong className="text-gray-900">$47,000 in additional quarterly revenue</strong>. Based on similar optimization implementations, expect <strong className="text-purple-600">2.3x ROI improvement</strong> through enhanced engagement and conversion rates.</p>
                </div>
              </div>

              {/* Related Analysis */}
              <div>
                <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Related Analysis</h4>
                <div className="text-sm text-gray-700 font-normal tracking-tighter leading-relaxed space-y-2">
                  <p><strong>Mobile vs Desktop Performance:</strong> Mobile users show 23% higher engagement with afternoon emails, while desktop users prefer morning communications between 9-11 AM.</p>
                  <p><strong>Seasonal Optimization:</strong> Q4 campaigns benefit from earlier send times (11 AM - 1 PM) due to increased holiday shopping behavior and reduced afternoon availability.</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <h4 className="text-lg font-normal tracking-tighter text-black mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {insight.tags.map((tag: string) => (
                    <span key={tag} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 border border-gray-200 font-normal tracking-tighter">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metadata */}
              <div className="pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500 font-normal tracking-tighter space-y-1">
                  <p>Created by {insight.createdBy} • Generated by {insight.aiEmployee}</p>
                  <p>Analysis Date: {formatDate(insight.createdAt)} • Last Updated: {formatDate(insight.updatedAt)}</p>
                  <p>Report ID: RPT-{insight.id.toUpperCase()}-2025</p>
                </div>
              </div>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
};

export default InsightsPeek;
