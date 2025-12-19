import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormInput } from '@/components/ui/form';
import { InlineDropdown } from '@/components/ui/InlineDropdown';
import { 
  X,
  Bell,
  Shield,
  Settings as SettingsIcon,
  Users,
  Monitor,
  Briefcase,
  Download,
  UserPlus,
  Share2,
  AlertTriangle,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

// Import types only
import {
  type NotificationSettings,
  type SecuritySettings,
} from '@/utils/api';
import { useWorkspace } from '@/store/workspace';
import { agentsService, settingsService } from '@/services';
import type { Agent } from '@/services/agents.service';
import { useAutoSave } from '@/hooks/useAutoSave';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'preferences' | 'notifications' | 'people' | 'security' | 'ai-employees'>('general');
  
  // REMOVED: Integrations & Billing state - they have separate modals now
  // const [integrations, setIntegrations] = useState<any[]>([]);
  // const [billingInfo, setBillingInfo] = useState<any>(null);
  // const [isLoadingIntegrations, setIsLoadingIntegrations] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  
  // Auto-save integration
  const { autoSave, flush } = useAutoSave();

  // Flush pending saves on modal close
  useEffect(() => {
    if (!isOpen) {
      flush();
    }
  }, [isOpen, flush]);
  
  // ==================== PHASE 4: AI AGENT INTEGRATION ====================
  const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
  const [isLoadingAgents, setIsLoadingAgents] = useState(false);
  const [agentStats, setAgentStats] = useState<Record<string, any>>({});

  // Load agent data
  useEffect(() => {
    const loadAgentData = async () => {
      if (activeTab !== 'ai-employees') return;
      
      setIsLoadingAgents(true);
      try {
        const agents = await agentsService.listAllAgents({});
        setAvailableAgents(agents);
        
        // Load performance metrics for each agent
        const stats: Record<string, any> = {};
        await Promise.all(
          agents.slice(0, 5).map(async (agent) => {
            try {
              const metrics = await agentsService.getAgentPerformanceMetrics(agent.id, '30d');
              stats[agent.id] = metrics;
            } catch (error) {
              console.error(`Failed to load metrics for ${agent.id}:`, error);
            }
          })
        );
        setAgentStats(stats);
        
        console.log(' Loaded', agents.length, 'agents with stats');
      } catch (error) {
        console.error(' Failed to load agent data:', error);
      } finally {
        setIsLoadingAgents(false);
      }
    };
    loadAgentData();
  }, [activeTab]);
  // ==================== END PHASE 4 ====================
  
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  // User and company data will be loaded from the auth store when needed
  const [preferences, setPreferences] = useState({
    theme: 'system',
    language: 'en',
    startWeekOnMonday: true,
    autoTimezone: true,
    timezone: 'UTC-8'
  });
  
  // Get workspace functions
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  
  // REMOVED: Integrations and Billing tabs - they have their own separate modals
  // Load integrations and billing when those tabs are accessed
  // useEffect(() => {
  //   const loadIntegrationsAndBilling = async () => {
  //     if (!currentWorkspace?.id) return;
  //     
  //     if (activeTab === 'integrations') {
  //       setIsLoadingIntegrations(true);
  //       try {
  //         const integrationsData = await settingsService.getIntegrations(currentWorkspace.id);
  //         setIntegrations(Array.isArray(integrationsData) ? integrationsData : []);
  //       } catch (error) {
  //         console.error('❌ Failed to load integrations:', error);
  //         setIntegrations([]);
  //       } finally {
  //         setIsLoadingIntegrations(false);
  //       }
  //     }
  //     
  //     if (activeTab === 'billing') {
  //       try {
  //         const billing = await settingsService.getBilling(currentWorkspace.id);
  //         setBillingInfo(billing);
  //       } catch (error) {
  //         console.error('❌ Failed to load billing:', error);
  //       }
  //     }
  //   };
  //   
  //   loadIntegrationsAndBilling();
  // }, [activeTab, currentWorkspace?.id]);

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'preferences', label: 'Preferences', icon: Monitor },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'people', label: 'People', icon: Users },
    { id: 'ai-employees', label: 'AI Employees', icon: Users },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const timezoneOptions = [
    { value: 'UTC-8', label: 'UTC-8 (Pacific Time)' },
    { value: 'UTC-7', label: 'UTC-7 (Mountain Time)' },
    { value: 'UTC-6', label: 'UTC-6 (Central Time)' },
    { value: 'UTC-5', label: 'UTC-5 (Eastern Time)' },
    { value: 'UTC+0', label: 'UTC+0 (Greenwich Mean Time)' },
    { value: 'UTC+1', label: 'UTC+1 (Central European Time)' },
  ];

  const sessionTimeoutOptions = [
    { value: '15min', label: '15 minutes' },
    { value: '30min', label: '30 minutes' },
    { value: '1hour', label: '1 hour' },
    { value: '4hours', label: '4 hours' },
    { value: '8hours', label: '8 hours' },
    { value: '24hours', label: '24 hours' },
    { value: 'never', label: 'Never' },
  ];

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      if (!currentWorkspace?.id) {
        console.error('No workspace ID available');
        setLoading(false);
        return;
      }

      try {
        // Get workspace settings from unified service (for future use)
        // For now, using default notification settings
        // TODO: Map workspace settings to notification preferences when backend supports it
        
        // Extract notifications from workspace settings  
        const notificationsData: NotificationSettings = {
          email: true,
          push: true,
          sms: false,
          taskUpdates: true,
          aiAlerts: true,
          weeklyReports: false,
          marketingEmails: false,
        };

        // Extract security settings (use defaults as backend doesn't track these in workspace settings)
        const securityData: SecuritySettings = {
          twoFactorEnabled: false,
          sessionTimeout: '30min',
          autoLogout: true,
          passwordLastChanged: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          loginAttempts: 0,
        };

        setNotifications(notificationsData);
        setSecurity(securityData);
        
        // Set workspace name from current workspace
        setWorkspaceName(currentWorkspace?.name || 'My Workspace');
      } catch (error) {
        console.error('Failed to load settings data:', error);
        // Set default values on error
        setNotifications({
          email: true,
          push: true,
          sms: false,
          taskUpdates: true,
          aiAlerts: true,
          weeklyReports: false,
          marketingEmails: false,
        });
        setSecurity({
          twoFactorEnabled: false,
          sessionTimeout: '30min',
          autoLogout: true,
          passwordLastChanged: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          loginAttempts: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      loadData();
    }
  }, [isOpen, currentWorkspace]);

  const handleNotificationChange = async (key: keyof NotificationSettings, value: boolean) => {
    if (!notifications || !currentWorkspace?.id) return;

    // Optimistic update
    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);

    // Silent auto-save with 2-second debounce
    autoSave.settings('user', {
      notifications: updatedNotifications
    });

    try {
      // Update workspace settings with new notification preferences
      await settingsService.update(currentWorkspace.id, {
        notifications: {
          email: updatedNotifications.email,
          push: updatedNotifications.push,
        }
      });
      showSuccessMessage('Notification settings updated');
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      // Revert optimistic update on error
      setNotifications(prev => prev ? { ...prev, [key]: !value } : null);
      showErrorMessage('Failed to update notification settings');
    }
  };

  const handleSecuritySubmit = async (updates: Partial<SecuritySettings>) => {
    // Optimistic update
    const updatedSecurity = security ? { ...security, ...updates } : null;
    setSecurity(updatedSecurity);

    // Silent auto-save with 2-second debounce
    if (updatedSecurity) {
      autoSave.settings('user', {
        security: updatedSecurity
      });
    }

    try {
      // Security settings are client-side only for now
      // Backend workspace settings don't include these fields yet
      showSuccessMessage('Security settings updated');
    } catch (error) {
      console.error('Failed to update security settings:', error);
      // Revert optimistic update on error
      setSecurity(prev => {
        if (!prev) return null;
        const reverted = { ...prev };
        Object.keys(updates).forEach(key => {
          if (key in reverted) {
            (reverted as any)[key] = !(updates as any)[key];
          }
        });
        return reverted;
      });
      showErrorMessage('Failed to update security settings');
    }
  };

  const handleWorkspaceNameChange = async () => {
    if (!currentWorkspace || !workspaceName.trim()) return;

    setSaving(true);
    try {
      await updateWorkspace(currentWorkspace.id, { name: workspaceName.trim() });
      showSuccessMessage('Workspace name updated');
    } catch (error) {
      console.error('Failed to update workspace name:', error);
      showErrorMessage('Failed to update workspace name');
    } finally {
      setSaving(false);
    }
  };

  const handlePreferenceChange = (key: string, value: any) => {
    const updatedPreferences = { ...preferences, [key]: value };
    setPreferences(updatedPreferences);
    
    // Silent auto-save with 2-second debounce
    autoSave.settings('user', {
      preferences: updatedPreferences
    });
    
    // Also save to backend
    savePreferences({ [key]: value });
  };

  const savePreferences = async (updates: Partial<typeof preferences>) => {
    try {
      // In a real app, you'd save this to user preferences API
      console.log('Saving preferences:', updates);
      showSuccessMessage('Preferences updated');
    } catch (error) {
      console.error('Failed to save preferences:', error);
      showErrorMessage('Failed to save preferences');
    }
  };

  const showSuccessMessage = (message: string) => {
    // You can implement a toast notification here
    console.log('Success:', message);
  };

  const showErrorMessage = (message: string) => {
    // You can implement a toast notification here
    console.error('Error:', message);
  };

  const handleExportWorkspace = async () => {
    try {
      setSaving(true);
      console.log('Exporting workspace content...');
      
      // In a real app, this would call an API to export workspace data
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate file download
      const exportData = {
        workspace: currentWorkspace,
        exportedAt: new Date().toISOString(),
        format: 'JSON'
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentWorkspace?.name || 'workspace'}-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      showSuccessMessage('Workspace exported successfully');
    } catch (error) {
      console.error('Export failed:', error);
      showErrorMessage('Failed to export workspace');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

        <div className="flex h-[600px]">
          {/* Sidebar */}
          <div className="w-56 bg-gray-50 border-r border-gray-200 p-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-normal text-black tracking-tighter">Settings</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-md transition-colors text-xs font-normal tracking-tighter ${
                      activeTab === tab.id
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-4 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <>
                {activeTab === 'general' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black mb-3 tracking-tighter">Workspace settings</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-normal text-gray-800 mb-1 block tracking-tighter">Name</label>
                          <FormInput
                            label=""
                            value={workspaceName}
                            onChange={(e) => setWorkspaceName(e.target.value)}
                            onBlur={handleWorkspaceNameChange}
                            placeholder="Enter workspace name"
                            description="You can use your organization or company name. Keep it simple."
                            className="text-sm font-normal tracking-tighter"
                          />
                        </div>
                        
                        <div>
                          <label className="text-xs font-normal text-gray-800 mb-1 block tracking-tighter">Icon</label>
                          <div className="flex items-center gap-2 p-2 border border-gray-200 rounded-md bg-gray-50">
                            <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                              <Briefcase className="w-3 h-3 text-blue-600" />
                            </div>
                            <span className="text-xs text-gray-800 font-normal tracking-tighter">Upload an image or pick an emoji. It will show up in your sidebar and notifications.</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Referrals</h3>
                      <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Share Cyrenza with others</h4>
                        <p className="text-xs text-gray-800 font-normal tracking-tighter mb-2">Refer people to Cyrenza and get discounts on your subscription</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 font-normal tracking-tighter">0 redemptions</span>
                          <Button size="sm" variant="outline" className="h-6 text-xs font-normal tracking-tighter">
                            <Share2 className="w-3 h-3 mr-1" />
                            Share
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Trusted domain access</h3>
                      <div>
                        <label className="text-xs font-normal text-gray-800 tracking-tighter mb-1 block">Allowed email domains</label>
                        <FormInput
                          label=""
                          placeholder="Type an email domain…"
                          description="Anyone with email addresses at these domains can automatically join your workspace."
                          className="text-sm font-normal tracking-tighter"
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Export</h3>
                      <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Workspace content</h4>
                        <p className="text-xs text-gray-800 font-normal tracking-tighter mb-2">Export all pages in your workspace as HTML, Markdown, CSV or PDF</p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-6 text-xs font-normal tracking-tighter"
                          onClick={handleExportWorkspace}
                          disabled={saving}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          {saving ? 'Exporting...' : 'Export'}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Analytics</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Save and display page view analytics</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">People with edit or full access will be able to see how many views a page has.</p>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">People</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Enable user profiles</h4>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Hover cards</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Show information on hover over name</p>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-red-600 tracking-tighter mb-3">Danger zone</h3>
                      <div className="p-3 border border-red-200 rounded-lg bg-red-50">
                        <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Setup information</h4>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-800 font-normal tracking-tighter">Workspace ID</span>
                            <span className="text-xs font-mono text-gray-800 font-normal tracking-tighter">ws_***</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'preferences' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Appearance</h3>
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Customize how Cyrenza looks on your device.</h4>
                          <div>
                            <label className="text-xs font-normal text-gray-800 tracking-tighter mb-1 block">Theme</label>
                            <InlineDropdown
                              options={[
                                { value: 'system', label: 'Use system setting' },
                                { value: 'light', label: 'Light' },
                                { value: 'dark', label: 'Dark' }
                              ]}
                              value={preferences.theme}
                              onChange={(value) => handlePreferenceChange('theme', value)}
                              placeholder="Select theme"
                              className="w-full font-normal tracking-tighter"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Language & Time</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-normal text-gray-800 tracking-tighter mb-1 block">Language</label>
                          <InlineDropdown
                            options={[
                              { value: 'en', label: 'English' },
                              { value: 'es', label: 'Español' },
                              { value: 'fr', label: 'Français' },
                              { value: 'de', label: 'Deutsch' }
                            ]}
                            value={preferences.language}
                            onChange={(value) => handlePreferenceChange('language', value)}
                            placeholder="Select language"
                            className="w-full font-normal tracking-tighter"
                          />
                          <p className="text-xs text-gray-800 font-normal tracking-tighter mt-1">Change the language used in the user interface.</p>
                        </div>

                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Start week on Monday</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">This will change how all calendars in your app look.</p>
                          </div>
                          <Checkbox 
                            checked={preferences.startWeekOnMonday}
                            onCheckedChange={(checked) => handlePreferenceChange('startWeekOnMonday', checked)}
                          />
                        </div>

                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Set timezone automatically using your location</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Reminders, notifications and emails are delivered based on your time zone.</p>
                          </div>
                          <Checkbox 
                            checked={preferences.autoTimezone}
                            onCheckedChange={(checked) => handlePreferenceChange('autoTimezone', checked)}
                          />
                        </div>

                        <div>
                          <label className="text-xs font-normal text-gray-800 tracking-tighter mb-1 block">Timezone</label>
                          <InlineDropdown
                            options={timezoneOptions}
                            value={preferences.timezone}
                            onChange={(value) => handlePreferenceChange('timezone', value)}
                            placeholder="Select your timezone"
                            className="w-full font-normal tracking-tighter"
                            disabled={preferences.autoTimezone}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Desktop notifications</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Desktop comments and mentions notifications</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive push notifications on mentions and comments immediately on desktop</p>
                          </div>
                          <Checkbox 
                            checked={notifications?.push || false}
                            onCheckedChange={(checked) => 
                              handleNotificationChange('push', checked as boolean)
                            }
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Desktop meeting detection notifications</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive push notifications to start meeting notes when you join a meeting on desktop</p>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Desktop badge icon</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Show/hide the notification badge using the "Badge application icon" switch in System Settings</p>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Slack notifications</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-purple-600" />
                            <div>
                              <h4 className="text-xs font-normal text-black tracking-tighter">Slack notifications</h4>
                              <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive notifications in your Slack workspace when you're mentioned in a page, database property, or comment</p>
                            </div>
                          </div>
                          <Checkbox />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Email notifications</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Activity in your workspace</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive emails when you get comments, mentions, page invites, reminders, access requests, and property changes</p>
                          </div>
                          <Checkbox 
                            checked={notifications?.email || false}
                            onCheckedChange={(checked) => 
                              handleNotificationChange('email', checked as boolean)
                            }
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Always send email notifications</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive emails about activity in your workspace, even when you're active on the app</p>
                          </div>
                          <Checkbox />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Page updates</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive email digests for changes to pages you're subscribed to</p>
                          </div>
                          <Checkbox 
                            checked={notifications?.weeklyReports || false}
                            onCheckedChange={(checked) => 
                              handleNotificationChange('weeklyReports', checked as boolean)
                            }
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Workspace digest</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive email digests of what's happening in your workspace</p>
                          </div>
                          <Checkbox defaultChecked />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Announcements and update emails</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Receive occasional emails about product launches and new features from Cyrenza</p>
                          </div>
                          <Checkbox 
                            checked={notifications?.marketingEmails || false}
                            onCheckedChange={(checked) => 
                              handleNotificationChange('marketingEmails', checked as boolean)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}


                {activeTab === 'people' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">People</h3>
                      <div className="space-y-3">
                        <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                          <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Invite link to add members</h4>
                          <p className="text-xs text-gray-800 font-normal tracking-tighter mb-2">Only people with permission to invite members can see this. You can also</p>
                          <Button size="sm" variant="outline" className="h-6 text-xs font-normal tracking-tighter">
                            <UserPlus className="w-3 h-3 mr-1" />
                            Generate Invite Link
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Access</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-normal text-blue-600 tracking-tighter">U</span>
                            </div>
                            <div>
                              <h4 className="text-xs font-normal text-black tracking-tighter">Workspace Owner</h4>
                              <p className="text-xs text-gray-800 font-normal tracking-tighter">Owner</p>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost" className="h-6 text-xs font-normal tracking-tighter">
                            <SettingsIcon className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}



                {activeTab === 'ai-employees' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">AI Employees Overview</h3>
                      {isLoadingAgents ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="text-sm text-gray-500">Loading AI employees...</div>
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-3 gap-3 mb-4">
                            <div className="p-3 border border-gray-200 rounded-lg">
                              <div className="text-xs text-gray-600 mb-1">Total Agents</div>
                              <div className="text-2xl font-normal text-black">{availableAgents.length}</div>
                            </div>
                            <div className="p-3 border border-gray-200 rounded-lg">
                              <div className="text-xs text-gray-600 mb-1">Active</div>
                              <div className="text-2xl font-normal text-black">
                                {availableAgents.filter(a => a.status === 'active').length}
                              </div>
                            </div>
                            <div className="p-3 border border-gray-200 rounded-lg">
                              <div className="text-xs text-gray-600 mb-1">Avg Performance</div>
                              <div className="text-2xl font-normal text-black">
                                {availableAgents.length > 0
                                  ? Math.round((availableAgents.reduce((acc, a) => acc + (a.performance_score || 0), 0) / availableAgents.length) * 100)
                                  : 0}%
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-xs font-normal text-black tracking-tighter mb-2">Available AI Employees</h4>
                            {availableAgents.length === 0 ? (
                              <div className="text-xs text-gray-500 text-center py-4">
                                No AI employees available
                              </div>
                            ) : (
                              <div className="space-y-2 max-h-96 overflow-y-auto">
                                {availableAgents.map((agent) => (
                                  <div key={agent.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex-1">
                                        <h5 className="text-xs font-normal text-black tracking-tighter">
                                          {agent.name}
                                        </h5>
                                        <p className="text-xs text-gray-600 mt-0.5">
                                          {agent.specializations.join(', ')}
                                        </p>
                                      </div>
                                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                                        agent.status === 'active' ? 'bg-green-100 text-green-700' :
                                        agent.status === 'busy' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-gray-100 text-gray-600'
                                      }`}>
                                        {agent.status}
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                      {agent.performance_score !== undefined && (
                                        <div>
                                          <span className="text-gray-600">Performance:</span>{' '}
                                          <span className="text-black">{Math.round(agent.performance_score * 100)}%</span>
                                        </div>
                                      )}
                                      {agent.tasks_completed !== undefined && (
                                        <div>
                                          <span className="text-gray-600">Tasks:</span>{' '}
                                          <span className="text-black">{agent.tasks_completed}</span>
                                        </div>
                                      )}
                                      {agentStats[agent.id] && (
                                        <>
                                          <div>
                                            <span className="text-gray-600">Success Rate:</span>{' '}
                                            <span className="text-black">{Math.round(agentStats[agent.id].success_rate * 100)}%</span>
                                          </div>
                                          <div>
                                            <span className="text-gray-600">Avg Time:</span>{' '}
                                            <span className="text-black">{Math.round(agentStats[agent.id].average_execution_time)}s</span>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Password</h3>
                      <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <h4 className="text-xs font-normal text-black tracking-tighter mb-1">Reset Your Password</h4>
                        <p className="text-xs text-gray-800 font-normal tracking-tighter mb-3">
                          You can reset your password by requesting a password reset link. We'll send you an email with instructions to create a new password.
                        </p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-7 text-xs font-normal tracking-tighter"
                          onClick={async () => {
                            try {
                              const userEmail = localStorage.getItem('userEmail') || '';
                              
                              if (!userEmail) {
                                showErrorMessage('Email address not found. Please log in again.');
                                return;
                              }

                              setSaving(true);
                              
                              const response = await fetch('https://api.cyrenza.com/api/v1/auth/forgot-password', {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ email: userEmail }),
                              });

                              if (response.ok) {
                                showSuccessMessage(`Password reset email sent to ${userEmail}`);
                              } else {
                                const errorData = await response.json();
                                showErrorMessage(errorData.message || 'Failed to send password reset email');
                              }
                            } catch (error) {
                              console.error('Password reset error:', error);
                              showErrorMessage('Failed to send password reset email');
                            } finally {
                              setSaving(false);
                            }
                          }}
                          disabled={saving}
                        >
                          {saving ? 'Sending...' : 'Send Reset Email'}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Two-Factor Authentication</h3>
                                              <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                        <div>
                          <h4 className="text-xs font-normal text-black tracking-tighter">2FA Status</h4>
                          <p className="text-xs text-gray-800 font-normal tracking-tighter">
                            {security?.twoFactorEnabled 
                              ? 'Your account is protected with two-factor authentication'
                              : 'Enable 2FA to add an extra layer of security to your account'
                            }
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {security?.twoFactorEnabled ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-yellow-500" />
                          )}
                          <Checkbox
                            checked={security?.twoFactorEnabled || false}
                            onCheckedChange={(checked) => 
                              handleSecuritySubmit({ twoFactorEnabled: checked as boolean })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Session Settings</h3>
                      <div className="space-y-2">
                        <div>
                          <label className="text-xs font-normal text-gray-800 tracking-tighter mb-1 block">Session Timeout</label>
                          <InlineDropdown
                            options={sessionTimeoutOptions}
                            value={security?.sessionTimeout || '30min'}
                            onChange={(value) => handleSecuritySubmit({ sessionTimeout: value })}
                            placeholder="Select timeout duration"
                            className="w-full font-normal tracking-tighter"
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                          <div>
                            <h4 className="text-xs font-normal text-black tracking-tighter">Auto-logout on inactivity</h4>
                            <p className="text-xs text-gray-800 font-normal tracking-tighter">Automatically log out when inactive</p>
                          </div>
                          <Checkbox
                            checked={security?.autoLogout || false}
                            onCheckedChange={(checked) => 
                              handleSecuritySubmit({ autoLogout: checked as boolean })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-normal text-red-600 tracking-tighter mb-3">Danger zone</h3>
                      <div className="p-3 border border-red-200 rounded-lg bg-red-50">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <h4 className="text-xs font-normal text-red-900 tracking-tighter">Delete workspace</h4>
                        </div>
                        <p className="text-xs text-red-700 font-normal tracking-tighter mb-2">
                          This action cannot be undone. This will permanently delete your workspace and all associated data.
                        </p>
                        <Button size="sm" variant="outline" className="h-6 text-xs border-red-300 text-red-600 hover:bg-red-50 font-normal tracking-tighter">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Delete Workspace
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* REMOVED: Integrations Tab - has its own separate modal */}
                {/* {activeTab === 'integrations' && (
                  <div className="space-y-4">
                    ... (removed)
                  </div>
                )} */}

                {/* REMOVED: Billing Tab - has its own separate BillingModal */}
                {/* {activeTab === 'billing' && (
                  <div className="space-y-4">
                    ... (removed)
                  </div>
                )} */}
              </>
            )}

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t border-gray-200 mt-6">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onClose} className="font-normal tracking-tighter">
                  Cancel
                </Button>
                <Button 
                  size="sm" 
                  className="font-normal tracking-tighter"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      // Save all pending changes based on current tab
                      if (activeTab === 'general' && workspaceName !== currentWorkspace?.name) {
                        await handleWorkspaceNameChange();
                      }
                      showSuccessMessage('Settings saved successfully');
                      onClose();
                    } catch (error) {
                      showErrorMessage('Failed to save some settings');
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
