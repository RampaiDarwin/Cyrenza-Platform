import React, { useState } from 'react';
import { 
  User, 
  Building2, 
  CreditCard, 
  Shield, 
  Globe, 
  Bell, 
  Key, 
  Download,
  Settings,
  Smartphone,
  Clock,
  Users,
  Zap,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  ArrowUpRight
} from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

export const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showApiKey, setShowApiKey] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'company', label: 'Company Settings', icon: Building2 },
    { id: 'billing', label: 'Plan & Billing', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  // Dropdown options
  const timezoneOptions = [
    { value: 'UTC-8', label: 'UTC-8 (Pacific Time)' },
    { value: 'UTC-5', label: 'UTC-5 (Eastern Time)' },
    { value: 'UTC+0', label: 'UTC+0 (GMT)' },
    { value: 'UTC+1', label: 'UTC+1 (Central European Time)' }
  ];

  const industryOptions = [
    { value: 'technology', label: 'Technology' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'finance', label: 'Finance' },
    { value: 'ecommerce', label: 'E-commerce' },
    { value: 'other', label: 'Other' }
  ];

  const companySizeOptions = [
    { value: '1-10', label: '1-10 employees' },
    { value: '11-50', label: '11-50 employees' },
    { value: '51-200', label: '51-200 employees' },
    { value: '201-1000', label: '201-1000 employees' },
    { value: '1000+', label: '1000+ employees' }
  ];

  const sessionExpirationOptions = [
    { value: '30min', label: '30 minutes' },
    { value: '1hour', label: '1 hour' },
    { value: '4hours', label: '4 hours' },
    { value: '8hours', label: '8 hours' },
    { value: '24hours', label: '24 hours' },
    { value: 'never', label: 'Never' }
  ];

  const [formData, setFormData] = useState({
    timezone: 'UTC-8',
    industry: 'technology',
    companySize: '1-10',
    sessionExpiration: '1hour'
  });

  const ProfileTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Tooltip content="Your first name as it appears on your account" position="top" size="sm">
              <label className="block text-xs font-medium text-foreground mb-1">
                First Name
              </label>
            </Tooltip>
            <input
              type="text"
              defaultValue="John"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-xs"
            />
          </div>
          <div>
            <Tooltip content="Your last name as it appears on your account" position="top" size="sm">
              <label className="block text-xs font-medium text-foreground mb-1">
                Last Name
              </label>
            </Tooltip>
            <input
              type="text"
              defaultValue="Doe"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-xs"
            />
          </div>
          <div>
            <Tooltip content="Email address for account access and notifications" position="top" size="sm">
              <label className="block text-xs font-medium text-foreground mb-1">
                Email Address
              </label>
            </Tooltip>
            <input
              type="email"
              defaultValue="john.doe@company.com"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-xs"
            />
          </div>
          <div>
            <Tooltip content="Your local timezone for scheduling and notifications" position="top" size="sm">
              <label className="flex text-xs font-medium text-foreground mb-1 items-center gap-1">
                <Globe className="w-3 h-3" />
                Timezone
              </label>
            </Tooltip>
            <InlineDropdown
              options={timezoneOptions}
              value={formData.timezone}
              onChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
              className="text-xs"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Notification Preferences
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-foreground">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Receive updates about your AI employees and tasks</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-foreground">Task Completion Alerts</p>
              <p className="text-xs text-muted-foreground">Get notified when AI employees complete tasks</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-foreground">Weekly Reports</p>
              <p className="text-xs text-muted-foreground">Receive weekly productivity and usage summaries</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="px-3 py-1.5 bg-foreground text-background rounded-md hover:opacity-90 transition-opacity text-xs font-medium">
          Save Changes
        </button>
      </div>
    </div>
  );

  const CompanyTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Company Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Company Name
            </label>
            <input
              type="text"
              defaultValue="Acme Corporation"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Industry
            </label>
            <InlineDropdown
              options={industryOptions}
              value={formData.industry}
              onChange={(value) => setFormData(prev => ({ ...prev, industry: value }))}
              className="text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Company Size
            </label>
            <InlineDropdown
              options={companySizeOptions}
              value={formData.companySize}
              onChange={(value) => setFormData(prev => ({ ...prev, companySize: value }))}
              className="text-xs"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Website
            </label>
            <input
              type="url"
              defaultValue="https://acme.com"
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Key className="w-4 h-4" />
          API Keys
        </h3>
        <div className="bg-muted rounded-md p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-medium text-foreground">Production API Key</p>
              <p className="text-xs text-muted-foreground">Use this key for production integrations</p>
            </div>
            <button
              onClick={() => setShowApiKey(!showApiKey)}
              className="p-1 border border-border rounded hover:bg-background transition-colors"
            >
              {showApiKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-2 py-1 bg-background border border-border rounded text-xs font-mono">
              {showApiKey ? 'cyrz_prod_1234567890abcdef...' : '••••••••••••••••••••••••••••••••'}
            </code>
            <button className="px-2 py-1 border border-border rounded hover:bg-background transition-colors text-xs">
              Copy
            </button>
            <button className="px-2 py-1 border border-border rounded hover:bg-background transition-colors text-xs">
              Regenerate
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Users className="w-4 h-4" />
          Sub-users
          <span className="text-xs bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">Coming Soon</span>
        </h3>
        <div className="bg-muted rounded-md p-4 text-center">
          <Users className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs text-muted-foreground mb-1">Sub-user Management</p>
          <p className="text-xs text-muted-foreground">Add team members and manage their access to your AI workforce.</p>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="px-3 py-1.5 bg-foreground text-background rounded-md hover:opacity-90 transition-opacity text-xs font-medium">
          Save Changes
        </button>
      </div>
    </div>
  );

  const BillingTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Current Plan</h3>
        <div className="bg-muted rounded-md p-3 border-l-4 border-foreground">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-foreground">Enterprise Plan</h4>
            <span className="bg-foreground text-background px-2 py-0.5 rounded-full text-xs font-medium">Active</span>
          </div>
          <p className="text-muted-foreground text-xs mb-2">Unlimited AI employees, advanced analytics, priority support</p>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-foreground font-medium">$99/month</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Billed annually</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Next billing: Feb 15, 2025</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Usage This Month
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-background border border-border rounded-md p-3">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-foreground">Tasks Completed</span>
            </div>
            <div className="text-lg font-bold text-foreground">1,247</div>
            <div className="text-xs text-muted-foreground">of ∞ included</div>
          </div>
          <div className="bg-background border border-border rounded-md p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-medium text-foreground">Agent Hours</span>
            </div>
            <div className="text-lg font-bold text-foreground">342</div>
            <div className="text-xs text-muted-foreground">of ∞ included</div>
          </div>
          <div className="bg-background border border-border rounded-md p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-purple-500" />
              <span className="text-xs font-medium text-foreground">Active Employees</span>
            </div>
            <div className="text-lg font-bold text-foreground">12</div>
            <div className="text-xs text-muted-foreground">of ∞ available</div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Plan Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button className="p-3 border border-border rounded-md hover:bg-muted transition-colors text-left">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-xs font-medium text-foreground">Upgrade Plan</h4>
              <ArrowUpRight className="w-3 h-3 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">Access more features and increased limits</p>
          </button>
          <button className="p-3 border border-border rounded-md hover:bg-muted transition-colors text-left">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-xs font-medium text-foreground">Add Seats</h4>
              <Users className="w-3 h-3 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">Invite more team members to your workspace</p>
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Download className="w-4 h-4" />
          Invoice History
        </h3>
        <div className="space-y-2">
          {[
            { date: 'Jan 15, 2025', amount: '$99.00', status: 'Paid' },
            { date: 'Dec 15, 2024', amount: '$99.00', status: 'Paid' },
            { date: 'Nov 15, 2024', amount: '$99.00', status: 'Paid' }
          ].map((invoice, index) => (
            <div key={index} className="flex items-center justify-between p-2 border border-border rounded-md">
              <div className="flex items-center gap-2">
                <div>
                  <p className="text-xs font-medium text-foreground">{invoice.date}</p>
                  <p className="text-xs text-muted-foreground">Enterprise Plan</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">{invoice.amount}</span>
                <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">{invoice.status}</span>
                <button className="p-1 border border-border rounded hover:bg-muted transition-colors">
                  <Download className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SecurityTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Two-Factor Authentication</h3>
        <div className="bg-muted rounded-md p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-medium text-foreground">2FA Status</p>
              <p className="text-xs text-muted-foreground">
                {twoFactorEnabled ? 'Your account is protected with 2FA' : 'Secure your account with two-factor authentication'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {twoFactorEnabled ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
              )}
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={twoFactorEnabled} 
                  onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
              </label>
            </div>
          </div>
          {twoFactorEnabled && (
            <div className="mt-2 pt-2 border-t border-border">
              <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                View Recovery Codes
              </button>
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Active Sessions</h3>
        <div className="space-y-2">
          {[
            { device: 'MacBook Pro', location: 'San Francisco, CA', current: true, lastActive: 'Now' },
            { device: 'iPhone 15', location: 'San Francisco, CA', current: false, lastActive: '2 hours ago' },
            { device: 'Chrome Browser', location: 'New York, NY', current: false, lastActive: '1 day ago' }
          ].map((session, index) => (
            <div key={index} className="flex items-center justify-between p-2 border border-border rounded-md">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-muted rounded flex items-center justify-center">
                  <Settings className="w-3 h-3 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">
                    {session.device}
                    {session.current && <span className="ml-1 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Current</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{session.location} • {session.lastActive}</p>
                </div>
              </div>
              {!session.current && (
                <button className="text-xs text-red-600 hover:text-red-700">
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Session Settings
        </h3>
        <div className="bg-muted rounded-md p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-foreground">Session Expiration</p>
              <p className="text-xs text-muted-foreground">Automatically log out after period of inactivity</p>
            </div>
            <InlineDropdown
              options={sessionExpirationOptions}
              value={formData.sessionExpiration}
              onChange={(value) => setFormData(prev => ({ ...prev, sessionExpiration: value }))}
              className="text-xs w-32"
            />
          </div>
        </div>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-md p-3">
        <h4 className="text-xs font-medium text-red-900 mb-2">Danger Zone</h4>
        <p className="text-xs text-red-700 mb-2">These actions cannot be undone. Please proceed with caution.</p>
        <div className="space-y-2">
          <button className="w-full px-2 py-1.5 border border-red-300 text-red-700 rounded hover:bg-red-100 transition-colors text-xs">
            Revoke All Sessions
          </button>
          <button className="w-full px-2 py-1.5 border border-red-300 text-red-700 rounded hover:bg-red-100 transition-colors text-xs">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab />;
      case 'company':
        return <CompanyTab />;
      case 'billing':
        return <BillingTab />;
      case 'security':
        return <SecurityTab />;
      default:
        return <ProfileTab />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground mb-2">Account Settings</h1>
        <p className="text-muted-foreground">Manage your profile, company settings, billing, and security preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Sidebar Navigation */}
        <div className="lg:w-56">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-colors text-sm ${
                    activeTab === tab.id
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-background border border-border rounded-md p-4">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};
