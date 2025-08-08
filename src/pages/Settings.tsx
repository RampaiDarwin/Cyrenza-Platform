import React, { useState } from 'react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

export const Settings: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null); // null means show all
  const [formData, setFormData] = useState({
    timezone: 'UTC-8',
    notifications: {
      email: true,
      push: true,
      taskUpdates: true,
      aiAlerts: false
    },
    security: {
      twoFactor: false,
      sessionTimeout: '30',
      autoLogout: true
    }
  });

  const categories = ['General', 'AI Employees', 'Notifications', 'Security', 'Billing', 'API'];

  const timezoneOptions = [
    { value: 'UTC-8', label: 'UTC-8 (Pacific Time)' },
    { value: 'UTC-5', label: 'UTC-5 (Eastern Time)' },
    { value: 'UTC+0', label: 'UTC+0 (Greenwich Mean Time)' }
  ];

  const sessionTimeoutOptions = [
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '60', label: '1 hour' },
    { value: '240', label: '4 hours' }
  ];
  const getAllSettingsContent = () => {
    return (
      <>
        {/* General Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-label text-gray-900 mb-3">General Settings</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-caption font-medium text-gray-700 mb-1">
                Organization Name
              </label>
              <input
                type="text"
                defaultValue="Cyrenza Platform"
                className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-caption font-medium text-gray-700 mb-1">
                Time Zone
              </label>
              <InlineDropdown
                options={timezoneOptions}
                value={formData.timezone}
                onChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
                className="text-caption"
              />
            </div>
          </div>
        </div>

        {/* AI Employee Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-label text-gray-900 mb-3">AI Employee Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Auto-assign tasks</p>
                <p className="text-caption text-gray-500">Automatically assign new tasks to available AI employees</p>
              </div>
              <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Real-time notifications</p>
                <p className="text-caption text-gray-500">Get notified when AI employees complete tasks</p>
              </div>
              <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Performance monitoring</p>
                <p className="text-caption text-gray-500">Track AI employee performance metrics</p>
              </div>
              <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-label text-gray-900 mb-3">Notification Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Email notifications</p>
                <p className="text-caption text-gray-500">Receive notifications via email</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.notifications.email}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, email: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Push notifications</p>
                <p className="text-caption text-gray-500">Receive push notifications in browser</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.notifications.push}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, push: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-caption font-medium text-gray-900">Task updates</p>
                <p className="text-caption text-gray-500">Get notified when tasks are updated</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.notifications.taskUpdates}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, taskUpdates: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-900">AI employee alerts</p>
                <p className="text-xs text-gray-500">Get alerts about AI employee status changes</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.notifications.aiAlerts}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, aiAlerts: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Security Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-900">Two-factor authentication</p>
                <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.security.twoFactor}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  security: { ...prev.security, twoFactor: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Session timeout
              </label>
              <InlineDropdown
                options={sessionTimeoutOptions}
                value={formData.security.sessionTimeout}
                onChange={(value) => setFormData(prev => ({
                  ...prev,
                  security: { ...prev.security, sessionTimeout: value }
                }))}
                className="text-xs"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-900">Auto-logout on inactivity</p>
                <p className="text-xs text-gray-500">Automatically log out when inactive</p>
              </div>
              <input 
                type="checkbox" 
                checked={formData.security.autoLogout}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  security: { ...prev.security, autoLogout: e.target.checked }
                }))}
                className="rounded w-3 h-3" 
              />
            </div>
          </div>
        </div>

        {/* Billing Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Billing Settings</h3>
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-md">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-900">Current Plan</p>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Pro</span>
              </div>
              <p className="text-xs text-gray-600">$49/month • Next billing: August 28, 2025</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-900 mb-2">Payment Method</p>
              <div className="p-2 border border-gray-200 rounded-md">
                <p className="text-xs text-gray-900">•••• •••• •••• 4242</p>
                <p className="text-xs text-gray-500">Expires 12/26</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-gray-900 text-white rounded-md text-xs hover:bg-gray-800 transition-colors">
                Update Payment
              </button>
              <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                View Invoices
              </button>
            </div>
          </div>
        </div>

        {/* API Settings */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">API Settings</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-900 mb-2">API Key</p>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value="sk-••••••••••••••••••••••••••••••••"
                  readOnly
                  className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-md bg-gray-50 text-xs"
                />
                <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                  Regenerate
                </button>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-900 mb-2">Webhook URL</p>
              <input
                type="url"
                placeholder="https://your-app.com/webhooks/cyrenza"
                className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
              />
            </div>
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-xs font-medium text-yellow-800 mb-1">Rate Limits</p>
              <p className="text-xs text-yellow-700">1000 requests per hour • 10,000 requests per day</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-gray-900 text-white rounded-md text-xs hover:bg-gray-800 transition-colors">
                Save Changes
              </button>
              <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                View Documentation
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderSettingsContent = () => {
    // If no category is selected (activeCategory is null), show all settings
    if (activeCategory === null) {
      return getAllSettingsContent();
    }

    // Otherwise, show only the selected category
    switch (activeCategory) {
      case 'General':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">General Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  defaultValue="Cyrenza Platform"
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Time Zone
                </label>
                <InlineDropdown
                  options={timezoneOptions}
                  value={formData.timezone}
                  onChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
                  className="text-xs"
                />
              </div>
            </div>
          </div>
        );

      case 'AI Employees':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">AI Employee Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Auto-assign tasks</p>
                  <p className="text-xs text-gray-500">Automatically assign new tasks to available AI employees</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Real-time notifications</p>
                  <p className="text-xs text-gray-500">Get notified when AI employees complete tasks</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Performance monitoring</p>
                  <p className="text-xs text-gray-500">Track AI employee performance metrics</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded w-3 h-3" />
              </div>
            </div>
          </div>
        );

      case 'Notifications':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Notification Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Email notifications</p>
                  <p className="text-xs text-gray-500">Receive notifications via email</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.notifications.email}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, email: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Push notifications</p>
                  <p className="text-xs text-gray-500">Receive push notifications in browser</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.notifications.push}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, push: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Task updates</p>
                  <p className="text-xs text-gray-500">Get notified when tasks are updated</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.notifications.taskUpdates}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, taskUpdates: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">AI employee alerts</p>
                  <p className="text-xs text-gray-500">Get alerts about AI employee status changes</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.notifications.aiAlerts}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, aiAlerts: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
            </div>
          </div>
        );

      case 'Security':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Security Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Two-factor authentication</p>
                  <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.security.twoFactor}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    security: { ...prev.security, twoFactor: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Session timeout
                </label>
                <InlineDropdown
                  options={sessionTimeoutOptions}
                  value={formData.security.sessionTimeout}
                  onChange={(value) => setFormData(prev => ({
                    ...prev,
                    security: { ...prev.security, sessionTimeout: value }
                  }))}
                  className="text-xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-900">Auto-logout on inactivity</p>
                  <p className="text-xs text-gray-500">Automatically log out when inactive</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.security.autoLogout}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    security: { ...prev.security, autoLogout: e.target.checked }
                  }))}
                  className="rounded w-3 h-3" 
                />
              </div>
            </div>
          </div>
        );

      case 'Billing':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Billing Settings</h3>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-gray-900">Current Plan</p>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Pro</span>
                </div>
                <p className="text-xs text-gray-600">$49/month • Next billing: August 28, 2025</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900 mb-2">Payment Method</p>
                <div className="p-2 border border-gray-200 rounded-md">
                  <p className="text-xs text-gray-900">•••• •••• •••• 4242</p>
                  <p className="text-xs text-gray-500">Expires 12/26</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 bg-gray-900 text-white rounded-md text-xs hover:bg-gray-800 transition-colors">
                  Update Payment
                </button>
                <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                  View Invoices
                </button>
              </div>
            </div>
          </div>
        );

      case 'API':
        return (
          <div className="bg-white rounded-md border border-gray-200 p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">API Settings</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-900 mb-2">API Key</p>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value="sk-••••••••••••••••••••••••••••••••"
                    readOnly
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-md bg-gray-50 text-xs"
                  />
                  <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                    Regenerate
                  </button>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900 mb-2">Webhook URL</p>
                <input
                  type="url"
                  placeholder="https://your-app.com/webhooks/cyrenza"
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
                />
              </div>
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-xs font-medium text-yellow-800 mb-1">Rate Limits</p>
                <p className="text-xs text-yellow-700">1000 requests per hour • 10,000 requests per day</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 bg-gray-900 text-white rounded-md text-xs hover:bg-gray-800 transition-colors">
                  Save Changes
                </button>
                <button className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md text-xs hover:bg-gray-50 transition-colors">
                  View Documentation
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="heading-tertiary text-gray-900 mb-1">Settings</h1>
        <p className="text-body-small text-gray-600">Manage your account and platform preferences</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Settings Navigation */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Settings Categories</h3>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveCategory(null)}
              className={`block w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                activeCategory === null
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Settings
            </button>
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setActiveCategory(item)}
                className={`block w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                  activeCategory === item
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Settings Content */}
        <div className="lg:col-span-2 space-y-3">
          {renderSettingsContent()}
        </div>
      </div>
    </div>
  );
};
