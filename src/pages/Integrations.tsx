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
    id: 'notion',
    name: 'Notion',
    description: 'Connect to Notion to view and edit workspace content using the public Notion API.',
    icon: 'N',
    isConnected: true,
    category: 'productivity',
    color: 'bg-black',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg'
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Integrate with Slack to send notifications and manage team communication.',
    icon: 'S',
    isConnected: false,
    category: 'communication',
    color: 'bg-purple-600',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg'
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
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and manage files stored in your Google Drive account.',
    icon: 'GD',
    isConnected: false,
    category: 'productivity',
    color: 'bg-primary-500',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg'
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
    color: 'bg-primary-600',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/trello/trello-plain.svg'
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
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Integrations</h1>
            <p className="text-sm text-gray-600">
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
                <h3 className="text-sm font-semibold text-gray-900">{integration.name}</h3>
                <span className={`text-xs font-medium ${
                  connectionStates[integration.id] ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {connectionStates[integration.id] ? 'Connected' : 'Not Connected'}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-xs mb-3 leading-relaxed line-clamp-2">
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
    </div>
  );
};
