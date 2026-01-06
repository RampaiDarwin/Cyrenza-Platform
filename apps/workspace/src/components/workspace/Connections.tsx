import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { 
  useThemeStore,
  useRecordsStore
} from '@/stores';

/**
 * Connections Component
 * 
 * Connections is a standalone section for managing external system integrations.
 * It provides OAuth connections, secrets, and permissions management.
 */
export function Connections() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [showTypesDropdown, setShowTypesDropdown] = useState(false);
  
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  
  // Use records store for connections data
  const {
    connections,
    initializeRecords,
    connectService,
    disconnectService
  } = useRecordsStore();

  // Initialize records data on mount
  useEffect(() => {
    initializeRecords();
  }, [initializeRecords]);

  // Connections data with categories
  const connectionsData = useMemo(() => [
    { id: 'google-docs', name: 'Google Docs', description: 'Create, edit, and manage Google Docs files directly from your workspace.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg' },
    { id: 'google-sheets', name: 'Google Sheets', description: 'Connect to Google Sheets for data analysis and spreadsheet management.', category: 'Data', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg' },
    { id: 'google-slides', name: 'Google Slides', description: 'Create and manage presentations with Google Slides integration.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg' },
    { id: 'google-forms', name: 'Google Forms', description: 'Create and manage forms, surveys, and collect data with Google Forms.', category: 'Data', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Google_Forms_2020_Logo.svg' },
    { id: 'google-drive', name: 'Google Drive', description: 'Access and manage files stored in your Google Drive account.', category: 'Productivity', logo: '/Logos/drive.svg' },
    { id: 'google-calendar', name: 'Google Calendar', description: 'Sync with Google Calendar to manage meetings, events, and schedules.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg' },
    { id: 'gmail', name: 'Gmail', description: 'Integrate with Gmail to manage emails and automate communication workflows.', category: 'Communication', logo: '/Logos/gmail.svg' },
    { id: 'outlook', name: 'Outlook', description: 'Connect with Microsoft Outlook for email management and calendar integration.', category: 'Communication', logo: '/Logos/microsoft-outlook.svg' },
    { id: 'microsoft-365', name: 'Microsoft 365', description: 'Integrate with Microsoft 365 for complete office suite functionality and collaboration.', category: 'Productivity', logo: '/Logos/microsoft.svg' },
    { id: 'notion', name: 'Notion', description: 'Connect to Notion to view and edit workspace content using the public Notion API.', category: 'Productivity', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png' },
    { id: 'slack', name: 'Slack', description: 'Integrate with Slack to send notifications and manage team communication.', category: 'Communication', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg' },
    { id: 'salesforce', name: 'Salesforce', description: 'Integrate with Salesforce CRM for customer relationship management and sales automation.', category: 'CRM', logo: '/Logos/salesforce.svg' },
    { id: 'airtable', name: 'Airtable', description: 'Connect with Airtable for database management and team collaboration.', category: 'Data', logo: '/Logos/airtable.svg' },
    { id: 'asana', name: 'Asana', description: 'Integrate with Asana for project management and team collaboration.', category: 'Productivity', logo: 'https://asana.com/favicon.ico' },
    { id: 'zapier', name: 'Zapier', description: 'Connect with Zapier to automate workflows between different applications.', category: 'Automation', logo: 'https://cdn.zapier.com/zapier/images/favicon.ico' }
  ], []);

  // Get unique categories for filter
  const categories = useMemo(() => {
    const cats = new Set(connectionsData.map(c => c.category));
    return Array.from(cats);
  }, [connectionsData]);

  // Filtered connections
  const filteredConnections = useMemo(() => {
    return connectionsData.filter(app => {
      const matchesSearch = searchQuery === '' || 
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedTypes.length === 0 || 
        selectedTypes.includes(app.category);
      return matchesSearch && matchesType;
    });
  }, [connectionsData, searchQuery, selectedTypes]);

  const toggleConnection = async (connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (connection?.isConnected) {
      await disconnectService(connectionId);
    } else {
      await connectService(connectionId);
    }
  };

  const toggleTypeFilter = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  return (
    <div className={`h-full overflow-y-auto overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        
        {/* Header with Title */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-2xl font-normal tracking-tighter mb-1 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Connections
              </h1>
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                External system integrations
              </p>
            </div>
          </div>
        </div>

        {/* Connections Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Search Bar and Type Filter */}
          <div className="flex items-center gap-3 mb-6">
            <div className="relative w-64">
              <input
                type="text"
                placeholder="Find connections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all ${
                  isDark 
                    ? 'bg-[#252525] text-gray-100 placeholder-gray-500' 
                    : 'bg-gray-50 text-gray-900 placeholder-gray-400'
                }`}
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
            </div>

            {/* Category Filter */}
            <div className="relative">
              <button
                onClick={() => setShowTypesDropdown(!showTypesDropdown)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors ${
                  isDark 
                    ? 'bg-[#1a1a1a] text-gray-300 hover:bg-[#252525]' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${selectedTypes.length > 0 ? (isDark ? 'ring-1 ring-gray-500' : 'ring-1 ring-gray-400') : ''}`}
              >
                {selectedTypes.length > 0 ? `${selectedTypes.length} selected` : 'All categories'}
                <svg className={`w-3 h-3 transition-transform ${showTypesDropdown ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
              {showTypesDropdown && (
                <div className={`absolute left-0 mt-1 w-44 py-1 border shadow-lg z-10 ${
                  isDark ? 'bg-[#1a1a1a] border-[#3a3a3a]' : 'bg-white border-gray-200'
                }`}>
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => toggleTypeFilter(category)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors ${
                        isDark 
                          ? 'text-gray-300 hover:bg-[#252525]' 
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {category}
                      {selectedTypes.includes(category) && (
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 6L9 17l-5-5"/>
                        </svg>
                      )}
                    </button>
                  ))}
                  {selectedTypes.length > 0 && (
                    <>
                      <div className={`my-1 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-200'}`} />
                      <button
                        onClick={() => setSelectedTypes([])}
                        className={`w-full px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors text-left ${
                          isDark 
                            ? 'text-gray-400 hover:bg-[#252525]' 
                            : 'text-gray-500 hover:bg-gray-100'
                        }`}
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Connections Grid */}
          <div className="grid md:grid-cols-3 gap-1">
            {filteredConnections.map((app) => {
              const connection = connections.find(c => c.id === app.id);
              const isConnected = connection?.isConnected || false;
              return (
                <div
                  key={app.id}
                  className={`relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg group ${
                    isDark ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'
                  }`}
                >
                  {/* Logo and Toggle at top */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                      <img 
                        src={app.logo} 
                        alt={`${app.name} logo`}
                        className="w-8 h-8 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                    
                    {/* Connect/Connected Button */}
                    <button
                      onClick={() => toggleConnection(app.id)}
                      className={`px-2 py-1 text-xs font-normal tracking-tighter transition-colors border ${
                        isConnected 
                          ? isDark ? 'bg-[#252525] text-gray-300 border-[#3a3a3a] hover:bg-[#2a2a2a]' : 'bg-white text-gray-700 border-gray-100 hover:bg-gray-50'
                          : isDark ? 'bg-[#2a2a2a] text-gray-300 border-[#3a3a3a] hover:bg-[#333]' : 'bg-gray-200 text-gray-700 border-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      {isConnected ? 'Connected' : 'Connect'}
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`heading-quaternary text-left ${isDark ? 'text-gray-100' : 'text-black'}`}>
                        {app.name}
                      </h3>
                      {isConnected && (
                        <span className="text-caption text-green-600">●</span>
                      )}
                    </div>
                    <p className={`text-body-small text-left line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                      {app.description}
                    </p>
                  </div>

                  {/* Category badge at bottom */}
                  <div className={`mt-auto pt-3 border-t ${isDark ? 'border-[#3a3a3a]' : 'border-gray-300'}`}>
                    <span className={`text-caption px-2 py-0.5 font-normal tracking-tighter ${
                      app.category === 'Productivity' 
                        ? 'bg-blue-100 text-blue-700'
                        : app.category === 'Communication'
                        ? 'bg-purple-100 text-purple-700'
                        : app.category === 'Data'
                        ? 'bg-green-100 text-green-700'
                        : app.category === 'CRM'
                        ? 'bg-orange-100 text-orange-700'
                        : app.category === 'Automation'
                        ? 'bg-pink-100 text-pink-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {app.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredConnections.length === 0 && (
            <div className={`text-center py-16 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              <p className="text-sm font-normal tracking-tighter">No connections found</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
