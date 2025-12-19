import React, { useState } from 'react';
import {
  Plus,
  Target,
  BarChart3,
  CheckCircle,
  Zap,
  Globe,
  Settings,
  Eye,
  EyeOff,
  RefreshCw,
  Maximize2,
  X
} from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';

// Widget types and data
interface Widget {
  id: string;
  type: 'metric' | 'chart' | 'list' | 'activity';
  title: string;
  size: 'small' | 'medium' | 'large';
  visible: boolean;
  data: any;
  lastUpdated: string;
}

const defaultWidgets: Widget[] = [
  {
    id: 'active-tasks',
    type: 'metric',
    title: 'Active Tasks',
    size: 'small',
    visible: true,
    data: { value: 12, change: '+2', trend: 'up' },
    lastUpdated: '2 min ago'
  },
  {
    id: 'completion-rate',
    type: 'metric',
    title: 'Task Completion Rate',
    size: 'small',
    visible: true,
    data: { value: '87%', change: '+5%', trend: 'up' },
    lastUpdated: '5 min ago'
  },
  {
    id: 'ai-efficiency',
    type: 'metric',
    title: 'AI Efficiency Score',
    size: 'small',
    visible: true,
    data: { value: '94.2', change: '+1.2', trend: 'up' },
    lastUpdated: '1 min ago'
  },
  {
    id: 'revenue-impact',
    type: 'metric',
    title: 'Revenue Impact',
    size: 'small',
    visible: true,
    data: { value: '$142K', change: '+12%', trend: 'up' },
    lastUpdated: '15 min ago'
  },
  {
    id: 'task-distribution',
    type: 'chart',
    title: 'Task Distribution by AI Employee',
    size: 'medium',
    visible: true,
    data: {
      employees: [
        { name: 'Strategic Analyst', tasks: 8, color: '#8B5CF6' },
        { name: 'Data Analyst', tasks: 12, color: '#06B6D4' },
        { name: 'Marketing Specialist', tasks: 6, color: '#10B981' },
        { name: 'Operations Manager', tasks: 9, color: '#F59E0B' },
        { name: 'Innovation Specialist', tasks: 5, color: '#EF4444' }
      ]
    },
    lastUpdated: '10 min ago'
  },
  {
    id: 'performance-trends',
    type: 'chart',
    title: 'Performance Trends (7 Days)',
    size: 'large',
    visible: true,
    data: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      completed: [4, 7, 5, 8, 6, 3, 5],
      efficiency: [88, 92, 85, 94, 89, 87, 91]
    },
    lastUpdated: '5 min ago'
  },
  {
    id: 'recent-activity',
    type: 'activity',
    title: 'Recent Activity',
    size: 'medium',
    visible: true,
    data: {
      activities: [
        { time: '2 min ago', action: 'Task completed', details: 'Q1 Market Analysis finished by Strategic Analyst', icon: CheckCircle, color: 'text-green-600' },
        { time: '15 min ago', action: 'New task started', details: 'Revenue Forecasting initiated by Data Analyst', icon: Zap, color: 'text-purple-600' },
        { time: '32 min ago', action: 'Milestone reached', details: 'SOC 2 Compliance reached 90% completion', icon: Target, color: 'text-blue-600' },
        { time: '1 hour ago', action: 'Integration connected', details: 'HubSpot integration successfully configured', icon: Globe, color: 'text-orange-600' }
      ]
    },
    lastUpdated: 'Just now'
  },
  {
    id: 'top-performers',
    type: 'list',
    title: 'Top Performing AI Employees',
    size: 'medium',
    visible: true,
    data: {
      performers: [
        { name: 'Cy Data Analyst', score: 97.2, tasks: 12, efficiency: '96%' },
        { name: 'Cy Strategic Analyst', score: 94.8, tasks: 8, efficiency: '94%' },
        { name: 'Cy Operations', score: 91.5, tasks: 9, efficiency: '92%' },
        { name: 'Cy Marketing Specialist', score: 89.3, tasks: 6, efficiency: '89%' },
        { name: 'Cy Innovations', score: 87.1, tasks: 5, efficiency: '87%' }
      ]
    },
    lastUpdated: '8 min ago'
  }
];

export const DashboardWidgets: React.FC = () => {
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets);
  const [editMode, setEditMode] = useState(false);
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);

  const toggleWidgetVisibility = (widgetId: string) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === widgetId ? { ...widget, visible: !widget.visible } : widget
      )
    );
  };

  const refreshWidget = (widgetId: string) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === widgetId ? { ...widget, lastUpdated: 'Just now' } : widget
      )
    );
  };

  const expandWidget = (widgetId: string) => {
    setExpandedWidget(expandedWidget === widgetId ? null : widgetId);
  };

  const renderMetricWidget = (widget: Widget) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-normal tracking-tighter text-gray-900">{widget.title}</h3>
        <div className="flex items-center gap-1">
          {editMode && (
            <Tooltip content={widget.visible ? 'Hide widget' : 'Show widget'}>
              <button
                onClick={() => toggleWidgetVisibility(widget.id)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
              >
                {widget.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </button>
            </Tooltip>
          )}
          <Tooltip content="Refresh data">
            <button
              onClick={() => refreshWidget(widget.id)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </Tooltip>
        </div>
      </div>
      
      <div className="flex items-end gap-2 mb-1">
        <span className="text-2xl font-normal tracking-tighter text-gray-900">{widget.data.value}</span>
        <span className={`text-sm font-normal tracking-tighter ${
          widget.data.trend === 'up' ? 'text-green-600' : 'text-red-600'
        }`}>
          {widget.data.change}
        </span>
      </div>
      
      <p className="text-xs text-gray-500">Updated {widget.lastUpdated}</p>
    </div>
  );

  const renderChartWidget = (widget: Widget) => (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200 ${
      widget.size === 'large' ? 'col-span-2' : ''
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-normal tracking-tighter text-gray-900">{widget.title}</h3>
        <div className="flex items-center gap-1">
          {editMode && (
            <Tooltip content={widget.visible ? 'Hide widget' : 'Show widget'}>
              <button
                onClick={() => toggleWidgetVisibility(widget.id)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
              >
                {widget.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </button>
            </Tooltip>
          )}
          <Tooltip content="Expand widget">
            <button
              onClick={() => expandWidget(widget.id)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </Tooltip>
          <Tooltip content="Refresh data">
            <button
              onClick={() => refreshWidget(widget.id)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </Tooltip>
        </div>
      </div>

      {widget.id === 'task-distribution' ? (
        <div className="space-y-3">
          {widget.data.employees.map((employee: any) => (
            <div key={employee.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: employee.color }}
                />
                <span className="text-sm font-normal tracking-tighter text-gray-700">{employee.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-300"
                    style={{ 
                      backgroundColor: employee.color,
                      width: `${(employee.tasks / 12) * 100}%` 
                    }}
                  />
                </div>
                <span className="text-sm font-normal tracking-tighter text-gray-900 w-6">{employee.tasks}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-32 flex items-end gap-1">
          {widget.data.days.map((day: string, index: number) => (
            <div key={day} className="flex-1 flex flex-col items-center gap-1">
              <div className="flex flex-col gap-1 h-24 justify-end">
                <div 
                  className="bg-purple-500 rounded-sm w-full transition-all duration-300"
                  style={{ height: `${(widget.data.completed[index] / 8) * 60}px` }}
                />
                <div 
                  className="bg-blue-400 rounded-sm w-full transition-all duration-300"
                  style={{ height: `${(widget.data.efficiency[index] / 100) * 40}px` }}
                />
              </div>
              <span className="text-xs text-gray-500">{day}</span>
            </div>
          ))}
        </div>
      )}
      
      <p className="text-xs text-gray-500 mt-3">Updated {widget.lastUpdated}</p>
    </div>
  );

  const renderActivityWidget = (widget: Widget) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-normal tracking-tighter text-gray-900">{widget.title}</h3>
        <div className="flex items-center gap-1">
          {editMode && (
            <Tooltip content={widget.visible ? 'Hide widget' : 'Show widget'}>
              <button
                onClick={() => toggleWidgetVisibility(widget.id)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
              >
                {widget.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </button>
            </Tooltip>
          )}
          <Tooltip content="Refresh data">
            <button
              onClick={() => refreshWidget(widget.id)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="space-y-3 max-h-48 overflow-y-auto">
        {widget.data.activities?.map((activity: any, index: number) => {
          const Icon = activity.icon;
          return (
            <div key={index} className="flex items-start gap-3">
              <div className={`p-1.5 rounded-full bg-gray-100 ${activity.color}`}>
                <Icon className="w-3 h-3" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-normal tracking-tighter text-gray-900">{activity.action}</p>
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
                <p className="text-xs font-normal tracking-tighter text-gray-600 mt-0.5">{activity.details}</p>
              </div>
            </div>
          );
        })}
      </div>
      
      <p className="text-xs text-gray-500 mt-3">Updated {widget.lastUpdated}</p>
    </div>
  );

  const renderListWidget = (widget: Widget) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-normal tracking-tighter text-gray-900">{widget.title}</h3>
        <div className="flex items-center gap-1">
          {editMode && (
            <Tooltip content={widget.visible ? 'Hide widget' : 'Show widget'}>
              <button
                onClick={() => toggleWidgetVisibility(widget.id)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
              >
                {widget.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </button>
            </Tooltip>
          )}
          <Tooltip content="Refresh data">
            <button
              onClick={() => refreshWidget(widget.id)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="space-y-3">
        {widget.data.performers.map((performer: any, index: number) => (
          <div key={performer.name} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-normal tracking-tighter text-purple-600">{index + 1}</span>
              </div>
              <span className="text-sm font-normal tracking-tighter text-gray-900">{performer.name}</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-normal tracking-tighter text-gray-600">
              <span>Score: <strong className="text-gray-900">{performer.score}</strong></span>
              <span>Tasks: <strong className="text-gray-900">{performer.tasks}</strong></span>
              <span>Efficiency: <strong className="text-gray-900">{performer.efficiency}</strong></span>
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-xs text-gray-500 mt-3">Updated {widget.lastUpdated}</p>
    </div>
  );

  const renderWidget = (widget: Widget) => {
    if (!widget.visible && !editMode) return null;

    const opacity = widget.visible ? 'opacity-100' : 'opacity-50';

    switch (widget.type) {
      case 'metric':
        return <div key={widget.id} className={opacity}>{renderMetricWidget(widget)}</div>;
      case 'chart':
        return <div key={widget.id} className={opacity}>{renderChartWidget(widget)}</div>;
      case 'activity':
        return <div key={widget.id} className={opacity}>{renderActivityWidget(widget)}</div>;
      case 'list':
        return <div key={widget.id} className={opacity}>{renderListWidget(widget)}</div>;
      default:
        return null;
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-normal tracking-tighter text-gray-900 mb-1">Dashboard Widgets</h1>
            <p className="text-gray-600 font-normal tracking-tighter">Monitor AI employee performance and workspace analytics</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Tooltip content="Customize widget layout and visibility">
              <button
                onClick={() => setEditMode(!editMode)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-normal tracking-tighter transition-colors ${
                  editMode 
                    ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Settings className="w-4 h-4" />
                {editMode ? 'Done Editing' : 'Customize'}
              </button>
            </Tooltip>
            
            <Tooltip content="Add new widget to dashboard">
              <button className="flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm font-normal tracking-tighter">
                <Plus className="w-4 h-4" />
                Add Widget
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {widgets.map(renderWidget)}
        </div>

        {editMode && (
          <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="p-1 bg-purple-100 rounded-full">
                <Settings className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-normal tracking-tighter text-purple-900 mb-1">Customize Mode Active</h3>
                <p className="text-sm font-normal tracking-tighter text-purple-700">
                  Use the eye icons to show/hide widgets, or drag them to rearrange. 
                  Click "Done Editing" when finished.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Expanded Widget Modal */}
        {expandedWidget && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-4xl max-h-full overflow-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-normal tracking-tighter text-gray-900">
                    {widgets.find(w => w.id === expandedWidget)?.title}
                  </h2>
                  <button
                    onClick={() => setExpandedWidget(null)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="h-96">
                  {/* Expanded widget content would go here */}
                  <div className="h-full flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p>Expanded view for detailed analytics</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
