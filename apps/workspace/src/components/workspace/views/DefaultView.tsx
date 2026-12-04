import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/data-display/card';
import { Button } from '@/components/ui/primitives/button';
import { Badge } from '@/components/ui/primitives/badge';
import { Barricade as Construction, Lightbulb, GearSix as Settings, ArrowRight, FileText, ChartBar as BarChart3, Table as TableIcon, Kanban } from '@phosphor-icons/react';

interface DefaultViewProps {
  module?: string;
  view?: string;
}

export function DefaultView({ module, view }: DefaultViewProps) {
  const getViewIcon = (viewType?: string) => {
    switch (viewType) {
      case 'kanban':
        return Kanban;
      case 'table':
        return TableIcon;
      case 'analytics':
        return BarChart3;
      case 'settings':
        return Settings;
      default:
        return FileText;
    }
  };

  const ViewIcon = getViewIcon(view);

  return (
    <div className="p-6 h-full flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
            <Construction className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardTitle>View Under Development</CardTitle>
          <CardDescription>
            The {view?.replace('-', ' ')} view for {module?.replace('-', ' ')} is currently being developed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div className="flex items-center space-x-3">
              <ViewIcon className="h-5 w-5 text-primary" />
              <div>
                <div className="font-normal capitalize">{view?.replace('-', ' ')}</div>
                <div className="text-sm text-muted-foreground capitalize">{module?.replace('-', ' ')}</div>
              </div>
            </div>
            <Badge variant="secondary">Coming Soon</Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              <span>This view will include advanced features like:</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 ml-6">
              <li>• Real-time data visualization</li>
              <li>• Interactive filtering and sorting</li>
              <li>• Customizable layouts and preferences</li>
              <li>• Export and sharing capabilities</li>
            </ul>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button variant="outline" className="flex-1">
              <Settings className="h-4 w-4 mr-2" />
              Configure
            </Button>
            <Button className="flex-1">
              Learn More
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
