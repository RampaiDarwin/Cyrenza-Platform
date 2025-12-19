import { useState } from 'react';
import { Search, Plus, Filter, Settings, Zap, ZapOff } from 'lucide-react';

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
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg'
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync with Google Calendar to manage meetings, events, and schedules.',
    icon: 'GC',
    isConnected: true,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg'
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and manage files stored in your Google Drive account.',
    icon: 'GD',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg'
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Connect to Google Sheets for data analysis and spreadsheet management.',
    icon: 'GS',
    isConnected: true,
    category: 'data',
    color: 'bg-gray-100',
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
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg'
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect with Zapier to automate workflows between different applications.',
    icon: 'Z',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://logo.clearbit.com/zapier.com'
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
  },
  {
    id: 'outlook',
    name: 'Outlook',
    description: 'Connect with Microsoft Outlook for email management and calendar integration.',
    icon: 'OL',
    isConnected: false,
    category: 'communication',
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg'
  },
  {
    id: 'asana',
    name: 'Asana',
    description: 'Integrate with Asana for project management and team collaboration.',
    icon: 'AS',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://asana.com/favicon.ico'
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Integrate with Salesforce CRM for customer relationship management and sales automation.',
    icon: 'SF',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg'
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Connect with Dropbox for cloud storage and file synchronization.',
    icon: 'DB',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://logo.clearbit.com/dropbox.com'
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    description: 'Integrate with Microsoft 365 for complete office suite functionality and collaboration.',
    icon: 'M365',
    isConnected: false,
    category: 'productivity',
    color: 'bg-gray-100',
    logoUrl: 'https://logo.clearbit.com/office.com'
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Connect to GitHub repositories for code management and version control.',
    icon: 'G',
    isConnected: true,
    category: 'development',
    color: 'bg-gray-800',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg'
  },
  {
    id: 'airtable',
    name: 'Airtable',
    description: 'Connect to Airtable bases to manage structured data and workflows.',
    icon: 'A',
    isConnected: false,
    category: 'data',
    color: 'bg-orange-400',
    logoUrl: 'https://seeklogo.com/images/A/airtable-logo-216B9AF035-seeklogo.com.png'
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Access Figma files and design assets for collaborative design workflows.',
    icon: 'F',
    isConnected: true,
    category: 'development',
    color: 'bg-purple-500',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg'
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Integrate with Discord servers for community management and notifications.',
    icon: 'D',
    isConnected: false,
    category: 'communication',
    color: 'bg-indigo-600',
    logoUrl: 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6a49cf127bf92de1e2_icon_clyde_blurple_RGB.png'
  },
  {
    id: 'trello',
    name: 'Trello',
    description: 'Connect to Trello boards for task and project management.',
    icon: 'T',
    isConnected: false,
    category: 'productivity',
    color: 'bg-blue-600',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/trello/trello-plain.svg'
  }
];

const categories = [
  { id: 'all', name: 'All', count: integrations.length },
  { id: 'productivity', name: 'Productivity', count: integrations.filter(i => i.category === 'productivity').length },
  { id: 'development', name: 'Development', count: integrations.filter(i => i.category === 'development').length },
  { id: 'communication', name: 'Communication', count: integrations.filter(i => i.category === 'communication').length },
  { id: 'data', name: 'Data', count: integrations.filter(i => i.category === 'data').length }
];

export default function Connections() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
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

  const toggleConnection = (integrationId: string) => {
    setConnectionStates(prev => ({
      ...prev,
      [integrationId]: !prev[integrationId]
    }));
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="heading-tertiary text-gray-900">Connections</h1>
            <p className="text-gray-600">
              Manage your integrations and connected tools ({connectedCount} connected)
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
            <Plus size={16} />
            Add Integration
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter size={16} />
            Filter
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-3 mb-6">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shadow-sm ${
                selectedCategory === category.id
                  ? 'bg-gray-900 text-white shadow-lg transform scale-[1.02]'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <span className="flex items-center gap-2">
                {category.name}
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredIntegrations.map((integration) => (
          <div
            key={integration.id}
            className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-all duration-200 relative"
          >
            {/* Connection Status Indicator */}
            <div className="absolute top-3 right-3">
              <div className={`w-2.5 h-2.5 rounded-full ${
                connectionStates[integration.id] ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            </div>

            {/* Icon and Title */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden bg-white">
                {integration.logoUrl ? (
                  <img 
                    src={integration.logoUrl} 
                    alt={`${integration.name} logo`}
                    className="w-6 h-6 object-contain"
                    onError={(e) => {
                      // Fallback to text if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<span class="text-gray-600 font-semibold text-sm">${integration.icon}</span>`;
                      }
                    }}
                  />
                ) : (
                  <span className="text-gray-600 font-semibold text-sm">{integration.icon}</span>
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
            <p className="text-gray-600 text-caption mb-4 leading-relaxed line-clamp-3">
              {integration.description}
            </p>

            {/* Bottom Section */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize">
                  {integration.category}
                </span>
              </div>
              
              {/* Toggle Button */}
              <button
                onClick={() => toggleConnection(integration.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  connectionStates[integration.id]
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                    : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                }`}
              >
                {connectionStates[integration.id] ? (
                  <>
                    <ZapOff size={12} />
                    Disconnect
                  </>
                ) : (
                  <>
                    <Zap size={12} />
                    Connect
                  </>
                )}
              </button>
            </div>

            {/* Settings Button for Connected Integrations */}
            {connectionStates[integration.id] && (
              <button className="absolute top-2 left-2 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10">
                <Settings size={12} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredIntegrations.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search size={48} className="mx-auto" />
          </div>
          <h3 className="heading-quaternary text-gray-900 mb-2">No integrations found</h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
}
