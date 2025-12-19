import { useState } from 'react';
import { 
  Settings, 
  ZapOff, 
  ExternalLink, 
  AlertCircle,
  CheckCircle,
  Clock,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ConnectedIntegration {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'productivity' | 'development' | 'communication' | 'data';
  color: string;
  logoUrl?: string;
  connectedAt: string;
  status: 'active' | 'error' | 'warning';
  lastSync?: string;
  dataPoints?: number;
  permissions: string[];
}

const connectedIntegrations: ConnectedIntegration[] = [
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync with Google Calendar to manage meetings, events, and schedules.',
    icon: 'GC',
    category: 'productivity',
    color: 'bg-blue-600',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg',
    connectedAt: '2025-01-15',
    status: 'active',
    lastSync: '2025-02-09T10:30:00',
    dataPoints: 127,
    permissions: ['Read calendar events', 'Create events', 'Modify events']
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Connect to Google Sheets for data analysis and spreadsheet management.',
    icon: 'GS',
    category: 'data',
    color: 'bg-green-600',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg',
    connectedAt: '2025-01-20',
    status: 'active',
    lastSync: '2025-02-09T09:15:00',
    dataPoints: 89,
    permissions: ['Read spreadsheets', 'Write to spreadsheets', 'Create new sheets']
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Connect to Notion to view and edit workspace content using the public Notion API.',
    icon: 'N',
    category: 'productivity',
    color: 'bg-black',
    logoUrl: 'https://www.notion.so/images/logo-ios.png',
    connectedAt: '2025-01-10',
    status: 'warning',
    lastSync: '2025-02-08T16:45:00',
    dataPoints: 234,
    permissions: ['Read pages', 'Create pages', 'Edit content', 'Manage database']
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Integrate with Slack to send notifications and manage team communication.',
    icon: 'S',
    category: 'communication',
    color: 'bg-purple-600',
    logoUrl: 'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png',
    connectedAt: '2025-02-01',
    status: 'error',
    lastSync: '2025-02-07T14:20:00',
    dataPoints: 56,
    permissions: ['Send messages', 'Read channels', 'Manage notifications']
  }
];

export function ConnectedIntegrations() {
  const [connectionStates, setConnectionStates] = useState<Record<string, boolean>>(
    connectedIntegrations.reduce((acc, integration) => ({
      ...acc,
      [integration.id]: true
    }), {})
  );

  const handleDisconnect = (integrationId: string) => {
    if (confirm('Are you sure you want to disconnect this integration? This will stop all data syncing.')) {
      setConnectionStates(prev => ({
        ...prev,
        [integrationId]: false
      }));
    }
  };

  const handleConfigure = (integrationId: string) => {
    console.log('Configure integration:', integrationId);
    // Navigate to configuration page
  };

  const getStatusIcon = (status: ConnectedIntegration['status']) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: ConnectedIntegration['status']) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800 text-xs h-5">Active</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs h-5">Warning</Badge>;
      case 'error':
        return <Badge variant="destructive" className="bg-red-100 text-red-800 text-xs h-5">Error</Badge>;
      default:
        return <Badge variant="outline" className="text-xs h-5">Unknown</Badge>;
    }
  };

  const connectedCount = Object.values(connectionStates).filter(Boolean).length;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Connected Integrations</h1>
            <p className="text-xs text-muted-foreground mt-1">
              {connectedCount} active integrations
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-2 h-7">
            <Activity className="h-3 w-3" />
            Activity
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {connectedIntegrations.filter(integration => connectionStates[integration.id]).length === 0 ? (
          <div className="text-center py-8">
            <ExternalLink className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <h3 className="text-sm font-medium text-foreground mb-1">No Connected Integrations</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Connect integrations to get started.
            </p>
            <Button size="sm">Browse Available</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {connectedIntegrations
              .filter(integration => connectionStates[integration.id])
              .map((integration) => (
                <div
                  key={integration.id}
                  className="bg-card border border-border rounded-lg p-3 hover:shadow-sm transition-all duration-200"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded border border-border flex items-center justify-center overflow-hidden bg-white">
                        {integration.logoUrl ? (
                          <img 
                            src={integration.logoUrl} 
                            alt={`${integration.name} logo`}
                            className="w-4 h-4 object-contain"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `<span class="text-foreground font-semibold text-xs">${integration.icon}</span>`;
                              }
                            }}
                          />
                        ) : (
                          <span className="text-foreground font-semibold text-xs">{integration.icon}</span>
                        )}
                      </div>
                      <h3 className="text-sm font-medium text-foreground truncate">{integration.name}</h3>
                    </div>
                    
                    {getStatusIcon(integration.status)}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {integration.description}
                  </p>

                  {/* Status */}
                  <div className="mb-3">
                    {getStatusBadge(integration.status)}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleConfigure(integration.id)}
                      className="h-6 px-2 text-xs flex-1"
                    >
                      <Settings className="h-3 w-3 mr-1" />
                      Settings
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDisconnect(integration.id)}
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <ZapOff className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Error Message */}
                  {integration.status === 'error' && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                      Connection failed. Please reconnect.
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
