import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Bot, 
  CheckCircle2, 
  Clock,
  BarChart3,
  Activity,
  Zap
} from 'lucide-react';

interface MetricCard {
  title: string;
  value: string;
  change: number;
  icon: React.ComponentType<any>;
  trend: 'up' | 'down' | 'neutral';
}

const metrics: MetricCard[] = [
  {
    title: 'Active AI Employees',
    value: '12',
    change: +2,
    icon: Bot,
    trend: 'up'
  },
  {
    title: 'Tasks Completed',
    value: '247',
    change: +18,
    icon: CheckCircle2,
    trend: 'up'
  },
  {
    title: 'Average Response Time',
    value: '2.3s',
    change: -0.5,
    icon: Clock,
    trend: 'up'
  },
  {
    title: 'Efficiency Score',
    value: '94%',
    change: +3,
    icon: TrendingUp,
    trend: 'up'
  }
];

const aiPerformance = [
  { name: 'Content Creator AI', tasks: 45, efficiency: 96, status: 'active' },
  { name: 'Support Analyst AI', tasks: 32, efficiency: 91, status: 'active' },
  { name: 'Marketing Strategist AI', tasks: 28, efficiency: 88, status: 'active' },
  { name: 'Code Reviewer AI', tasks: 23, efficiency: 94, status: 'maintenance' },
  { name: 'Data Analyst AI', tasks: 19, efficiency: 92, status: 'active' }
];

export function AIEmployeesAnalytics() {
  return (
    <div className="p-6 space-y-6">
      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                <IconComponent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  ) : metric.trend === 'down' ? (
                    <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                  ) : (
                    <Activity className="h-3 w-3 text-blue-500 mr-1" />
                  )}
                  <span className={metric.trend === 'up' ? 'text-green-500' : metric.trend === 'down' ? 'text-red-500' : 'text-blue-500'}>
                    {metric.change > 0 ? '+' : ''}{metric.change}
                  </span>
                  <span className="ml-1">from last week</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* AI Employee Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Employee Performance</CardTitle>
            <CardDescription>Efficiency and task completion metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {aiPerformance.map((ai, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bot className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">{ai.name}</span>
                    <Badge 
                      variant={ai.status === 'active' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {ai.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {ai.tasks} tasks • {ai.efficiency}%
                  </div>
                </div>
                <Progress value={ai.efficiency} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Task Distribution</CardTitle>
            <CardDescription>Weekly task completion by AI employee</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Simplified chart representation */}
              <div className="grid grid-cols-7 gap-1 h-32 items-end">
                {[65, 45, 78, 52, 89, 73, 91].map((height, index) => (
                  <div key={index} className="flex flex-col items-center space-y-1">
                    <div 
                      className="w-full bg-primary rounded-sm min-h-[4px]"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total tasks this week</span>
                <span className="font-medium">492</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Response Times</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Average</span>
                <span className="font-medium">2.3s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Fastest</span>
                <span className="font-medium">0.8s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Slowest</span>
                <span className="font-medium">5.2s</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Success Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">94.2%</div>
              <p className="text-sm text-muted-foreground">Task completion rate</p>
              <Progress value={94.2} className="mt-3" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>System Health</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">CPU Usage</span>
                <div className="flex items-center space-x-2">
                  <Progress value={45} className="w-16 h-2" />
                  <span className="text-sm font-medium">45%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Memory</span>
                <div className="flex items-center space-x-2">
                  <Progress value={62} className="w-16 h-2" />
                  <span className="text-sm font-medium">62%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Storage</span>
                <div className="flex items-center space-x-2">
                  <Progress value={28} className="w-16 h-2" />
                  <span className="text-sm font-medium">28%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
