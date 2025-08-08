import React, { useState, useEffect } from 'react';
import { 
  User, 
  Building2, 
  CreditCard, 
  Shield, 
  Globe, 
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
  ArrowUpRight,
  Bell,
  Plus,
  X,
  MoreVertical
} from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

export const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showApiKey, setShowApiKey] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showAddSeatsDialog, setShowAddSeatsDialog] = useState(false);
  const [inviteEmails, setInviteEmails] = useState(['']);
  const [selectedSeats, setSelectedSeats] = useState(1);
  const [subUsers, setSubUsers] = useState([
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      role: 'Team Lead',
      status: 'active',
      lastActive: '2 hours ago',
      joinedDate: '2025-01-15'
    },
    {
      id: '2', 
      name: 'Mike Chen',
      email: 'mike.chen@company.com',
      role: 'Developer',
      status: 'active',
      lastActive: '1 day ago',
      joinedDate: '2025-01-10'
    },
    {
      id: '3',
      name: 'Lisa Rodriguez',
      email: 'lisa.rodriguez@company.com', 
      role: 'Designer',
      status: 'inactive',
      lastActive: '1 week ago',
      joinedDate: '2025-01-05'
    }
  ]);
  const [showUserMenu, setShowUserMenu] = useState<string | null>(null);
  const [showEditUserDialog, setShowEditUserDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showRemoveUserDialog, setShowRemoveUserDialog] = useState(false);
  const [showRevokeConfirmDialog, setShowRevokeConfirmDialog] = useState(false);
  const [sessionToRevoke, setSessionToRevoke] = useState<any>(null);

  // Handle escape key to close modal
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showAddSeatsDialog) {
        setShowAddSeatsDialog(false);
      }
    };

    if (showAddSeatsDialog) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [showAddSeatsDialog]);

  // Handle click outside to close user menu
  useEffect(() => {
    const handleClickOutside = () => {
      setShowUserMenu(null);
    };

    if (showUserMenu) {
      // Add a small delay to prevent immediate closing
      const timeoutId = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('click', handleClickOutside);
      };
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showUserMenu]);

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

  // Handle adding email fields for invites
  const addEmailField = () => {
    setInviteEmails([...inviteEmails, '']);
  };

  const removeEmailField = (index: number) => {
    if (inviteEmails.length > 1) {
      setInviteEmails(inviteEmails.filter((_, i) => i !== index));
    }
  };

  const updateEmail = (index: number, value: string) => {
    const updated = [...inviteEmails];
    updated[index] = value;
    setInviteEmails(updated);
  };

  const handleSendInvites = () => {
    const validEmails = inviteEmails.filter(email => email.trim() && email.includes('@'));
    if (validEmails.length > 0) {
      // Here you would typically send the invites to your backend
      console.log('Sending invites to:', validEmails);
      console.log('Number of seats:', selectedSeats);
      
      // Reset form and close dialog
      setInviteEmails(['']);
      setSelectedSeats(1);
      setShowAddSeatsDialog(false);
      
      // Show success message (you might want to add a toast notification here)
      alert(`Invites sent to ${validEmails.length} email(s)`);
    } else {
      alert('Please enter at least one valid email address');
    }
  };

  const handleRevokeSession = (session: any) => {
    setSessionToRevoke(session);
    setShowRevokeConfirmDialog(true);
  };

  const confirmRevokeSession = () => {
    console.log('Revoking session:', sessionToRevoke);
    // Simulate API call
    setTimeout(() => {
      setShowRevokeConfirmDialog(false);
      setSessionToRevoke(null);
      // Remove session from the list
      // In a real app, you'd update the sessions state here
    }, 1000);
  };

  const handleRevokeAllSessions = () => {
    if (confirm('Are you sure you want to revoke all active sessions? You will be logged out on all devices except this one.')) {
      console.log('Revoking all sessions');
      // Simulate API call
      // In a real app, this would revoke all sessions except the current one
    }
  };

  // User management functions
  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setShowEditUserDialog(true);
    setShowUserMenu(null);
  };

  const handleRemoveUser = (user: any) => {
    setSelectedUser(user);
    setShowRemoveUserDialog(true);
    setShowUserMenu(null);
  };

  const handleUpdateUserRole = (userId: string, newRole: string) => {
    setSubUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ));
    setShowEditUserDialog(false);
    setSelectedUser(null);
  };

  const handleRemoveUserConfirm = () => {
    if (selectedUser) {
      setSubUsers(prev => prev.filter(user => user.id !== selectedUser.id));
      setShowRemoveUserDialog(false);
      setSelectedUser(null);
    }
  };

  const handleToggleUserStatus = (userId: string) => {
    setSubUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ));
    setShowUserMenu(null);
  };

  const ProfileTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-label text-foreground mb-3">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Tooltip content="Your first name as it appears on your account" position="top" size="sm">
              <label className="block text-caption font-medium text-foreground mb-1">
                First Name
              </label>
            </Tooltip>
            <input
              type="text"
              defaultValue="John"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-caption"
            />
          </div>
          <div>
            <Tooltip content="Your last name as it appears on your account" position="top" size="sm">
              <label className="block text-caption font-medium text-foreground mb-1">
                Last Name
              </label>
            </Tooltip>
            <input
              type="text"
              defaultValue="Doe"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-caption"
            />
          </div>
          <div>
            <Tooltip content="Email address for account access and notifications" position="top" size="sm">
              <label className="block text-caption font-medium text-foreground mb-1">
                Email Address
              </label>
            </Tooltip>
            <input
              type="email"
              defaultValue="john.doe@company.com"
              className="w-full px-2.5 py-1.5 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-transparent text-caption"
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
        <h3 className="text-label text-foreground mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Notification Preferences
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-caption font-medium text-foreground">Email Notifications</p>
              <p className="text-caption text-muted-foreground">Receive updates about your AI employees and tasks</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-caption font-medium text-foreground">Task Completion Alerts</p>
              <p className="text-caption text-muted-foreground">Get notified when AI employees complete tasks</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-foreground"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-caption font-medium text-foreground">Weekly Reports</p>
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-medium text-foreground flex items-center gap-2">
            <Users className="w-4 h-4" />
            Sub-users
          </h3>
          <span className="text-xs text-muted-foreground">
            {subUsers.length} team member{subUsers.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="space-y-3">
          {subUsers.map((user) => (
            <div key={user.id} className="bg-muted rounded-md p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-600">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-foreground">{user.role}</p>
                  <p className="text-xs text-muted-foreground">Active {user.lastActive}</p>
                </div>
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className={`text-xs ${user.status === 'active' ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {user.status}
                  </span>
                </div>
                <div className="relative">
                  <button 
                    data-dropdown-trigger
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowUserMenu(showUserMenu === user.id ? null : user.id);
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                  
                  {showUserMenu === user.id && (
                    <div 
                      data-dropdown
                      className="absolute right-0 top-6 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[160px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="py-1">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <Settings className="h-3 w-3" />
                          Edit Role
                        </button>
                        <button
                          onClick={() => handleToggleUserStatus(user.id)}
                          className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          {user.status === 'active' ? (
                            <>
                              <AlertTriangle className="h-3 w-3" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-3 w-3" />
                              Activate
                            </>
                          )}
                        </button>
                        <hr className="my-1" />
                        <button
                          onClick={() => handleRemoveUser(user)}
                          className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <X className="h-3 w-3" />
                          Remove User
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {subUsers.length === 0 && (
            <div className="bg-muted rounded-md p-4 text-center">
              <Users className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
              <p className="text-xs text-muted-foreground mb-1">No team members yet</p>
              <p className="text-xs text-muted-foreground">
                Use "Add Seats" to invite team members to your workspace
              </p>
            </div>
          )}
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
          <button 
            onClick={() => setShowAddSeatsDialog(true)}
            className="p-3 border border-border rounded-md hover:bg-muted transition-colors text-left"
          >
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
                <button 
                  onClick={() => handleRevokeSession(session)}
                  className="text-xs text-red-600 hover:text-red-700"
                >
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
          <button 
            onClick={handleRevokeAllSessions}
            className="w-full px-2 py-1.5 border border-red-300 text-red-700 rounded hover:bg-red-100 transition-colors text-xs"
          >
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
        <h1 className="heading-tertiary text-foreground mb-1">Account Settings</h1>
        <p className="text-body-small text-muted-foreground">Manage your profile, company settings, billing, and security preferences.</p>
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

      {/* Add Seats Dialog */}
      {showAddSeatsDialog && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowAddSeatsDialog(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="heading-tertiary text-gray-900">Add Team Members</h2>
              <button
                onClick={() => setShowAddSeatsDialog(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">
              {/* Description */}
              <p className="text-sm text-gray-600">
                Invite team members to your workspace. Each member will get their own seat and access to your AI employees.
              </p>

              {/* Number of Seats */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of seats to add
                </label>
                <InlineDropdown
                  options={[
                    { value: '1', label: '1 seat' },
                    { value: '2', label: '2 seats' },
                    { value: '3', label: '3 seats' },
                    { value: '4', label: '4 seats' },
                    { value: '5', label: '5 seats' },
                    { value: '10', label: '10 seats' },
                    { value: '15', label: '15 seats' },
                    { value: '20', label: '20 seats' }
                  ]}
                  value={selectedSeats.toString()}
                  onChange={(value) => setSelectedSeats(Number(value))}
                  placeholder="Select number of seats"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Additional cost: ${selectedSeats * 15}/month per seat
                </p>
              </div>

              {/* Email Invitations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Invite team members by email
                </label>
                <div className="space-y-2">
                  {inviteEmails.map((email, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => updateEmail(index, e.target.value)}
                        placeholder="team.member@company.com"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
                      />
                      {inviteEmails.length > 1 && (
                        <button
                          onClick={() => removeEmailField(index)}
                          className="px-3 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove email"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addEmailField}
                    className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add another email
                  </button>
                </div>
              </div>

              {/* Billing Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Billing Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current plan:</span>
                    <span className="text-gray-900">$99/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Additional seats ({selectedSeats}):</span>
                    <span className="text-gray-900">+${selectedSeats * 15}/month</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-gray-900">New total:</span>
                      <span className="text-gray-900">${99 + (selectedSeats * 15)}/month</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowAddSeatsDialog(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendInvites}
                  className="px-4 py-2 bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                  Send Invites & Add Seats
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Dialog */}
      {showEditUserDialog && selectedUser && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowEditUserDialog(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="heading-tertiary text-gray-900">Edit User Role</h2>
              <button
                onClick={() => setShowEditUserDialog(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">
                    {selectedUser.name.split(' ').map((n: string) => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{selectedUser.name}</p>
                  <p className="text-xs text-gray-500">{selectedUser.email}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role & Permissions
                </label>
                <InlineDropdown
                  options={[
                    { value: 'Team Member', label: 'Team Member - Basic access' },
                    { value: 'Team Lead', label: 'Team Lead - Extended access' },
                    { value: 'Admin', label: 'Admin - Full access' },
                    { value: 'Viewer', label: 'Viewer - Read-only access' }
                  ]}
                  value={selectedUser.role}
                  onChange={(newRole) => handleUpdateUserRole(selectedUser.id, newRole)}
                  placeholder="Select role"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Role determines what actions this team member can perform
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowEditUserDialog(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowEditUserDialog(false)}
                className="px-4 py-2 bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove User Dialog */}
      {showRemoveUserDialog && selectedUser && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowRemoveUserDialog(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="heading-tertiary text-gray-900">Remove User</h2>
              <button
                onClick={() => setShowRemoveUserDialog(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-red-600">
                    {selectedUser.name.split(' ').map((n: string) => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{selectedUser.name}</p>
                  <p className="text-xs text-gray-500">{selectedUser.email}</p>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-800">Remove team member</p>
                    <p className="text-xs text-red-600 mt-1">
                      This will remove {selectedUser.name} from your workspace and revoke their access to all AI employees and tasks. This action cannot be undone.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowRemoveUserDialog(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRemoveUserConfirm}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
              >
                Remove User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Session Confirmation Dialog */}
      {showRevokeConfirmDialog && sessionToRevoke && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowRevokeConfirmDialog(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="heading-tertiary text-gray-900">Revoke Session</h2>
              <button
                onClick={() => setShowRevokeConfirmDialog(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Confirm Session Revocation</p>
                    <p className="text-xs text-yellow-600 mt-1">
                      This will immediately log out the device "{sessionToRevoke.device}" from your account. 
                      The user will need to log in again to access Cyrenza.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-gray-700">
                <p><strong>Device:</strong> {sessionToRevoke.device}</p>
                <p><strong>Location:</strong> {sessionToRevoke.location}</p>
                <p><strong>Last Active:</strong> {sessionToRevoke.lastActive}</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowRevokeConfirmDialog(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmRevokeSession}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
              >
                Revoke Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
