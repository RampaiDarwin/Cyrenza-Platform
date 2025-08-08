import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Activity, 
  Target, 
  Clock, 
  CheckCircle,
  Filter,
  Download
} from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

export const Analytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('7d');
  
  // Dropdown options
  const dateRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' }
  ];
  
  const metrics = [
    {
      title: 'Total Tasks',
      value: '1,247',
      change: '+12%',
      changeType: 'positive' as const,
      icon: <Target className="h-5 w-5" />
    },
    {
      title: 'Completion Rate',
      value: '96.8%',
      change: '+2.1%',
      changeType: 'positive' as const,
      icon: <CheckCircle className="h-5 w-5" />
    },
    {
      title: 'Avg Response Time',
      value: '2.3s',
      change: '+0.2s',
      changeType: 'negative' as const,
      icon: <Clock className="h-5 w-5" />
    },
    {
      title: 'Active AI Employees',
      value: '24',
      change: '+3',
      changeType: 'positive' as const,
      icon: <Users className="h-5 w-5" />
    }
  ];

  const topPerformers = [
    { name: 'Cy Data Analyst', tasksCompleted: 156, successRate: 98.5 },
    { name: 'Cy Marketing Specialist', tasksCompleted: 142, successRate: 97.2 },
    { name: 'Cy Strategic Analyst', tasksCompleted: 128, successRate: 96.8 },
    { name: 'Cy Operations', tasksCompleted: 134, successRate: 95.9 },
    { name: 'Cy Innovations', tasksCompleted: 119, successRate: 94.6 },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="heading-tertiary text-gray-900">Analytics Dashboard</h2>
          <p className="text-body-small text-gray-600 mt-1">Monitor AI employee performance and task metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <InlineDropdown
            value={dateRange}
            onChange={setDateRange}
            options={dateRangeOptions}
            placeholder="Select Date Range"
            className="text-xs"
          />
          <button className="btn-secondary flex items-center gap-1.5 text-xs px-3 py-1.5">
            <Download className="h-3 w-3" />
            Export
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="p-1.5 bg-primary-100 rounded-md text-primary-600">
                {metric.icon}
              </div>
              <span className={`text-xs font-medium ${
                metric.changeType === 'positive' 
                  ? 'text-green-600' 
                  : 'text-red-600'
              }`}>
                {metric.change}
              </span>
            </div>
            <h3 className="text-caption text-gray-600 mb-1">{metric.title}</h3>
            <p className="heading-tertiary text-gray-900">{metric.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Task Completion Trends */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="heading-quaternary text-gray-900">Task Completion Trends</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <Filter className="h-4 w-4" />
            </button>
          </div>
          <div className="h-48 bg-gray-50 rounded-md flex items-center justify-center border border-dashed border-gray-200">
            <div className="text-center">
              <BarChart3 className="h-6 w-6 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-xs">Chart visualization coming soon</p>
            </div>
          </div>
        </div>

        {/* AI Employee Performance */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-900">Performance Distribution</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <Activity className="h-4 w-4" />
            </button>
          </div>
          <div className="h-48 bg-gray-50 rounded-md flex items-center justify-center border border-dashed border-gray-200">
            <div className="text-center">
              <TrendingUp className="h-6 w-6 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-xs">Performance metrics visualization</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Performers Table */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Top Performing AI Employees</h3>
          <span className="text-xs text-gray-500">Last 30 days</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Employee
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tasks Completed
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Success Rate
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {topPerformers.map((performer, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-6 w-6 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-medium text-xs">
                          {performer.name.split(' ')[0].charAt(0)}
                        </span>
                      </div>
                      <div className="ml-2">
                        <div className="text-xs font-medium text-gray-900">{performer.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-900">
                    {performer.tasksCompleted}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-900">
                    {performer.successRate}%
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
