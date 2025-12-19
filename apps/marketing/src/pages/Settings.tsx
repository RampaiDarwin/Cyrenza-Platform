import React, { useState, useEffect } from 'react';
import { 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Bell,
  Shield,
  Settings as SettingsIcon,
  Users,
  Upload,
  Globe,
  Monitor,
  FileText,
  Upload as UploadIcon,
  Mail,
  Slack,
  Briefcase,
  Download,
  UserPlus,
  Share2,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormInput } from '@/components/ui/form';
import { InlineDropdown } from '@/components/ui/InlineDropdown';
import {
  notificationsApi,
  securityApi,
  type NotificationSettings,
  type SecuritySettings,
} from '@/utils/api';

export const Settings: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // Saving state will be implemented when backend integration is added
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  const [workspaceName, setWorkspaceName] = useState("");

  const categories = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'preferences', label: 'Preferences', icon: Monitor },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'people', label: 'People', icon: Users },
    { id: 'import', label: 'Import', icon: Upload },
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
      try {
        const [notificationsData, securityData] = await Promise.all([
          notificationsApi.getSettings(),
          securityApi.getSettings(),
        ]);

        setNotifications(notificationsData);
        setSecurity(securityData);
      } catch (error) {
        console.error('Failed to load settings data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleNotificationChange = async (key: keyof NotificationSettings, value: boolean) => {
    if (!notifications) return;

    // Optimistic update
    setNotifications(prev => prev ? { ...prev, [key]: value } : null);

    try {
      const updatedNotifications = await notificationsApi.updateSettings({ [key]: value });
      setNotifications(updatedNotifications);
      showSuccessMessage('Notification settings updated successfully');
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      setErrors({ notifications: 'Failed to update notification settings' });
      // Revert optimistic update on error
      setNotifications(prev => prev ? { ...prev, [key]: !value } : null);
    }
  };

  const handleSecuritySubmit = async (updates: Partial<SecuritySettings>) => {
    // Security saving state will be handled when backend is integrated
    
    // Optimistic update
    setSecurity(prev => prev ? { ...prev, ...updates } : null);

    try {
      const updatedSecurity = await securityApi.updateSettings(updates);
      setSecurity(updatedSecurity);
      showSuccessMessage('Security settings updated successfully');
    } catch (error) {
      console.error('Failed to update security settings:', error);
      setErrors({ security: 'Failed to update security settings' });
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
    } finally {
      // Security saving state reset will be handled when backend is integrated
    }
  };

  // General Section
  const GeneralSettings = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Workspace settings</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">Name</label>
            <FormInput
              label=""
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="Enter workspace name"
              description="You can use your organization or company name. Keep it simple."
              className="text-sm"
            />
          </div>
          
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">Icon</label>
            <div className="flex items-center gap-2 p-2 border border-gray-200 rounded-md bg-gray-50">
              <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                <Briefcase className="w-3 h-3 text-blue-600" />
              </div>
              <span className="text-xs text-gray-600">Upload an image or pick an emoji. It will show up in your sidebar and notifications.</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Referrals</h3>
        <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
          <h4 className="text-xs font-medium text-gray-900 mb-1">Share Notion with others</h4>
          <p className="text-xs text-gray-600 mb-2">Refer 3 people to Notion and get 50% off Plus for 12 months</p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">0/3 redemptions</span>
            <Button size="sm" variant="outline" className="h-6 text-xs">
              <Share2 className="w-3 h-3 mr-1" />
              Share
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Trusted domain access</h3>
        <div>
          <label className="text-xs font-medium text-gray-700 mb-1 block">Allowed email domains</label>
          <FormInput
            label=""
            placeholder="Type an email domain…"
            description="Anyone with email addresses at these domains can automatically join your workspace."
            className="text-sm"
          />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Export</h3>
        <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
          <h4 className="text-xs font-medium text-gray-900 mb-1">Workspace content</h4>
          <p className="text-xs text-gray-600 mb-2">Export all pages in your workspace as HTML, Markdown, CSV or PDF</p>
          <Button size="sm" variant="outline" className="h-6 text-xs">
            <Download className="w-3 h-3 mr-1" />
            Export
          </Button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Analytics</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Save and display page view analytics</h4>
              <p className="text-xs text-gray-600">People with edit or full access will be able to see how many views a page has.</p>
            </div>
            <Checkbox defaultChecked />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">People</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Enable user profiles</h4>
            </div>
            <Checkbox defaultChecked />
          </div>
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Hover cards</h4>
              <p className="text-xs text-gray-600">Show information on hover over name</p>
            </div>
            <Checkbox defaultChecked />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-red-600 mb-3">Danger zone</h3>
        <div className="p-3 border border-red-200 rounded-lg bg-red-50">
          <h4 className="text-xs font-medium text-gray-900 mb-1">Setup information</h4>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-xs text-gray-600">Workspace ID</span>
              <span className="text-xs font-mono text-gray-800">ws_***</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Preferences Section
  const PreferencesSettings = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Appearance</h3>
        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-medium text-gray-900 mb-1">Customize how Notion looks on your device.</h4>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">Theme</label>
              <InlineDropdown
                options={[
                  { value: 'system', label: 'Use system setting' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' }
                ]}
                value="system"
                onChange={(value) => console.log('Theme changed:', value)}
                placeholder="Select theme"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Language & Time</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">Language</label>
            <InlineDropdown
              options={[
                { value: 'en', label: 'English' },
                { value: 'es', label: 'Español' },
                { value: 'fr', label: 'Français' },
                { value: 'de', label: 'Deutsch' }
              ]}
              value="en"
              onChange={(value) => console.log('Language changed:', value)}
              placeholder="Select language"
              className="w-full"
            />
            <p className="text-xs text-gray-600 mt-1">Change the language used in the user interface.</p>
          </div>

          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Start week on Monday</h4>
              <p className="text-xs text-gray-600">This will change how all calendars in your app look.</p>
            </div>
            <Checkbox defaultChecked />
          </div>

          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Set timezone automatically using your location</h4>
              <p className="text-xs text-gray-600">Reminders, notifications and emails are delivered based on your time zone.</p>
            </div>
            <Checkbox defaultChecked />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">Timezone</label>
            <InlineDropdown
              options={timezoneOptions}
              value="UTC-8"
              onChange={(value) => console.log('Timezone changed:', value)}
              placeholder="Current timezone setting"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Notifications Section
  const NotificationSettingsComponent = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Desktop notifications</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Desktop comments and mentions notifications</h4>
              <p className="text-xs text-gray-600">Receive push notifications on mentions and comments immediately on desktop</p>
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
              <h4 className="text-xs font-medium text-gray-900">Desktop meeting detection notifications</h4>
              <p className="text-xs text-gray-600">Receive push notifications to start meeting notes when you join a meeting on desktop</p>
            </div>
            <Checkbox defaultChecked />
          </div>
          
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Desktop badge icon</h4>
              <p className="text-xs text-gray-600">Show/hide the notification badge using the "Badge application icon" switch in System Settings</p>
            </div>
            <Checkbox defaultChecked />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Slack notifications</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2">
              <Slack className="w-4 h-4 text-purple-600" />
              <div>
                <h4 className="text-xs font-medium text-gray-900">Slack notifications</h4>
                <p className="text-xs text-gray-600">Receive notifications in your Slack workspace when you're mentioned in a page, database property, or comment</p>
              </div>
            </div>
            <Checkbox />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Email notifications</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Activity in your workspace</h4>
              <p className="text-xs text-gray-600">Receive emails when you get comments, mentions, page invites, reminders, access requests, and property changes</p>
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
              <h4 className="text-xs font-medium text-gray-900">Always send email notifications</h4>
              <p className="text-xs text-gray-600">Receive emails about activity in your workspace, even when you're active on the app</p>
            </div>
            <Checkbox />
          </div>
          
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Page updates</h4>
              <p className="text-xs text-gray-600">Receive email digests for changes to pages you're subscribed to</p>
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
              <h4 className="text-xs font-medium text-gray-900">Workspace digest</h4>
              <p className="text-xs text-gray-600">Receive email digests of what's happening in your workspace</p>
            </div>
            <Checkbox defaultChecked />
          </div>
          
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Announcements and update emails</h4>
              <p className="text-xs text-gray-600">Receive occasional emails about product launches and new features from Notion</p>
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
  );

  // People Section
  const PeopleSettings = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">People</h3>
        <div className="space-y-3">
          <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
            <h4 className="text-xs font-medium text-gray-900 mb-1">Invite link to add members</h4>
            <p className="text-xs text-gray-600 mb-2">Only people with permission to invite members can see this. You can also</p>
            <Button size="sm" variant="outline" className="h-6 text-xs">
              <UserPlus className="w-3 h-3 mr-1" />
              Generate Invite Link
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Access</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-blue-600">TR</span>
              </div>
              <div>
                <h4 className="text-xs font-medium text-gray-900">Workspace Owner</h4>
                <p className="text-xs text-gray-600">Owner</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" className="h-6 text-xs">
              <SettingsIcon className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  // Import Section
  const ImportSettings = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Import or migrate</h3>
        <p className="text-xs text-gray-600 mb-4">Import data from other apps and files into Notion</p>
        
        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-medium text-gray-900 mb-2">File-based imports</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <FileText className="w-3 h-3 mr-1" />
                Import CSV
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <FileText className="w-3 h-3 mr-1" />
                Import HTML
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <FileText className="w-3 h-3 mr-1" />
                Import Markdown
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <FileText className="w-3 h-3 mr-1" />
                Import Word
              </Button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-medium text-gray-900 mb-2">3rd-party imports</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <Globe className="w-3 h-3 mr-1" />
                Notion
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <Slack className="w-3 h-3 mr-1" />
                Slack
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <Mail className="w-3 h-3 mr-1" />
                Google Drive
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs justify-start">
                <FileText className="w-3 h-3 mr-1" />
                Trello
              </Button>
            </div>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <div className="flex flex-col items-center gap-2">
              <UploadIcon className="w-6 h-6 text-gray-400" />
              <div>
                <h4 className="text-xs font-medium text-gray-900">Convert Zip to pages</h4>
                <p className="text-xs text-gray-600">Import a zip file that contains DOCX, CSV, Text, Markdown, HTML and EPUB files to convert to pages</p>
              </div>
              <Button variant="outline" size="sm" className="h-6 text-xs mt-1">
                Drag and drop a Zip file or browse
              </Button>
              <p className="text-xs text-gray-500">Maximum file size: 25MB</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Security Section
  const SecuritySettingsComponent = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Two-Factor Authentication</h3>
        <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
          <div>
            <h4 className="text-xs font-medium text-gray-900">2FA Status</h4>
            <p className="text-xs text-gray-600">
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
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Session Settings</h3>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">Session Timeout</label>
            <InlineDropdown
              options={sessionTimeoutOptions}
              value={security?.sessionTimeout || '30min'}
              onChange={(value) => handleSecuritySubmit({ sessionTimeout: value })}
              placeholder="Select timeout duration"
              className="w-full"
            />
          </div>
          
          <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
            <div>
              <h4 className="text-xs font-medium text-gray-900">Auto-logout on inactivity</h4>
              <p className="text-xs text-gray-600">Automatically log out when inactive</p>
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
        <h3 className="text-sm font-semibold text-red-600 mb-3">Danger zone</h3>
        <div className="p-3 border border-red-200 rounded-lg bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <h4 className="text-xs font-medium text-red-900">Delete workspace</h4>
          </div>
          <p className="text-xs text-red-700 mb-2">
            This action cannot be undone. This will permanently delete your workspace and all associated data.
          </p>
          <Button size="sm" variant="outline" className="h-6 text-xs border-red-300 text-red-600 hover:bg-red-50">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Delete Workspace
          </Button>
        </div>
      </div>
    </div>
  );

  const renderSettingsContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
        </div>
      );
    }

    switch (activeCategory) {
      case 'general':
        return <GeneralSettings />;
      case 'preferences':
        return <PreferencesSettings />;
      case 'notifications':
        return <NotificationSettingsComponent />;
      case 'people':
        return <PeopleSettings />;
      case 'import':
        return <ImportSettings />;
      case 'security':
        return <SecuritySettingsComponent />;
      default:
        return (
          <div className="space-y-4">
            <GeneralSettings />
            <hr className="border-gray-200" />
            <PreferencesSettings />
            <hr className="border-gray-200" />
            <NotificationSettingsComponent />
            <hr className="border-gray-200" />
            <PeopleSettings />
            <hr className="border-gray-200" />
            <ImportSettings />
            <hr className="border-gray-200" />
            <SecuritySettingsComponent />
          </div>
        );
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 mb-1">Settings</h1>
        <p className="text-xs text-gray-600">Manage your account and platform preferences</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        {/* Settings Navigation */}
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <h3 className="text-xs font-medium text-gray-700 mb-2 uppercase tracking-wider">Categories</h3>
          <nav className="space-y-1">
            <Button
              variant={activeCategory === null ? 'default' : 'ghost'}
              onClick={() => setActiveCategory(null)}
              className="w-full justify-start text-xs h-7"
              size="sm"
            >
              All Settings
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? 'default' : 'ghost'}
                onClick={() => setActiveCategory(category.id)}
                className="w-full justify-start text-xs h-7"
                size="sm"
              >
                <category.icon className="w-3 h-3 mr-2" />
                {category.label}
              </Button>
            ))}
          </nav>
        </div>
        
        {/* Settings Content */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            {/* Success Message */}
            {successMessage && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">{successMessage}</span>
                </div>
              </div>
            )}

            {/* Error Messages */}
            {Object.keys(errors).length > 0 && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="w-4 h-4" />
                  <div className="text-sm space-y-1">
                    {Object.values(errors).map((error, index) => (
                      <div key={index}>{error}</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {renderSettingsContent()}
          </div>
        </div>
      </div>
    </div>
  );
};
