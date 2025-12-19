import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  Activity, 
  Clock, 
  CheckCircle2,
  Bot
} from 'lucide-react';
import { useTaskManagement } from '@/store/taskManagement';

// Import recharts components
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function DashboardAnalytics() {
  const { getTasks, getTaskMetrics } = useTaskManagement();
  const tasks = getTasks();
  const metrics = getTaskMetrics();

  // Calculate chart data
  const statusData = [
    { name: 'Pending', value: tasks.filter(t => t.status === 'pending').length, color: '#f59e0b' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, color: '#3b82f6' },
    { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#10b981' },
    { name: 'Need Help', value: tasks.filter(t => t.status === 'need-help').length, color: '#ef4444' },
  ];

  const priorityData = [
    { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: '#ef4444' },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: '#f59e0b' },
    { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: '#10b981' },
  ];

  const aiEmployeeData = tasks.reduce((acc: any[], task) => {
    if (task.assignedEmployeeId) {
      const existing = acc.find(item => item.name === task.assignedEmployeeId);
      if (existing) {
        existing.value++;
      } else {
        acc.push({ name: task.assignedEmployeeId, value: 1, color: '#8b5cf6' });
      }
    }
    return acc;
  }, []);

  const recentTasks = tasks
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-blue-100 rounded">
              <CheckCircle2 className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Tasks</p>
              <p className="text-lg font-semibold">{metrics.totalTasks}</p>
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-green-100 rounded">
              <TrendingUp className="h-3 w-3 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-lg font-semibold">{metrics.completedTasks}</p>
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-orange-100 rounded">
              <Clock className="h-3 w-3 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-lg font-semibold">{metrics.inProgressTasks}</p>
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-purple-100 rounded">
              <Activity className="h-3 w-3 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Efficiency</p>
              <p className="text-lg font-semibold">{metrics.efficiency}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Task Status Distribution */}
        <Card className="p-4">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="text-base">Task Status</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-32 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={45}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-1">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card className="p-4">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="text-base">Priority Levels</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-32 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" radius={[2, 2, 0, 0]}>
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="p-4">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded text-xs">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    task.status === 'completed' ? 'bg-green-500' : 
                    task.status === 'in-progress' ? 'bg-blue-500' : 
                    task.status === 'need-help' ? 'bg-red-500' : 'bg-gray-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{task.title}</p>
                    <p className="text-muted-foreground">
                      {task.assignedEmployeeId && <span className="text-purple-600">{task.assignedEmployeeId}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* AI Employee Performance */}
        <Card className="p-4">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="text-base">AI Employee Workload</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2">
              {aiEmployeeData.slice(0, 5).map((employee) => (
                <div key={employee.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bot className="h-3 w-3 text-purple-500" />
                    <span className="text-sm font-medium">{employee.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-purple-500 h-1.5 rounded-full" 
                        style={{ width: `${(employee.value / tasks.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-6">{employee.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Task Trends */}
        <Card className="p-4">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="text-base">Productivity Metrics</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Completion Rate</span>
                <span className="text-sm font-semibold">{Math.round((metrics.completedTasks / metrics.totalTasks) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div 
                  className="bg-green-500 h-1.5 rounded-full" 
                  style={{ width: `${(metrics.completedTasks / metrics.totalTasks) * 100}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm">High Priority Tasks</span>
                <span className="text-sm font-semibold">
                  {tasks.filter(t => t.priority === 'high').length}/{tasks.length}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Average Efficiency</span>
                <span className="text-sm font-semibold text-green-600">{metrics.efficiency}%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Tasks This Week</span>
                <span className="text-sm font-semibold">
                  {tasks.filter(t => {
                    const taskDate = new Date(t.createdAt);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return taskDate >= weekAgo;
                  }).length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DashboardAnalytics;