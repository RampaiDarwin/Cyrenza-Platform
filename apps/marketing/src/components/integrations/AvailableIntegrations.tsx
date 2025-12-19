import { useState } from 'react';
import { 
  Search, 
  Zap, 
  ExternalLink,
  Star,
  Users,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dotted-dialog';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'productivity' | 'development' | 'communication' | 'data' | 'marketing' | 'finance';
  color: string;
  logoUrl?: string;
  isPopular?: boolean;
  isNew?: boolean;
  rating: number;
  installs: string;
  permissions: string[];
  features: string[];
}

const availableIntegrations: Integration[] = [
  {
    id: 'google-docs',
    name: 'Google Docs',
    description: 'Create, edit, and manage Google Docs files directly from your workspace.',
    icon: 'GD',
    category: 'productivity',
    color: 'bg-blue-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg',
    isPopular: true,
    rating: 4.8,
    installs: '50K+',
    permissions: ['Read documents', 'Create documents', 'Edit documents'],
    features: ['Document creation', 'Real-time collaboration', 'Template library', 'Export options']
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and manage files stored in your Google Drive account.',
    icon: 'GD',
    category: 'productivity',
    color: 'bg-green-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg',
    isPopular: true,
    rating: 4.9,
    installs: '100K+',
    permissions: ['Read files', 'Upload files', 'Manage folders'],
    features: ['File management', 'Folder organization', 'File sharing', 'Version control']
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Integrate with Gmail to manage emails and automate communication workflows.',
    icon: 'GM',
    category: 'communication',
    color: 'bg-red-500',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
    rating: 4.7,
    installs: '75K+',
    permissions: ['Read emails', 'Send emails', 'Manage labels'],
    features: ['Email automation', 'Template management', 'Schedule sending', 'Analytics']
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect with Zapier to automate workflows between different applications.',
    icon: 'Z',
    category: 'productivity',
    color: 'bg-orange-500',
    logoUrl: '/src/assets/zapier-logo.svg',
    rating: 4.6,
    installs: '25K+',
    permissions: ['Create workflows', 'Trigger events', 'Data transfer'],
    features: ['Workflow automation', 'Multi-app integration', 'Conditional logic', 'Monitoring']
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Connect to GitHub repositories for code management and collaboration.',
    icon: 'GH',
    category: 'development',
    color: 'bg-gray-800',
    logoUrl: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
    isNew: true,
    rating: 4.9,
    installs: '40K+',
    permissions: ['Read repositories', 'Create issues', 'Manage pull requests'],
    features: ['Repository management', 'Issue tracking', 'Code review', 'Release management']
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Send notifications and manage community interactions through Discord.',
    icon: 'D',
    category: 'communication',
    color: 'bg-indigo-600',
    logoUrl: 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6ca814282eca7172c6_icon_clyde_white_RGB.svg',
    rating: 4.5,
    installs: '30K+',
    permissions: ['Send messages', 'Read channels', 'Manage webhooks'],
    features: ['Bot integration', 'Channel management', 'Role automation', 'Event notifications']
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Integrate with Salesforce CRM for customer relationship management.',
    icon: 'SF',
    category: 'data',
    color: 'bg-gray-800',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg',
    isPopular: true,
    rating: 4.8,
    installs: '60K+',
    permissions: ['Read contacts', 'Create leads', 'Update opportunities'],
    features: ['Lead management', 'Contact sync', 'Opportunity tracking', 'Custom fields']
  },

  {
    id: 'quickbooks',
    name: 'QuickBooks',
    description: 'Integrate with QuickBooks for accounting and financial management.',
    icon: 'QB',
    category: 'finance',
    color: 'bg-green-700',
    logoUrl: 'https://plugin.intuitcdn.net/designsystem/assets/2019/04/29/qbo_logo_vertical_blue.svg',
    isNew: true,
    rating: 4.6,
    installs: '20K+',
    permissions: ['Read invoices', 'Create transactions', 'Access reports'],
    features: ['Invoice management', 'Expense tracking', 'Financial reporting', 'Tax preparation']
  },
  {
    id: 'airtable',
    name: 'Airtable',
    description: 'Connect to Airtable for flexible database and project management.',
    icon: 'AT',
    category: 'data',
    color: 'bg-yellow-600',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/airtable-1.svg',
    rating: 4.8,
    installs: '35K+',
    permissions: ['Read tables', 'Create records', 'Update fields'],
    features: ['Database management', 'Custom views', 'Collaboration tools', 'API access']
  },

  // CRM & Customer Management
  {
    id: 'pipedrive',
    name: 'Pipedrive',
    description: 'Sales-focused CRM with visual pipeline management and sales automation.',
    icon: 'PD',
    category: 'data',
    color: 'bg-green-600',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/pipedrive.svg',
    isPopular: true,
    rating: 4.6,
    installs: '25K+',
    permissions: ['Read deals', 'Create contacts', 'Update activities'],
    features: ['Visual sales pipeline', 'Activity scheduling', 'Sales reporting', 'Email integration']
  },
  {
    id: 'zoho-crm',
    name: 'Zoho CRM',
    description: 'Complete CRM solution with sales automation and customer analytics.',
    icon: 'ZC',
    category: 'data',
    color: 'bg-orange-600',
    logoUrl: 'https://www.zohowebstatic.com/sites/zweb/images/logos/zoho-logo.svg',
    rating: 4.4,
    installs: '40K+',
    permissions: ['Read leads', 'Create accounts', 'Update deals'],
    features: ['Lead scoring', 'Workflow automation', 'Analytics dashboard', 'Mobile CRM']
  },
  {
    id: 'freshworks-crm',
    name: 'Freshworks CRM',
    description: 'AI-powered CRM with sales automation and customer engagement tools.',
    icon: 'FC',
    category: 'data',
    color: 'bg-teal-600',
    logoUrl: 'https://www.freshworks.com/static-assets/images/common/company/logos/freshworks-logo.svg',
    isNew: true,
    rating: 4.5,
    installs: '18K+',
    permissions: ['Read contacts', 'Create deals', 'Update tasks'],
    features: ['AI-powered insights', 'Lead scoring', 'Email sequences', 'Phone integration']
  },
  {
    id: 'monday-crm',
    name: 'Monday CRM',
    description: 'Visual CRM platform with customizable workflows and team collaboration.',
    icon: 'MC',
    category: 'data',
    color: 'bg-purple-600',
    logoUrl: 'https://cdn.monday.com/images/logos/monday_logo_icon.png',
    rating: 4.3,
    installs: '22K+',
    permissions: ['Read boards', 'Create items', 'Update columns'],
    features: ['Visual workflows', 'Custom automations', 'Team collaboration', 'Time tracking']
  },
  {
    id: 'copper-crm',
    name: 'Copper CRM',
    description: 'Google Workspace native CRM with seamless G Suite integration.',
    icon: 'CC',
    category: 'data',
    color: 'bg-amber-600',
    logoUrl: 'https://copper.com/wp-content/uploads/2021/03/copper-logo.svg',
    rating: 4.4,
    installs: '15K+',
    permissions: ['Read people', 'Create companies', 'Update opportunities'],
    features: ['Google integration', 'Pipeline management', 'Email tracking', 'Reporting']
  },
  {
    id: 'microsoft-dynamics',
    name: 'Microsoft Dynamics 365',
    description: 'Enterprise CRM with deep Office 365 integration and advanced analytics.',
    icon: 'MD',
    category: 'data',
    color: 'bg-gray-900',
    logoUrl: 'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE4HNfv',
    isPopular: true,
    rating: 4.2,
    installs: '45K+',
    permissions: ['Read accounts', 'Create leads', 'Update opportunities'],
    features: ['Enterprise integration', 'AI insights', 'Advanced reporting', 'Marketing automation']
  },
  {
    id: 'insightly',
    name: 'Insightly',
    description: 'CRM with project management integration for service-based businesses.',
    icon: 'IN',
    category: 'data',
    color: 'bg-indigo-600',
    logoUrl: 'https://www.insightly.com/wp-content/uploads/2021/03/insightly-logo.svg',
    rating: 4.1,
    installs: '12K+',
    permissions: ['Read contacts', 'Create projects', 'Update opportunities'],
    features: ['Project integration', 'Contact management', 'Pipeline tracking', 'Custom fields']
  },
  {
    id: 'close-crm',
    name: 'Close CRM',
    description: 'Sales-focused CRM built for high-velocity inside sales teams.',
    icon: 'CL',
    category: 'data',
    color: 'bg-red-600',
    logoUrl: 'https://d36jcksde1wxzq.cloudfront.net/saasify/uploads/close-logo.svg',
    rating: 4.6,
    installs: '8K+',
    permissions: ['Read leads', 'Create calls', 'Update activities'],
    features: ['Built-in calling', 'Email sequences', 'SMS integration', 'Sales analytics']
  },
  {
    id: 'keap',
    name: 'Keap (Infusionsoft)',
    description: 'All-in-one CRM with marketing automation for small businesses.',
    icon: 'KP',
    category: 'data',
    color: 'bg-green-700',
    logoUrl: 'https://keap.com/keap-logo.svg',
    rating: 4.0,
    installs: '14K+',
    permissions: ['Read contacts', 'Create campaigns', 'Update tags'],
    features: ['Marketing automation', 'E-commerce integration', 'Appointment scheduling', 'Payment processing']
  }
];

const categories = [
  { id: 'all', name: 'All', count: availableIntegrations.length },
  { id: 'productivity', name: 'Productivity', count: availableIntegrations.filter(i => i.category === 'productivity').length },
  { id: 'development', name: 'Development', count: availableIntegrations.filter(i => i.category === 'development').length },
  { id: 'communication', name: 'Communication', count: availableIntegrations.filter(i => i.category === 'communication').length },
  { id: 'data', name: 'Data', count: availableIntegrations.filter(i => i.category === 'data').length },
  { id: 'marketing', name: 'Marketing', count: availableIntegrations.filter(i => i.category === 'marketing').length },
  { id: 'finance', name: 'Finance', count: availableIntegrations.filter(i => i.category === 'finance').length }
];

export function AvailableIntegrations() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'installs'>('name');

  const filteredIntegrations = availableIntegrations
    .filter(integration => {
      const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           integration.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'installs':
          return parseInt(b.installs.replace(/[^\d]/g, '')) - parseInt(a.installs.replace(/[^\d]/g, ''));
        default:
          return a.name.localeCompare(b.name);
      }
    });

  const handleConnect = (integration: Integration) => {
    setSelectedIntegration(integration);
    setShowConnectionModal(true);
  };

  const confirmConnection = () => {
    if (selectedIntegration) {
      // Simulate OAuth redirect
      const authUrls: Record<string, string> = {
        'google-docs': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/documents',
        'google-drive': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/drive',
        'gmail': 'https://accounts.google.com/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=https://www.googleapis.com/auth/gmail.modify',
        'github': 'https://github.com/login/oauth/authorize?client_id=your-client-id&redirect_uri=your-redirect&scope=repo',
        'discord': 'https://discord.com/api/oauth2/authorize?client_id=your-client-id&redirect_uri=your-redirect&response_type=code&scope=bot',
        'salesforce': 'https://login.salesforce.com/services/oauth2/authorize?client_id=your-client-id&redirect_uri=your-redirect&response_type=code',

        'quickbooks': 'https://appcenter.intuit.com/connect/oauth2?client_id=your-client-id&redirect_uri=your-redirect&scope=com.intuit.quickbooks.accounting',
        'airtable': 'https://airtable.com/oauth2/v1/authorize?client_id=your-client-id&redirect_uri=your-redirect&response_type=code',
        'zapier': 'https://zapier.com/platform/oauth-apps/authorize?client_id=your-client-id&redirect_uri=your-redirect'
      };

      const authUrl = authUrls[selectedIntegration.id];
      if (authUrl) {
        alert(`Redirecting to ${selectedIntegration.name} for authorization...`);
        // window.location.href = authUrl;
      }
    }
    setShowConnectionModal(false);
    setSelectedIntegration(null);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-3 w-3 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Available Integrations</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Browse and connect new integrations
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-7 text-xs"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2 py-1 border border-border rounded text-xs h-7 focus:ring-1 focus:ring-ring focus:border-ring"
          >
            <option value="name">Name</option>
            <option value="rating">Rating</option>
            <option value="installs">Popular</option>
          </select>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {filteredIntegrations.length === 0 ? (
          <div className="text-center py-8">
            <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <h3 className="text-sm font-medium text-foreground mb-1">No integrations found</h3>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {filteredIntegrations.map((integration) => (
              <div
                key={integration.id}
                className="bg-card border border-border rounded-lg p-3 hover:shadow-sm transition-all duration-200 relative"
              >
                {/* Badges */}
                <div className="absolute top-2 right-2 flex gap-1">
                  {integration.isPopular && (
                    <Badge variant="default" className="text-xs bg-orange-100 text-orange-800 h-4 px-1">
                      Popular
                    </Badge>
                  )}
                  {integration.isNew && (
                    <Badge variant="default" className="text-xs bg-green-100 text-green-800 h-4 px-1">
                      New
                    </Badge>
                  )}
                </div>

                {/* Icon and Title */}
                <div className="flex items-center gap-2 mb-2">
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
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground truncate text-sm">{integration.name}</h3>
                    <Badge variant="outline" className="text-xs h-4 capitalize">
                      {integration.category}
                    </Badge>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {renderStars(integration.rating)}
                    <span className="text-xs text-muted-foreground">
                      {integration.rating}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-2 w-2" />
                    {integration.installs}
                  </div>
                </div>

                {/* Connect Button */}
                <Button
                  onClick={() => handleConnect(integration)}
                  className="w-full h-6 text-xs"
                  size="sm"
                >
                  <Zap className="h-2 w-2 mr-1" />
                  Connect
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Connection Modal */}
      <Dialog open={showConnectionModal} onOpenChange={setShowConnectionModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedIntegration?.logoUrl ? (
                <img 
                  src={selectedIntegration.logoUrl} 
                  alt={selectedIntegration.name}
                  className="w-8 h-8 rounded"
                />
              ) : (
                <div className={`w-8 h-8 ${selectedIntegration?.color} rounded flex items-center justify-center text-white font-bold text-sm`}>
                  {selectedIntegration?.icon}
                </div>
              )}
              Connect to {selectedIntegration?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedIntegration && (
            <>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedIntegration.description}
                </p>

                {/* Features */}
                <div>
                  <h4 className="font-medium text-foreground mb-2">Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {selectedIntegration.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Permissions */}
                <div className="bg-muted/50 border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <h5 className="font-medium text-foreground">Required Permissions</h5>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {selectedIntegration.permissions.map((permission, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-muted-foreground rounded-full" />
                        {permission}
                      </li>
                    ))}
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
                  className="flex-1 gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Connect
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
