import { useState } from 'react';
import { Search, Plus, Filter, Settings, Zap, ZapOff, ExternalLink } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  isConnected: boolean;
  category: 'productivity' | 'development' | 'communication' | 'data';
  color: string;
  logoUrl?: string;
}

const integrations: Integration[] = [
  {
    id: 'google-docs',
    name: 'Google Docs',
    description: 'Create, edit, and manage Google Docs files directly from your workspace.',
    icon: 'GD',
    isConnected: false,
    category: 'productivity',
    color: 'bg-blue-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg'
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync with Google Calendar to manage meetings, events, and schedules.',
    icon: 'GC',
    isConnected: true,
    category: 'productivity',
    color: 'bg-blue-600',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg'
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and manage files stored in your Google Drive account.',
    icon: 'GD',
    isConnected: false,
    category: 'productivity',
    color: 'bg-green-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg'
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Connect to Google Sheets for data analysis and spreadsheet management.',
    icon: 'GS',
    isConnected: true,
    category: 'data',
    color: 'bg-green-600',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg'
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Connect to Notion to view and edit workspace content using the public Notion API.',
    icon: 'N',
    isConnected: true,
    category: 'productivity',
    color: 'bg-black',
    logoUrl: 'https://www.notion.so/images/logo-ios.png'
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Integrate with Gmail to manage emails and automate communication workflows.',
    icon: 'GM',
    isConnected: false,
    category: 'communication',
    color: 'bg-red-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg'
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect with Zapier to automate workflows between different applications.',
    icon: 'Z',
    isConnected: false,
    category: 'productivity',
    color: 'bg-orange-500',
    logoUrl: '/src/assets/zapier-logo.svg'
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Integrate with Slack to send notifications and manage team communication.',
    icon: 'S',
    isConnected: false,
    category: 'communication',
    color: 'bg-purple-600',
    logoUrl: 'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png'
  }
];

const categories = [
  { id: 'all', name: 'All', count: integrations.length },
  { id: 'productivity', name: 'Productivity', count: integrations.filter(i => i.category === 'productivity').length },
  { id: 'development', name: 'Development', count: integrations.filter(i => i.category === 'development').length },
  { id: 'communication', name: 'Communication', count: integrations.filter(i => i.category === 'communication').length },
  { id: 'data', name: 'Data', count: integrations.filter(i => i.category === 'data').length },
];

export const Integrations: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [connectionStates, setConnectionStates] = useState<Record<string, boolean>>(
    integrations.reduce((acc, integration) => ({
      ...acc,
      [integration.id]: integration.isConnected
    }), {})
  );

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const connectedCount = Object.values(connectionStates).filter(Boolean).length;

  const handleConnect = (integration: Integration) => {
    if (connectionStates[integration.id]) {
      // Disconnect
      setConnectionStates(prev => ({
        ...prev,
        [integration.id]: false
      }));
    } else {
      // Show connection modal
      setSelectedIntegration(integration);
      setShowConnectionModal(true);
    }
  };

  const confirmConnection = () => {
    if (selectedIntegration) {
      // Simulate OAuth redirect
      const authUrls: Record<string, string> = {
        'google-docs': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/documents',
        'google-calendar': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/calendar',
        'google-drive': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/drive',
        'google-sheets': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/spreadsheets',
        'gmail': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/gmail.modify',
        'notion': 'https://api.notion.com/v1/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&response_type=code',
        'slack': 'https://slack.com/oauth/v2/authorize?client_id=your-client-id&scope=chat:write,channels:read&redirect_uri=your-redirect',
        'zapier': 'https://zapier.com/platform/oauth-apps/authorize?client_id=your-client-id&redirect_uri=your-redirect'
      };

      // In a real app, redirect to OAuth provider
      const authUrl = authUrls[selectedIntegration.id];
      if (authUrl) {
        alert(`Redirecting to ${selectedIntegration.name} for authorization...`);
        // window.location.href = authUrl;
      }

      // For demo purposes, just mark as connected
      setConnectionStates(prev => ({
        ...prev,
        [selectedIntegration.id]: true
      }));
    }
    setShowConnectionModal(false);
    setSelectedIntegration(null);
  };

  const toggleConnection = (integrationId: string) => {
    const integration = integrations.find(i => i.id === integrationId);
    if (integration) {
      handleConnect(integration);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="heading-tertiary text-gray-900">Integrations</h1>
            <p className="text-body-small text-gray-600">
              Manage your integrations and connected tools ({connectedCount} connected)
            </p>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm">
            <Plus size={14} />
            Add Integration
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors text-sm">
            <Filter size={14} />
            Filter
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-gray-900 text-white shadow-md transform scale-[1.02]'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {category.name}
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${
                  selectedCategory === category.id
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {category.count}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Integration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {filteredIntegrations.map((integration) => (
          <div
            key={integration.id}
            className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg transition-all duration-200 relative"
          >
            {/* Connection Status Indicator */}
            <div className="absolute top-2 right-2">
              <div className={`w-2 h-2 rounded-full ${
                connectionStates[integration.id] ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            </div>

            {/* Icon and Title */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-md border border-gray-200 flex items-center justify-center overflow-hidden bg-white">
                {integration.logoUrl ? (
                  <img 
                    src={integration.logoUrl} 
                    alt={`${integration.name} logo`}
                    className="w-5 h-5 object-contain"
                    onError={(e) => {
                      // Fallback to text if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<span class="text-gray-600 font-semibold text-xs">${integration.icon}</span>`;
                      }
                    }}
                  />
                ) : (
                  <span className="text-gray-600 font-semibold text-xs">{integration.icon}</span>
                )}
              </div>
              <div>
                <h3 className="text-label text-gray-900">{integration.name}</h3>
                <span className={`text-caption font-medium ${
                  connectionStates[integration.id] ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {connectionStates[integration.id] ? 'Connected' : 'Not Connected'}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-caption mb-3 leading-relaxed line-clamp-2">
              {integration.description}
            </p>

            {/* Bottom Section */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                  {integration.category}
                </span>
              </div>
              
              {/* Toggle Button */}
              <button
                onClick={() => toggleConnection(integration.id)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-all ${
                  connectionStates[integration.id]
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                    : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                }`}
              >
                {connectionStates[integration.id] ? (
                  <>
                    <ZapOff size={10} />
                    Disconnect
                  </>
                ) : (
                  <>
                    <Zap size={10} />
                    Connect
                  </>
                )}
              </button>
            </div>

            {/* Settings Button for Connected Integrations */}
            {connectionStates[integration.id] && (
              <button className="absolute top-1.5 left-1.5 p-0.5 text-gray-400 hover:text-gray-600 transition-colors z-10">
                <Settings size={10} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredIntegrations.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-3">
            <Search size={32} className="mx-auto" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">No integrations found</h3>
          <p className="text-sm text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}

      {/* Connection Modal */}
      <Dialog open={showConnectionModal} onOpenChange={setShowConnectionModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Connect to {selectedIntegration?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedIntegration && (
            <>
              <div className="flex items-center gap-3 mb-4">
                {selectedIntegration.logoUrl ? (
                  <img 
                    src={selectedIntegration.logoUrl} 
                    alt={selectedIntegration.name}
                    className="w-10 h-10 rounded"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`w-10 h-10 ${selectedIntegration.color} rounded flex items-center justify-center text-white font-bold text-sm ${selectedIntegration.logoUrl ? 'hidden' : ''}`}>
                  {selectedIntegration.icon}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{selectedIntegration.name}</h4>
                  <p className="text-sm text-gray-600 capitalize">{selectedIntegration.category}</p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  {selectedIntegration.description}
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <h5 className="font-medium text-gray-900 mb-2">Permission Requirements:</h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Access and manage your {selectedIntegration.name} data</li>
                    <li>• Read and write permissions for seamless integration</li>
                    <li>• Cyrenza will only access data necessary for the integration</li>
                  </ul>
                </div>
              </div>

              <DialogFooter className="gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowConnectionModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmConnection}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <ExternalLink size={16} />
                  Connect to {selectedIntegration.name}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
