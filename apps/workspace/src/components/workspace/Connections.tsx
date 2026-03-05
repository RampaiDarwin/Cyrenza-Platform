import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { useConnectionsStore } from '@/stores';
import type { Connection } from '@/stores/connections/types';

/**
 * Connections Component
 * 
 * Connections is a standalone section for managing external system integrations.
 * It provides OAuth connections, secrets, and permissions management.
 */
export function Connections() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Use connections store for connections data
  const connectionsMap = useConnectionsStore((state) => state.connections);
  const fetchConnections = useConnectionsStore((state) => state.fetchConnections);
  const startOAuth = useConnectionsStore((state) => state.startOAuth);
  const deleteConnection = useConnectionsStore((state) => state.deleteConnection);
  
  // Convert Map to array for easier iteration
  const connections = Array.from(connectionsMap.values());

  // Initialize connections data on mount
  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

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

  // Filtered connections
  const filteredConnections = useMemo(() => {
    return connectionsData.filter(app => {
      return searchQuery === '' || 
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [connectionsData, searchQuery]);

  const toggleConnection = async (connectionId: string) => {
    const connection = connections.find((c: Connection) => c.connection_id === connectionId || c.provider === connectionId);
    if (connection?.status === 'connected') {
      await deleteConnection(connection.connection_id);
    } else {
      // Start OAuth flow for connecting
      await startOAuth({
        provider: connectionId as never,
        redirect_uri: window.location.origin + '/oauth/callback',
      });
    }
  };

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-6">
          Connect and manage third-party services to extend your workspace capabilities.
        </p>

        {/* Connections Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Search Bar and Type Filter */}
          <div className="grid md:grid-cols-3 gap-1 mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Find connections..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Connections Grid */}
          <div className="grid md:grid-cols-3 gap-1">
            {filteredConnections.map((app) => {
              const connection = connections.find((c: Connection) => c.connection_id === app.id || c.provider === app.id);
              const isConnected = connection?.status === 'connected';
              return (
                <div
                  key={app.id}
                  className="relative p-4 border h-48 flex flex-col transition-all duration-300 hover:shadow-lg group bg-card border-border"
                >
                  {/* Logo and Toggle at top */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                      <img 
                        src={app.logo} 
                        alt={`${app.name} logo`}
                        className="w-8 h-8 object-contain"
                        onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                    
                    {/* Connect/Connected Button */}
                    <button
                      onClick={() => toggleConnection(app.id)}
                      className={`px-2 py-1 text-xs font-normal tracking-tighter transition-colors border ${
                        isConnected 
                          ? 'bg-muted text-foreground border-border hover:bg-accent' 
                          : 'bg-accent text-foreground border-border hover:bg-muted'
                      }`}
                    >
                      {isConnected ? 'Connected' : 'Connect'}
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="heading-quaternary text-left text-foreground">
                        {app.name}
                      </h3>
                      {isConnected && (
                        <span className="text-caption text-green-600">●</span>
                      )}
                    </div>
                    <p className="text-body-small text-left line-clamp-2 text-muted-foreground">
                      {app.description}
                    </p>
                  </div>

                  {/* Category badge at bottom */}
                  <div className="mt-auto pt-3 border-t border-border">
                    <span className={`text-caption px-2 py-0.5 font-normal tracking-tighter ${
                      app.category === 'Productivity' 
                        ? 'bg-teal-100 text-teal-700'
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
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-sm font-normal tracking-tighter">No connections found</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
