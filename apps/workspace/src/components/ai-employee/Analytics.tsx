import { useState } from 'react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';
import { 
  BarChart3,
  Clock,
  Star,
  TrendingUp,
  Activity,
  Download,
  Target,
  Zap,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

interface AIAgent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  totalTasks: number;
  avgTurnaround: number;
  accuracyScore: number;
  utilization: number;
  recentActivity: string;
  suggestions: string[];
}

interface TaskMetrics {
  period: '7d' | '30d';
  totalTasks: number;
  avgTurnaround: number;
  overallAccuracy: number;
  topPerformer: string;
  bottleneck: string;
}

interface RecentInteraction {
  id: string;
  agent: string;
  user: string;
  task: string;
  timestamp: string;
  status: 'success' | 'error' | 'pending';
  duration: number;
}

export function Analytics() {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d'>('7d');

  // Period options for the dropdown
  const periodOptions = [
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' }
  ];

  // Sample data
  const aiAgents: AIAgent[] = [
    {
      id: 'cy-data-analyst',
      name: 'Cy Data Analyst',
      role: 'Data Analyst',
      avatar: 'CD',
      totalTasks: 47,
      avgTurnaround: 2.3,
      accuracyScore: 4.8,
      utilization: 85,
      recentActivity: '2 minutes ago',
      suggestions: ['Statistical analysis', 'Business intelligence reports']
    },
    {
      id: 'cy-innovations',
      name: 'Cy Innovations',
      role: 'Innovation Consultant',
      avatar: 'CI',
      totalTasks: 34,
      avgTurnaround: 1.8,
      accuracyScore: 4.6,
      utilization: 72,
      recentActivity: '15 minutes ago',
      suggestions: ['Technology trend analysis', 'Innovation roadmap development']
    },
    {
      id: 'cy-operations',
      name: 'Cy Operations',
      role: 'Operations Manager',
      avatar: 'CO',
      totalTasks: 28,
      avgTurnaround: 3.1,
      accuracyScore: 4.9,
      utilization: 68,
      recentActivity: '1 hour ago',
      suggestions: ['Process optimization', 'Workflow automation']
    },
    {
      id: 'cy-marketing',
      name: 'Cy Marketing Specialist',
      role: 'Marketing Specialist',
      avatar: 'CM',
      totalTasks: 52,
      avgTurnaround: 1.5,
      accuracyScore: 4.7,
      utilization: 91,
      recentActivity: 'Just now',
      suggestions: ['Campaign analysis', 'Customer segmentation']
    },
    {
      id: 'cy-strategic',
      name: 'Cy Strategic Analyst',
      role: 'Strategic Analyst',
      avatar: 'CS',
      totalTasks: 41,
      avgTurnaround: 2.0,
      accuracyScore: 4.5,
      utilization: 79,
      recentActivity: '30 minutes ago',
      suggestions: ['Strategic planning', 'Market analysis']
    }
  ];

  const metrics: TaskMetrics = {
    period: selectedPeriod,
    totalTasks: selectedPeriod === '7d' ? 202 : 856,
    avgTurnaround: selectedPeriod === '7d' ? 2.1 : 2.3,
    overallAccuracy: selectedPeriod === '7d' ? 4.7 : 4.6,
    topPerformer: 'Cy Marketing Specialist',
    bottleneck: 'Cy Operations'
  };

  const recentInteractions: RecentInteraction[] = [
    {
      id: '1',
      agent: 'Cy Data Analyst',
      user: 'John D.',
      task: 'Competitor pricing analysis',
      timestamp: '2 minutes ago',
      status: 'success',
      duration: 145
    },
    {
      id: '2',
      agent: 'Cy Marketing Specialist',
      user: 'Sarah M.',
      task: 'Campaign performance analysis',
      timestamp: '5 minutes ago',
      status: 'success',
      duration: 89
    },
    {
      id: '3',
      agent: 'Cy Innovations',
      user: 'Mike R.',
      task: 'Technology trend research',
      timestamp: '12 minutes ago',
      status: 'pending',
      duration: 0
    },
    {
      id: '4',
      agent: 'Cy Strategic Analyst',
      user: 'Emma L.',
      task: 'Strategic planning analysis',
      timestamp: '18 minutes ago',
      status: 'error',
      duration: 67
    },
    {
      id: '5',
      agent: 'Cy Operations',
      user: 'David C.',
      task: 'Process optimization review',
      timestamp: '25 minutes ago',
      status: 'success',
      duration: 234
    }
  ];

  // Generate heatmap data for the last 7 days, 24 hours
  const generateHeatmapData = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    return aiAgents.map(agent => ({
      agent: agent.name,
      data: days.map(day => 
        hours.map(hour => {
          // Simulate utilization data with some patterns
          const baseUtilization = agent.utilization / 100;
          const timeVariation = Math.sin((hour - 9) * Math.PI / 12) * 0.3; // Peak during work hours
          const dayVariation = day === 'Sat' || day === 'Sun' ? -0.4 : 0; // Lower on weekends
          const randomVariation = (Math.random() - 0.5) * 0.2;
          
          let utilization = baseUtilization + timeVariation + dayVariation + randomVariation;
          utilization = Math.max(0, Math.min(1, utilization)); // Clamp between 0 and 1
          
          return {
            day,
            hour,
            value: Math.round(utilization * 100)
          };
        })
      ).flat()
    }));
  };

  const heatmapData = generateHeatmapData();

  const getHeatmapColor = (value: number) => {
    if (value >= 80) return 'bg-red-500';
    if (value >= 60) return 'bg-orange-400';
    if (value >= 40) return 'bg-yellow-400';
    if (value >= 20) return 'bg-green-400';
    if (value >= 10) return 'bg-blue-400';
    return 'bg-gray-200';
  };

  const getHeatmapIntensity = (value: number) => {
    if (value >= 80) return 'opacity-100';
    if (value >= 60) return 'opacity-80';
    if (value >= 40) return 'opacity-60';
    if (value >= 20) return 'opacity-40';
    if (value >= 10) return 'opacity-30';
    return 'opacity-20';
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <ArrowUp className="h-3 w-3 text-green-500" />;
    if (current < previous) return <ArrowDown className="h-3 w-3 text-red-500" />;
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'error': return <AlertCircle className="h-3 w-3 text-red-500" />;
      case 'pending': return <Clock className="h-3 w-3 text-yellow-500" />;
      default: return <Clock className="h-3 w-3 text-gray-500" />;
    }
  };

  const downloadWeeklyReport = () => {
    // Simulate report download
    const reportData = {
      period: selectedPeriod,
      generatedAt: new Date().toISOString(),
      metrics,
      agents: aiAgents,
      interactions: recentInteractions
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-activity-report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full bg-white overflow-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="heading-secondary text-gray-900">AI Activity Analytics</h1>
            <p className="text-gray-600 mt-1">Performance metrics and insights for AI employees</p>
          </div>
          <div className="flex items-center gap-3">
            <InlineDropdown
              value={selectedPeriod}
              onChange={(value) => setSelectedPeriod(value as '7d' | '30d')}
              options={periodOptions}
              placeholder="Select period"
              className="text-sm"
            />
            <button
              onClick={downloadWeeklyReport}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              <Download className="h-4 w-4" />
              Export Report
            </button>
          </div>
        </div>

        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Tasks */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Tasks</p>
                <p className="text-2xl font-normal tracking-tighter text-gray-900">{metrics.totalTasks}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              {getTrendIcon(metrics.totalTasks, selectedPeriod === '7d' ? 180 : 720)}
              <span className="text-sm text-gray-500">vs previous period</span>
            </div>
          </div>

          {/* Avg Turnaround */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Turnaround</p>
                <p className="text-2xl font-normal tracking-tighter text-gray-900">{metrics.avgTurnaround}h</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              {getTrendIcon(2.1, 2.5)}
              <span className="text-sm text-gray-500">faster response</span>
            </div>
          </div>

          {/* Accuracy Score */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Accuracy Score</p>
                <p className="text-2xl font-normal tracking-tighter text-gray-900">{metrics.overallAccuracy}/5.0</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Star className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              {getTrendIcon(4.7, 4.5)}
              <span className="text-sm text-gray-500">user rating</span>
            </div>
          </div>

          {/* Agent Utilization */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Utilization</p>
                <p className="text-2xl font-normal tracking-tighter text-gray-900">79%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              {getTrendIcon(79, 75)}
              <span className="text-sm text-gray-500">capacity usage</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent Performance Heatmap */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Agent Utilization Heatmap</h3>
              <InlineDropdown 
                options={[
                  { label: 'Last 7 days', value: '7d' },
                  { label: 'Last 30 days', value: '30d' }
                ]}
                value="7d"
                onChange={() => {}}
              />
            </div>
            
            {/* Heatmap Legend */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">Utilization by day and time</span>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500">0%</span>
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-gray-200 rounded-sm" title="0-10%: Idle"></div>
                  <div className="w-3 h-3 bg-blue-300 rounded-sm" title="10-20%: Light usage"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-sm" title="20-40%: Moderate usage"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-sm" title="40-60%: High usage"></div>
                  <div className="w-3 h-3 bg-orange-400 rounded-sm" title="60-80%: Very high usage"></div>
                  <div className="w-3 h-3 bg-red-500 rounded-sm" title="80-100%: Maximum usage"></div>
                </div>
                <span className="text-sm text-gray-500">100%</span>
              </div>
            </div>

            {/* Time Headers */}
            <div className="grid gap-1 mb-3" style={{ gridTemplateColumns: '120px repeat(14, 1fr)' }}>
              <div></div>
              {['6a', '9a', '12p', '3p', '6p', '9p', '6a', '9a', '12p', '3p', '6p', '9p', '6a', '9a'].map((time, i) => (
                <div key={i} className="text-xs text-gray-500 text-center">{time}</div>
              ))}
            </div>

            {/* Day Labels Row */}
            <div className="grid gap-1 mb-3" style={{ gridTemplateColumns: '120px repeat(14, 1fr)' }}>
              <div></div>
              <div className="text-sm text-gray-500 text-center col-span-6">Today</div>
              <div className="text-sm text-gray-500 text-center col-span-6">Yesterday</div>
              <div className="text-sm text-gray-500 text-center col-span-2">2 Days Ago</div>
            </div>

            {/* Heatmap Grid */}
            <div className="space-y-2">
              {heatmapData.slice(0, 5).map((agentData) => (
                <div key={agentData.agent} className="grid gap-1 items-center" style={{ gridTemplateColumns: '120px repeat(14, 1fr)' }}>
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium text-blue-600">
                        {agentData.agent.charAt(0)}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700 truncate">
                      {agentData.agent}
                    </span>
                  </div>
                  
                  {/* Heatmap cells - 14 time periods */}
                  {Array.from({ length: 14 }, (_, timeIndex) => {
                    const cellData = agentData.data[timeIndex * 12] || { value: 0 };
                    const value = cellData.value;
                    
                    return (
                      <div
                        key={timeIndex}
                        className={`w-full h-6 rounded-sm ${getHeatmapColor(value)} ${getHeatmapIntensity(value)} cursor-pointer transition-all hover:scale-105`}
                        title={`${agentData.agent}: ${value}% utilization`}
                      ></div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Top Performers & Stats */}
          <div className="space-y-6">
            {/* Top Performer */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <h4 className="text-lg font-semibold text-gray-900">Top Performer</h4>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  CM
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Cy Marketing Specialist</div>
                  <div className="text-sm text-gray-500">91% utilization, 1.5h avg time</div>
                </div>
              </div>
            </div>

            {/* Needs Attention */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Target className="h-5 w-5 text-yellow-600" />
                <h4 className="text-lg font-semibold text-gray-900">Needs Attention</h4>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  CO
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Cy Operations</div>
                  <div className="text-sm text-gray-500">68% utilization, 3.1h avg time</div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Agents</span>
                  <span className="font-medium">5/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tasks in Queue</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate</span>
                  <span className="font-medium text-green-600">94.2%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Interactions Log */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Interactions</h3>
              <MessageSquare className="h-5 w-5 text-gray-600" />
            </div>
            
            <div className="space-y-3">
              {recentInteractions.slice(0, 5).map((interaction) => (
                <div key={interaction.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(interaction.status)}
                    <span className="font-medium text-sm">{interaction.agent}</span>
                  </div>
                  <span className="text-gray-500">→</span>
                  <span className="flex-1 truncate text-sm">{interaction.task}</span>
                  <span className="text-gray-500 text-sm">{interaction.timestamp}</span>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-4 text-sm text-gray-600 hover:text-blue-600 transition-colors">
              View all interactions →
            </button>
          </div>

          {/* Task Suggestions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Suggested Tasks</h3>
              <Zap className="h-5 w-5 text-gray-600" />
            </div>
            
            <div className="space-y-4">
              {aiAgents.slice(0, 3).map((agent) => (
                <div key={agent.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                      {agent.avatar}
                    </div>
                    <span className="font-medium text-sm text-gray-900">{agent.name}</span>
                  </div>
                  <div className="space-y-1">
                    {agent.suggestions.map((suggestion, index) => (
                      <div key={index} className="text-sm text-gray-600 pl-6">
                        • {suggestion}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm hover:bg-blue-100 transition-colors">
              Generate More Suggestions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
