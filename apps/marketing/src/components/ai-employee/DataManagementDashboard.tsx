import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  BarChart3, 
  Database, 
  Star, 
  Clock, 
  CheckCircle,
  TrendingUp,
  FileText,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { useDataExport } from '@/services/dataExportService';

export const DataManagementDashboard: React.FC = () => {
  const { exportData, getStats, clearData } = useDataExport();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastExport, setLastExport] = useState<string | null>(null);

  const refreshStats = () => {
    setIsLoading(true);
    setTimeout(() => {
      const newStats = getStats();
      setStats(newStats);
      setIsLoading(false);
    }, 500);
  };

  useEffect(() => {
    refreshStats();
  }, []);

  const handleExport = (format: 'jsonl' | 'csv' | 'high-quality-jsonl') => {
    exportData(format);
    setLastExport(new Date().toLocaleString());
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all training data? This action cannot be undone.')) {
      clearData();
      refreshStats();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading training data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="heading-primary text-gray-900 mb-2">Training Data Management</h1>
              <p className="text-gray-600">Monitor and export AI employee fine-tuning data</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={refreshStats}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={handleClearData}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All Data
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Tasks */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Tasks</p>
                  <p className="text-2xl font-normal tracking-tighter text-gray-900">{stats.totalTasks}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Database className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </motion.div>

            {/* Completion Rate */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
                  <p className="text-2xl font-normal tracking-tighter text-gray-900">{stats.completionRate}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>

            {/* Average Rating */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                  <p className="text-2xl font-normal tracking-tighter text-gray-900">{stats.averageRating}/5</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </motion.div>

            {/* Quality Rate */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">High Quality Rate</p>
                  <p className="text-2xl font-normal tracking-tighter text-gray-900">{stats.qualityRate}%</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </motion.div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Export Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export Training Data
            </h2>
            
            <div className="space-y-4">
              {/* All Data Export */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">Complete Dataset</h3>
                  <span className="text-sm text-gray-500">{stats?.totalTasks || 0} tasks</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  All collected training data in OpenAI fine-tuning format
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleExport('jsonl')}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Export JSONL
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <BarChart3 className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>
              </div>

              {/* High Quality Export */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">High Quality Only</h3>
                  <span className="text-sm text-gray-500">{stats?.highQualityTasks || 0} tasks</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Tasks with 4+ star ratings for premium training
                </p>
                <button
                  onClick={() => handleExport('high-quality-jsonl')}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  <Star className="w-4 h-4" />
                  Export High Quality JSONL
                </button>
              </div>

              {lastExport && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>Last export:</strong> {lastExport}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Analytics Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Data Analytics
            </h2>
            
            {stats && (
              <div className="space-y-6">
                {/* AI Employee Distribution */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">AI Employee Distribution</h3>
                  <div className="space-y-2">
                    {Object.entries(stats.aiEmployeeStats).map(([employee, count]: [string, any]) => (
                      <div key={employee} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{employee}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${(count / stats.totalTasks) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tool Usage Stats */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Most Used Tools</h3>
                  <div className="space-y-2">
                    {Object.entries(stats.toolUsageStats || {})
                      .sort(([, a]: [string, any], [, b]: [string, any]) => b - a)
                      .slice(0, 5)
                      .map(([tool, count]: [string, any]) => (
                        <div key={tool} className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{tool}</span>
                          <span className="text-sm font-medium text-gray-900">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Performance Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600">Feedback Rate</p>
                      <p className="text-lg font-semibold text-gray-900">{stats.feedbackRate}%</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600">Avg. Duration</p>
                      <p className="text-lg font-semibold text-gray-900">{stats.averageExecutionTime}s</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Data Collection Guidelines
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Collection Process</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Data collected during task execution</li>
                <li>• User feedback requested on completion</li>
                <li>• Quality scores automatically calculated</li>
                <li>• Data persisted locally for export</li>
              </ul>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Privacy & Security</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• No personal information stored</li>
                <li>• Task data anonymized</li>
                <li>• Local storage only</li>
                <li>• User consent obtained</li>
              </ul>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-medium text-purple-900 mb-2">Fine-Tuning Usage</h3>
              <ul className="text-sm text-purple-800 space-y-1">
                <li>• Export as OpenAI JSONL format</li>
                <li>• Filter by quality ratings</li>
                <li>• Train specific AI employees</li>
                <li>• Improve task performance</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
