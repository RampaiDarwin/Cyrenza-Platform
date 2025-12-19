import { useState } from 'react';
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  Shield,
  Database,
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// Custom simple switch component
const Switch = ({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onCheckedChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
      checked ? 'bg-primary' : 'bg-gray-200'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

interface SettingsSection {
  id: string;
  title: string;
  description: string;
  icon: any;
  settings: Setting[];
}

interface Setting {
  id: string;
  name: string;
  description: string;
  type: 'toggle' | 'input' | 'select' | 'number';
  value: any;
  options?: { label: string; value: string }[];
  placeholder?: string;
}

const settingsSections: SettingsSection[] = [
  {
    id: 'general',
    title: 'General Settings',
    description: 'Configure global integration preferences',
    icon: Settings,
    settings: [
      {
        id: 'auto-sync',
        name: 'Auto Sync',
        description: 'Automatically sync data across all connected integrations',
        type: 'toggle',
        value: true
      },
      {
        id: 'sync-interval',
        name: 'Sync Interval',
        description: 'How often to sync data (in minutes)',
        type: 'number',
        value: 15
      },
      {
        id: 'default-timeout',
        name: 'Default Timeout',
        description: 'Default timeout for API requests (in seconds)',
        type: 'number',
        value: 30
      }
    ]
  },
  {
    id: 'security',
    title: 'Security & Privacy',
    description: 'Manage security settings and data privacy',
    icon: Shield,
    settings: [
      {
        id: 'encrypt-data',
        name: 'Encrypt Data',
        description: 'Encrypt all stored integration data',
        type: 'toggle',
        value: true
      },
      {
        id: 'secure-connections',
        name: 'Secure Connections Only',
        description: 'Only allow HTTPS connections to external services',
        type: 'toggle',
        value: true
      },
      {
        id: 'data-retention',
        name: 'Data Retention Period',
        description: 'How long to keep integration logs and data',
        type: 'select',
        value: '90',
        options: [
          { label: '30 days', value: '30' },
          { label: '90 days', value: '90' },
          { label: '180 days', value: '180' },
          { label: '1 year', value: '365' },
          { label: 'Forever', value: '-1' }
        ]
      }
    ]
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Configure notification preferences for integrations',
    icon: Bell,
    settings: [
      {
        id: 'email-notifications',
        name: 'Email Notifications',
        description: 'Receive email notifications for integration events',
        type: 'toggle',
        value: true
      },
      {
        id: 'sync-notifications',
        name: 'Sync Notifications',
        description: 'Get notified when syncs complete or fail',
        type: 'toggle',
        value: false
      },
      {
        id: 'error-notifications',
        name: 'Error Notifications',
        description: 'Immediate notifications for integration errors',
        type: 'toggle',
        value: true
      },
      {
        id: 'notification-email',
        name: 'Notification Email',
        description: 'Email address for integration notifications',
        type: 'input',
        value: 'user@example.com',
        placeholder: 'Enter email address'
      }
    ]
  },
  {
    id: 'api',
    title: 'API & Webhooks',
    description: 'Configure API access and webhook settings',
    icon: Globe,
    settings: [
      {
        id: 'api-access',
        name: 'API Access',
        description: 'Enable external API access to integration data',
        type: 'toggle',
        value: false
      },
      {
        id: 'webhook-url',
        name: 'Webhook URL',
        description: 'URL to receive webhook notifications',
        type: 'input',
        value: '',
        placeholder: 'https://your-app.com/webhooks'
      },
      {
        id: 'rate-limit',
        name: 'Rate Limit',
        description: 'Maximum API requests per minute',
        type: 'number',
        value: 100
      }
    ]
  },
  {
    id: 'storage',
    title: 'Data Storage',
    description: 'Manage data storage and backup settings',
    icon: Database,
    settings: [
      {
        id: 'auto-backup',
        name: 'Auto Backup',
        description: 'Automatically backup integration data',
        type: 'toggle',
        value: true
      },
      {
        id: 'backup-frequency',
        name: 'Backup Frequency',
        description: 'How often to create backups',
        type: 'select',
        value: 'daily',
        options: [
          { label: 'Hourly', value: 'hourly' },
          { label: 'Daily', value: 'daily' },
          { label: 'Weekly', value: 'weekly' },
          { label: 'Monthly', value: 'monthly' }
        ]
      },
      {
        id: 'compression',
        name: 'Data Compression',
        description: 'Compress stored data to save space',
        type: 'toggle',
        value: true
      }
    ]
  }
];

export function IntegrationSettings() {
  const [settings, setSettings] = useState<Record<string, any>>(
    settingsSections.reduce((acc, section) => {
      section.settings.forEach(setting => {
        acc[setting.id] = setting.value;
      });
      return acc;
    }, {} as Record<string, any>)
  );
  
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const handleSettingChange = (settingId: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [settingId]: value
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setHasChanges(false);
    setLastSaved(new Date());
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to their default values?')) {
      const defaultSettings = settingsSections.reduce((acc, section) => {
        section.settings.forEach(setting => {
          acc[setting.id] = setting.value;
        });
        return acc;
      }, {} as Record<string, any>);
      
      setSettings(defaultSettings);
      setHasChanges(true);
    }
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all integration data? This action cannot be undone.')) {
      alert('Integration data would be cleared. This is a demo, so no actual data was removed.');
    }
  };

  const renderSetting = (setting: Setting) => {
    const value = settings[setting.id];

    switch (setting.type) {
      case 'toggle':
        return (
          <Switch
            checked={value}
            onCheckedChange={(checked: boolean) => handleSettingChange(setting.id, checked)}
          />
        );
      
      case 'input':
        return (
          <Input
            value={value}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            placeholder={setting.placeholder}
            className="max-w-md"
          />
        );
      
      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => handleSettingChange(setting.id, parseInt(e.target.value))}
            className="max-w-32"
          />
        );
      
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            className="px-3 py-2 border border-border rounded-md text-sm focus:ring-2 focus:ring-ring focus:border-ring max-w-md"
          >
            {setting.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Integration Settings</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Configure global settings for all integrations
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {lastSaved && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <CheckCircle className="h-3 w-3 text-green-500" />
                Saved {lastSaved.toLocaleTimeString()}
              </div>
            )}
            
            <Button
              variant="outline"
              onClick={handleReset}
              size="sm"
              className="gap-1 h-7"
            >
              <RefreshCw className="h-3 w-3" />
              Reset
            </Button>
            
            <Button
              onClick={handleSave}
              disabled={!hasChanges || saving}
              size="sm"
              className="gap-1 h-7"
            >
              {saving ? (
                <>
                  <Clock className="h-3 w-3 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3 w-3" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>

        {hasChanges && (
          <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
            You have unsaved changes.
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-5xl mx-auto space-y-4">
          {settingsSections.map((section) => {
            const IconComponent = section.icon;
            
            return (
              <div key={section.id} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                    <IconComponent className="h-3 w-3 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
                    <p className="text-xs text-muted-foreground">{section.description}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {section.settings.map((setting) => (
                    <div key={setting.id} className="flex items-start justify-between gap-4 p-3 bg-muted/30 rounded border">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground mb-1">
                          {setting.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {setting.description}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {renderSetting(setting)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Danger Zone */}
          <div className="bg-card border border-red-200 rounded-lg p-4 max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-red-100 rounded flex items-center justify-center">
                <AlertTriangle className="h-3 w-3 text-red-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Danger Zone</h2>
                <p className="text-xs text-muted-foreground">
                  These actions are irreversible.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded">
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground mb-1">
                  Clear All Integration Data
                </div>
                <div className="text-xs text-muted-foreground">
                  Permanently delete all integration data and logs.
                </div>
              </div>
              <Button
                variant="destructive"
                onClick={handleClearData}
                size="sm"
                className="gap-1 h-7 ml-4"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
