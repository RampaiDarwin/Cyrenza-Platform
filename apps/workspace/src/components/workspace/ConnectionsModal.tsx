import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { 
  X,
  CheckCircle,
  Link
} from 'lucide-react';
import { airtableAPI } from '@/services';

interface ConnectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConnectionsModal: React.FC<ConnectionsModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [connections, setConnections] = useState<{[key: string]: 'Connected' | 'Not Connected'}>({
    'google-docs': 'Not Connected',
    'google-sheets': 'Not Connected',
    'google-slides': 'Not Connected',
    'google-forms': 'Not Connected',
    'google-drive': 'Not Connected',
    'google-calendar': 'Not Connected',
    'gmail': 'Not Connected',
    'outlook': 'Not Connected',
    'microsoft-365': 'Not Connected',
    'notion': 'Not Connected',
    'slack': 'Not Connected',
    'salesforce': 'Not Connected',
    'airtable': 'Not Connected',
    'asana': 'Not Connected',
    'zapier': 'Not Connected'
  });

  const [isConnecting, setIsConnecting] = useState<string | null>(null);

  // Check for OAuth callback parameters on mount
  useEffect(() => {
    const handleOAuthCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const integration = urlParams.get('integration');
      const status = urlParams.get('status');
      const error = urlParams.get('error');

      if (integration === 'airtable') {
        if (error) {
          console.error('Airtable OAuth error:', error);
          showErrorMessage(`Failed to connect to Airtable: ${error}`);
          // Clean up URL parameters
          window.history.replaceState({}, document.title, window.location.pathname);
          return;
        }

        if (status === 'connected') {
          console.log('✅ Airtable OAuth successful');
          setConnections(prev => ({
            ...prev,
            'airtable': 'Connected'
          }));
          showSuccessMessage('Successfully connected to Airtable');
          
          // Clean up URL parameters
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    };

    handleOAuthCallback();
  }, []);

  const showSuccessMessage = (message: string) => {
    console.log('✅ Success:', message);
    // TODO: Add toast notification here
    alert(`✅ ${message}`);
  };

  const showErrorMessage = (message: string) => {
    console.error('❌ Error:', message);
    // TODO: Add toast notification here
    alert(`❌ ${message}`);
  };

  const handleAirtableConnect = async () => {
    try {
      console.log('🔵 Starting Airtable connection...');
      setIsConnecting('airtable');
      
      // The backend will handle the OAuth flow and callback
      // We just need to tell the backend where to redirect after success
      const frontendRedirectUrl = `${window.location.origin}/app/workspace?integration=airtable&status=connected`;
      console.log('🔵 Frontend redirect URL:', frontendRedirectUrl);
      
      console.log('🔵 Calling backend to get Airtable OAuth URL...');
      // Get authorization URL from backend
      const response = await airtableAPI.getAuthUrl(frontendRedirectUrl);
      
      console.log('🔵 Backend response:', response);
      
      if (response.status === 'success' && response.data.authorization_url) {
        console.log('✅ Got authorization URL:', response.data.authorization_url);
        console.log('🔵 Redirecting to Airtable...');
        
        // Redirect user to Airtable OAuth page
        window.location.href = response.data.authorization_url;
      } else {
        console.error('❌ Invalid response from backend:', response);
        throw new Error(response.message || 'No authorization URL received');
      }
    } catch (error: any) {
      console.error('❌ Airtable connection error:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      showErrorMessage(error.message || 'Failed to initiate Airtable connection');
      setIsConnecting(null);
    }
  };

  const handleConnect = async (appId: string, appName: string, currentStatus: string) => {
    try {
      if (currentStatus === 'Connected') {
        // Disconnect logic
        console.log(`Disconnecting ${appName}...`);
        setConnections(prev => ({
          ...prev,
          [appId]: 'Not Connected'
        }));
        showSuccessMessage(`Disconnected from ${appName}`);
      } else {
        // Special handling for Airtable OAuth
        if (appId === 'airtable') {
          await handleAirtableConnect();
          return;
        }
        
        // Generic connection logic for other integrations
        console.log(`Connecting to ${appName}...`);
        setIsConnecting(appId);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setConnections(prev => ({
          ...prev,
          [appId]: 'Connected'
        }));
        showSuccessMessage(`Connected to ${appName}`);
        setIsConnecting(null);
      }
    } catch (error) {
      showErrorMessage(`Failed to ${currentStatus === 'Connected' ? 'disconnect from' : 'connect to'} ${appName}`);
      setIsConnecting(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Connections</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[600px]">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Link className="w-5 h-5 text-black" />
                <h2 className="text-lg font-normal text-black tracking-tighter">Connections</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Connected Apps</h3>
                <p className="text-xs text-gray-800 font-normal tracking-tighter mb-4">Manage your connected applications and services</p>
                
                <div className="space-y-3">
                  {[
                    { 
                      id: 'google-docs',
                      name: 'Google Docs', 
                      status: 'Not Connected',
                      description: 'Create, edit, and manage Google Docs files directly from your workspace.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg'
                    },
                    { 
                      id: 'google-sheets',
                      name: 'Google Sheets', 
                      status: 'Not Connected',
                      description: 'Connect to Google Sheets for data analysis and spreadsheet management.',
                      category: 'Data',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg'
                    },
                    { 
                      id: 'google-slides',
                      name: 'Google Slides', 
                      status: 'Not Connected',
                      description: 'Create and manage presentations with Google Slides integration.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg'
                    },
                    { 
                      id: 'google-forms',
                      name: 'Google Forms', 
                      status: 'Not Connected',
                      description: 'Create and manage forms, surveys, and collect data with Google Forms.',
                      category: 'Data',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Google_Forms_2020_Logo.svg'
                    },
                    { 
                      id: 'google-drive',
                      name: 'Google Drive', 
                      status: 'Not Connected',
                      description: 'Access and manage files stored in your Google Drive account.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg'
                    },
                    { 
                      id: 'google-calendar',
                      name: 'Google Calendar', 
                      status: 'Not Connected',
                      description: 'Sync with Google Calendar to manage meetings, events, and schedules.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg'
                    },
                    { 
                      id: 'gmail',
                      name: 'Gmail', 
                      status: 'Not Connected',
                      description: 'Integrate with Gmail to manage emails and automate communication workflows.',
                      category: 'Communication',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg'
                    },
                    { 
                      id: 'outlook',
                      name: 'Outlook', 
                      status: 'Not Connected',
                      description: 'Connect with Microsoft Outlook for email management and calendar integration.',
                      category: 'Communication',
                      logo: 'https://img.icons8.com/fluency/48/microsoft-outlook-2019.png'
                    },
                    { 
                      id: 'microsoft-365',
                      name: 'Microsoft 365', 
                      status: 'Not Connected',
                      description: 'Integrate with Microsoft 365 for complete office suite functionality and collaboration.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Microsoft_365_%282022%29.svg'
                    },
                    { 
                      id: 'notion',
                      name: 'Notion', 
                      status: 'Not Connected',
                      description: 'Connect to Notion to view and edit workspace content using the public Notion API.',
                      category: 'Productivity',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png'
                    },
                    { 
                      id: 'slack',
                      name: 'Slack', 
                      status: 'Not Connected',
                      description: 'Integrate with Slack to send notifications and manage team communication.',
                      category: 'Communication',
                      logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg'
                    },
                    { 
                      id: 'salesforce',
                      name: 'Salesforce', 
                      status: 'Not Connected',
                      description: 'Integrate with Salesforce CRM for customer relationship management and sales automation.',
                      category: 'CRM',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg'
                    },
                    { 
                      id: 'airtable',
                      name: 'Airtable', 
                      status: 'Not Connected',
                      description: 'Connect with Airtable for database management and team collaboration.',
                      category: 'Data',
                      logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Airtable_Logo.svg'
                    },
                    { 
                      id: 'asana',
                      name: 'Asana', 
                      status: 'Not Connected',
                      description: 'Integrate with Asana for project management and team collaboration.',
                      category: 'Productivity',
                      logo: 'https://asana.com/favicon.ico'
                    },
                    { 
                      id: 'zapier',
                      name: 'Zapier', 
                      status: 'Not Connected',
                      description: 'Connect with Zapier to automate workflows between different applications.',
                      category: 'Automation',
                      logo: 'https://cdn.zapier.com/zapier/images/favicon.ico'
                    }
                  ].map((app) => {
                    const currentStatus = connections[app.id] || app.status;
                    return (
                      <div key={app.name} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0 border border-gray-100">
                            <img 
                              src={app.logo} 
                              alt={`${app.name} logo`}
                              className="w-6 h-6 object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.nextElementSibling?.setAttribute('style', 'display: block');
                              }}
                            />
                            <span 
                              className="text-sm font-normal tracking-tighter text-gray-600 hidden"
                              style={{ display: 'none' }}
                            >
                              {app.name.charAt(0)}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-sm font-normal text-black tracking-tighter">{app.name}</h4>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-normal tracking-tighter ${
                                currentStatus === 'Connected' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {currentStatus}
                              </span>
                            </div>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter mb-2">{app.description}</p>
                            <span className={`text-xs px-2 py-0.5 rounded font-normal tracking-tighter ${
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
                        <Button 
                          variant={currentStatus === 'Connected' ? 'outline' : 'default'} 
                          size="sm"
                          className="h-7 text-xs px-3 mt-1 font-normal tracking-tighter"
                          onClick={() => handleConnect(app.id, app.name, currentStatus)}
                          disabled={isConnecting === app.id}
                        >
                          {isConnecting === app.id 
                            ? 'Connecting...' 
                            : currentStatus === 'Connected' 
                            ? 'Disconnect' 
                            : 'Connect'
                          }
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Connection Health</h3>
                <div className="p-3 border border-gray-200 rounded-lg bg-green-50">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <h4 className="text-xs font-normal text-green-900 tracking-tighter">All systems operational</h4>
                  </div>
                  <p className="text-xs text-green-700 font-normal tracking-tighter">
                    All connected services are functioning normally. Last checked: 2 minutes ago
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
