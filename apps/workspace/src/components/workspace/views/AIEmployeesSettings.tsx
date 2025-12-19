import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Bot, 
  Settings, 
  Zap, 
  Shield, 
  Bell, 
  Save,
  RefreshCw
} from 'lucide-react';

export function AIEmployeesSettings() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Employees Settings</h2>
          <p className="text-muted-foreground">Configure your AI workforce and automation preferences</p>
        </div>
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* General Settings */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>General Configuration</span>
            </CardTitle>
            <CardDescription>
              Basic settings for AI employee behavior and performance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max-concurrent">Max Concurrent Tasks</Label>
                <Input id="max-concurrent" type="number" defaultValue="10" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="response-timeout">Response Timeout (seconds)</Label>
                <Input id="response-timeout" type="number" defaultValue="30" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="default-priority">Default Task Priority</Label>
              <select className="w-full p-2 border rounded-md">
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="low">Low</option>
              </select>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Automation Rules</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Auto-assign tasks</div>
                    <div className="text-sm text-muted-foreground">Automatically assign tasks to available AI employees</div>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Smart prioritization</div>
                    <div className="text-sm text-muted-foreground">Use AI to automatically prioritize tasks</div>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Learning mode</div>
                    <div className="text-sm text-muted-foreground">Allow AI employees to learn from task patterns</div>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <RefreshCw className="h-4 w-4 mr-2" />
                Restart All AI Employees
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Bot className="h-4 w-4 mr-2" />
                Deploy New AI Employee
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Shield className="h-4 w-4 mr-2" />
                Run Security Scan
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Notifications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Task completions</span>
                <input type="checkbox" defaultChecked className="h-4 w-4" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Error alerts</span>
                <input type="checkbox" defaultChecked className="h-4 w-4" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Performance reports</span>
                <input type="checkbox" className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* AI Employee Status */}
      <Card>
        <CardHeader>
          <CardTitle>Active AI Employees</CardTitle>
          <CardDescription>Current status and configuration of your AI workforce</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Content Creator AI', status: 'active', tasks: 12 },
              { name: 'Support Analyst AI', status: 'active', tasks: 8 },
              { name: 'Marketing Strategist AI', status: 'maintenance', tasks: 0 },
              { name: 'Code Reviewer AI', status: 'active', tasks: 5 },
              { name: 'Data Analyst AI', status: 'active', tasks: 3 },
              { name: 'Research Assistant AI', status: 'idle', tasks: 0 }
            ].map((ai, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bot className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">{ai.name}</span>
                  </div>
                  <Badge 
                    variant={ai.status === 'active' ? 'default' : ai.status === 'maintenance' ? 'destructive' : 'secondary'}
                  >
                    {ai.status}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {ai.tasks} active tasks
                </div>
                <div className="flex space-x-1">
                  <Button size="sm" variant="outline" className="flex-1">Configure</Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    {ai.status === 'active' ? 'Pause' : 'Start'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
