import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Building2, 
  CreditCard, 
  Shield, 
  Download,
  Smartphone,
  Clock,
  Users,
  Zap,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Bell,
  Save,
  Loader2,
  Upload,
  Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormInput, PasswordStrengthIndicator } from '@/components/ui/form';
import { InlineDropdown } from '@/components/ui/InlineDropdown';
import { useForm } from '@/hooks/useForm';
import {
  userApi,
  companyApi,
  notificationsApi,
  securityApi,
  billingApi,
  apiUtils,
  type User as UserType,
  type Company,
  type NotificationSettings,
  type SecuritySettings,
  type BillingInfo,
} from '@/utils/api';

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  phone: string;
  timezone: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface CompanyFormData {
  name: string;
  industry: string;
  size: string;
  website: string;
  address: string;
  phone: string;
  country: string;
  timezone: string;
}

export const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});
  const [successMessages, setSuccessMessages] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    requirements: {
      length: false,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
    },
  });
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formInitialized = useRef(false);

  // State for fetched data
  const [user, setUser] = useState<UserType | null>(null);
  const [_companyData, setCompanyData] = useState<Company | null>(null);
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  const [billing, setBilling] = useState<BillingInfo | null>(null);

  // User profile form
  const userForm = useForm<UserFormData>(
    {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      phone: '',
      timezone: 'UTC-8',
    },
    {
      firstName: { required: true, minLength: 2, maxLength: 50 },
      lastName: { required: true, minLength: 2, maxLength: 50 },
      email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        custom: (value) => {
          if (value && value !== user?.email) {
            // Note: Async validation would be handled separately in a real implementation
            return null;
          }
          return null;
        },
      },
      username: {
        required: true,
        minLength: 3,
        maxLength: 20,
        pattern: /^[a-zA-Z0-9_-]+$/,
        custom: (value) => {
          if (value && value !== user?.username) {
            // Note: Async validation would be handled separately in a real implementation
            return null;
          }
          return null;
        },
      },
      phone: {
        pattern: /^\+?[\d\s\-\(\)]+$/,
        custom: (value) => {
          if (value && value.length < 10) {
            return 'Phone number must be at least 10 digits';
          }
          return null;
        },
      },
    }
  );

  // Password change form
  const passwordForm = useForm<PasswordFormData>(
    {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    {
      currentPassword: { required: true, minLength: 1 },
      newPassword: { required: true, minLength: 8 },
      confirmPassword: {
        required: true,
        custom: (value) => {
          if (value !== passwordForm.values.newPassword) {
            return 'Passwords do not match';
          }
          return null;
        },
      },
    }
  );

  // Company form
  const companyForm = useForm<CompanyFormData>(
    {
      name: '',
      industry: 'technology',
      size: '11-50',
      website: '',
      address: '',
      phone: '',
      country: 'US',
      timezone: 'UTC-8',
    },
    {
      name: { required: true, minLength: 2, maxLength: 100 },
      website: {
        pattern: /^https?:\/\/.+/,
        custom: (value) => {
          if (value && !value.startsWith('http')) {
            return 'URL must start with http:// or https://';
          }
          return null;
        },
      },
      phone: {
        pattern: /^\+?[\d\s\-\(\)]+$/,
        custom: (value) => {
          if (value && value.length < 10) {
            return 'Phone number must be at least 10 digits';
          }
          return null;
        },
      },
    }
  );

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'company', label: 'Company Settings', icon: Building2 },
    { id: 'billing', label: 'Plan & Billing', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  // Dropdown options
  const timezoneOptions = [
    { value: 'UTC-12', label: 'UTC-12 (Baker Island)' },
    { value: 'UTC-11', label: 'UTC-11 (Samoa)' },
    { value: 'UTC-10', label: 'UTC-10 (Hawaii)' },
    { value: 'UTC-9', label: 'UTC-9 (Alaska)' },
    { value: 'UTC-8', label: 'UTC-8 (Pacific Time)' },
    { value: 'UTC-7', label: 'UTC-7 (Mountain Time)' },
    { value: 'UTC-6', label: 'UTC-6 (Central Time)' },
    { value: 'UTC-5', label: 'UTC-5 (Eastern Time)' },
    { value: 'UTC-4', label: 'UTC-4 (Atlantic Time)' },
    { value: 'UTC-3', label: 'UTC-3 (Argentina)' },
    { value: 'UTC-2', label: 'UTC-2 (South Georgia)' },
    { value: 'UTC-1', label: 'UTC-1 (Azores)' },
    { value: 'UTC+0', label: 'UTC+0 (Greenwich Mean Time)' },
    { value: 'UTC+1', label: 'UTC+1 (Central European Time)' },
    { value: 'UTC+2', label: 'UTC+2 (Eastern European Time)' },
    { value: 'UTC+3', label: 'UTC+3 (Moscow Time)' },
    { value: 'UTC+4', label: 'UTC+4 (Gulf Time)' },
    { value: 'UTC+5', label: 'UTC+5 (Pakistan Time)' },
    { value: 'UTC+6', label: 'UTC+6 (Bangladesh Time)' },
    { value: 'UTC+7', label: 'UTC+7 (Indochina Time)' },
    { value: 'UTC+8', label: 'UTC+8 (China Time)' },
    { value: 'UTC+9', label: 'UTC+9 (Japan Time)' },
    { value: 'UTC+10', label: 'UTC+10 (Australian Eastern Time)' },
    { value: 'UTC+11', label: 'UTC+11 (Solomon Islands)' },
    { value: 'UTC+12', label: 'UTC+12 (New Zealand)' },
  ];

  const industryOptions = [
    { value: 'technology', label: 'Technology' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'finance', label: 'Finance & Banking' },
    { value: 'ecommerce', label: 'E-commerce' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'education', label: 'Education' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'media', label: 'Media & Entertainment' },
    { value: 'nonprofit', label: 'Non-profit' },
    { value: 'government', label: 'Government' },
    { value: 'real-estate', label: 'Real Estate' },
    { value: 'other', label: 'Other' },
  ];

  const companySizeOptions = [
    { value: '1-10', label: '1-10 employees' },
    { value: '11-50', label: '11-50 employees' },
    { value: '51-200', label: '51-200 employees' },
    { value: '201-1000', label: '201-1000 employees' },
    { value: '1000+', label: '1000+ employees' },
  ];

  const countryOptions = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'AU', label: 'Australia' },
    { value: 'JP', label: 'Japan' },
    { value: 'OTHER', label: 'Other' },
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
        const [
          userData, 
          companyData, 
          notificationsData, 
          securityData, 
          billingData,
          sessionsData,
          invoicesData
        ] = await Promise.all([
          userApi.getUser(),
          companyApi.getCompany(),
          notificationsApi.getSettings(),
          securityApi.getSettings(),
          billingApi.getBilling(),
          securityApi.getSessions(),
          billingApi.getInvoices(),
        ]);

        setUser(userData);
        setCompanyData(companyData);
        setNotifications(notificationsData);
        setSecurity(securityData);
        setBilling(billingData);
        setSessions(sessionsData);
        setInvoices(invoicesData);

        // Populate forms only on first load
        if (!formInitialized.current) {
          userForm.reset({
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            username: userData.username,
            phone: userData.phone || '',
            timezone: userData.timezone,
          });

          companyForm.reset(companyData);
          formInitialized.current = true;
        }
      } catch (error) {
        console.error('Failed to load profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []); // Empty dependency array to run only once

  // Check password strength when new password changes
  useEffect(() => {
    const checkPasswordStrength = async () => {
      if (passwordForm.values.newPassword) {
        try {
          const strength = await apiUtils.checkPasswordStrength(passwordForm.values.newPassword);
          setPasswordStrength(strength);
        } catch (error) {
          console.error('Failed to check password strength:', error);
        }
      } else {
        setPasswordStrength({
          score: 0,
          requirements: {
            length: false,
            uppercase: false,
            lowercase: false,
            numbers: false,
            symbols: false,
          },
        });
      }
    };

    checkPasswordStrength();
  }, [passwordForm.values.newPassword]);

  const showSuccessMessage = (section: string, message: string) => {
    setSuccessMessages(prev => ({ ...prev, [section]: message }));
    setTimeout(() => {
      setSuccessMessages(prev => {
        const updated = { ...prev };
        delete updated[section];
        return updated;
      });
    }, 3000);
  };

  const handleUserSubmit = async () => {
    await userForm.handleSubmit(async (values) => {
      setSavingStates(prev => ({ ...prev, user: true }));
      try {
        const updatedUser = await userApi.updateUser(values);
        setUser(updatedUser);
        showSuccessMessage('user', 'Profile updated successfully');
      } catch (error) {
        userForm.setError('email', error instanceof Error ? error.message : 'Failed to update profile');
      } finally {
        setSavingStates(prev => ({ ...prev, user: false }));
      }
    });
  };

  const handlePasswordSubmit = async () => {
    await passwordForm.handleSubmit(async (values) => {
      setSavingStates(prev => ({ ...prev, password: true }));
      try {
        if (passwordStrength.score < 60) {
          passwordForm.setError('newPassword', 'Password is not strong enough');
          return;
        }

        await userApi.changePassword(values.currentPassword, values.newPassword);
        passwordForm.reset();
        showSuccessMessage('password', 'Password changed successfully');
      } catch (error) {
        passwordForm.setError('currentPassword', error instanceof Error ? error.message : 'Failed to change password');
      } finally {
        setSavingStates(prev => ({ ...prev, password: false }));
      }
    });
  };

  const handleCompanySubmit = async () => {
    await companyForm.handleSubmit(async (values) => {
      setSavingStates(prev => ({ ...prev, company: true }));
      try {
        const updatedCompany = await companyApi.updateCompany(values);
        setCompanyData(updatedCompany);
        showSuccessMessage('company', 'Company settings updated successfully');
      } catch (error) {
        companyForm.setError('name', error instanceof Error ? error.message : 'Failed to update company settings');
      } finally {
        setSavingStates(prev => ({ ...prev, company: false }));
      }
    });
  };

  const handleNotificationChange = async (key: keyof NotificationSettings, value: boolean) => {
    if (!notifications) return;

    try {
      const updatedNotifications = await notificationsApi.updateSettings({ [key]: value });
      setNotifications(updatedNotifications);
    } catch (error) {
      console.error('Failed to update notification settings:', error);
    }
  };

  const handleSecurityUpdate = async (updates: Partial<SecuritySettings>) => {
    if (!security) return;

    setSavingStates(prev => ({ ...prev, security: true }));
    try {
      const updatedSecurity = await securityApi.updateSettings(updates);
      setSecurity(updatedSecurity);
      showSuccessMessage('security', 'Security settings updated successfully');
    } catch (error) {
      console.error('Failed to update security settings:', error);
    } finally {
      setSavingStates(prev => ({ ...prev, security: false }));
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarUploading(true);
    try {
      const avatarUrl = await userApi.uploadAvatar(file);
      setUser(prev => prev ? { ...prev, avatar: avatarUrl } : null);
      showSuccessMessage('avatar', 'Avatar updated successfully');
    } catch (error) {
      console.error('Failed to upload avatar:', error);
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await userApi.deleteAvatar();
      setUser(prev => prev ? { ...prev, avatar: undefined } : null);
      showSuccessMessage('avatar', 'Avatar removed successfully');
    } catch (error) {
      console.error('Failed to remove avatar:', error);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await securityApi.revokeSession(sessionId);
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      showSuccessMessage('security', 'Session revoked successfully');
    } catch (error) {
      console.error('Failed to revoke session:', error);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      await billingApi.downloadInvoice(invoiceId);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  const ProfileTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Personal Information</h3>
        
        {/* Avatar Section */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-6 h-6 text-gray-400" />
              )}
              {avatarUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-full">
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                </div>
              )}
            </div>
            <Button
              variant="outline"
              size="icon-sm"
              className="absolute -bottom-1 -right-1"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
            >
              <Camera className="w-3 h-3" />
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>
          <div>
            <h4 className="text-xs font-medium text-foreground">Profile Photo</h4>
            <p className="text-xs text-muted-foreground mb-2">
              Upload a photo to personalize your account
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
              {user?.avatar && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveAvatar}
                  disabled={avatarUploading}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="First Name"
            value={userForm.values.firstName}
            onChange={(e) => userForm.setValue('firstName', e.target.value)}
            onBlur={() => userForm.setTouched('firstName')}
            error={userForm.errors.firstName}
            touched={userForm.touched.firstName}
            required
            placeholder="Enter your first name"
          />
          
          <FormInput
            label="Last Name"
            value={userForm.values.lastName}
            onChange={(e) => userForm.setValue('lastName', e.target.value)}
            onBlur={() => userForm.setTouched('lastName')}
            error={userForm.errors.lastName}
            touched={userForm.touched.lastName}
            required
            placeholder="Enter your last name"
          />
          
          <FormInput
            label="Email Address"
            type="email"
            value={userForm.values.email}
            onChange={(e) => userForm.setValue('email', e.target.value)}
            onBlur={() => userForm.setTouched('email')}
            error={userForm.errors.email}
            touched={userForm.touched.email}
            required
            placeholder="Enter your email address"
            description="Used for account access and notifications"
          />
          
          <FormInput
            label="Username"
            value={userForm.values.username}
            onChange={(e) => userForm.setValue('username', e.target.value)}
            onBlur={() => userForm.setTouched('username')}
            error={userForm.errors.username}
            touched={userForm.touched.username}
            required
            placeholder="Enter your username"
            description="3-20 characters, letters, numbers, underscore, and hyphen only"
          />
          
          <FormInput
            label="Phone Number"
            type="tel"
            value={userForm.values.phone}
            onChange={(e) => userForm.setValue('phone', e.target.value)}
            onBlur={() => userForm.setTouched('phone')}
            error={userForm.errors.phone}
            touched={userForm.touched.phone}
            placeholder="+1 (555) 123-4567"
            description="Optional: Used for SMS notifications"
          />
          
          <div>
            <label className="text-label text-foreground mb-2 block">Timezone</label>
            <InlineDropdown
              options={timezoneOptions}
              value={userForm.values.timezone}
              onChange={(value) => userForm.setValue('timezone', value)}
              placeholder="Select timezone"
              className="w-full"
            />
            <p className="text-body-small text-muted-foreground mt-1">Used for scheduling and notifications</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="heading-quaternary text-foreground mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Notification Preferences
        </h3>
        <div className="space-y-2">
          {notifications && Object.entries(notifications).map(([key, value]) => {
            const labels: Record<string, { title: string; description: string }> = {
              email: {
                title: 'Email Notifications',
                description: 'Receive updates about your AI employees and tasks',
              },
              push: {
                title: 'Push Notifications',
                description: 'Receive push notifications in your browser',
              },
              sms: {
                title: 'SMS Notifications',
                description: 'Receive text messages for urgent notifications',
              },
              taskUpdates: {
                title: 'Task Completion Alerts',
                description: 'Get notified when AI employees complete tasks',
              },
              aiAlerts: {
                title: 'AI Employee Alerts',
                description: 'Receive alerts about AI employee status changes',
              },
              weeklyReports: {
                title: 'Weekly Reports',
                description: 'Receive weekly productivity and usage summaries',
              },
              marketingEmails: {
                title: 'Marketing Emails',
                description: 'Receive updates about new features and promotions',
              },
            };

            const config = labels[key];
            if (!config) return null;

            return (
              <div key={key} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <h4 className="text-label text-foreground">{config.title}</h4>
                  <p className="text-body-small text-muted-foreground">{config.description}</p>
                </div>
                <Checkbox
                  checked={value as boolean}
                  onCheckedChange={(checked) => 
                    handleNotificationChange(key as keyof NotificationSettings, checked as boolean)
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        {successMessages.user && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            {successMessages.user}
          </div>
        )}
        {successMessages.avatar && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            {successMessages.avatar}
          </div>
        )}
        <Button
          onClick={handleUserSubmit}
          disabled={!userForm.isValid || savingStates.user}
          className="min-w-[120px]"
        >
          {savingStates.user ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );

  const CompanyTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Company Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Company Name"
            value={companyForm.values.name}
            onChange={(e) => companyForm.setValue('name', e.target.value)}
            onBlur={() => companyForm.setTouched('name')}
            error={companyForm.errors.name}
            touched={companyForm.touched.name}
            required
            placeholder="Enter company name"
          />
          
          <div>
            <label className="text-label text-foreground mb-2 block">Industry</label>
            <InlineDropdown
              options={industryOptions}
              value={companyForm.values.industry}
              onChange={(value) => companyForm.setValue('industry', value)}
              placeholder="Select industry"
              className="w-full"
            />
          </div>
          
          <div>
            <label className="text-label text-foreground mb-2 block">Company Size</label>
            <InlineDropdown
              options={companySizeOptions}
              value={companyForm.values.size}
              onChange={(value) => companyForm.setValue('size', value)}
              placeholder="Select company size"
              className="w-full"
            />
          </div>
          
          <FormInput
            label="Website"
            value={companyForm.values.website}
            onChange={(e) => companyForm.setValue('website', e.target.value)}
            onBlur={() => companyForm.setTouched('website')}
            error={companyForm.errors.website}
            touched={companyForm.touched.website}
            placeholder="https://yourcompany.com"
            description="Include http:// or https://"
          />
          
          <FormInput
            label="Phone"
            value={companyForm.values.phone}
            onChange={(e) => companyForm.setValue('phone', e.target.value)}
            onBlur={() => companyForm.setTouched('phone')}
            error={companyForm.errors.phone}
            touched={companyForm.touched.phone}
            placeholder="+1 (555) 123-4567"
          />
          
          <div>
            <label className="text-label text-foreground mb-2 block">Country</label>
            <InlineDropdown
              options={countryOptions}
              value={companyForm.values.country}
              onChange={(value) => companyForm.setValue('country', value)}
              placeholder="Select country"
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        {successMessages.company && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            {successMessages.company}
          </div>
        )}
        <Button
          onClick={handleCompanySubmit}
          disabled={!companyForm.isValid || savingStates.company}
          className="min-w-[120px]"
        >
          {savingStates.company ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );

  const BillingTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Current Plan</h3>
        {billing && (
          <div className="bg-muted rounded-lg p-3 border-l-4 border-primary">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-foreground capitalize">{billing.plan} Plan</h4>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                billing.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {billing.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Advanced features, unlimited AI employees, priority support
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-foreground font-medium">${billing.amount}/{billing.currency}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">
                Next billing: {new Date(billing.currentPeriodEnd).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="heading-quaternary text-foreground mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Usage This Month
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-background border border-border rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-foreground">Tasks Completed</span>
            </div>
            <div className="text-lg font-bold text-foreground">1,247</div>
            <div className="text-xs text-muted-foreground">of ∞ included</div>
          </div>
          <div className="bg-background border border-border rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-medium text-foreground">Agent Hours</span>
            </div>
            <div className="text-lg font-bold text-foreground">342</div>
            <div className="text-xs text-muted-foreground">of ∞ included</div>
          </div>
          <div className="bg-background border border-border rounded-lg p-3">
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
        <h3 className="heading-quaternary text-foreground mb-3 flex items-center gap-2">
          <Download className="w-4 h-4" />
          Invoice History
        </h3>
        <div className="space-y-1">
          {invoices.map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between p-2 border border-border rounded-lg">
              <div>
                <p className="text-xs font-medium text-foreground">
                  {new Date(invoice.date).toLocaleDateString()}
                </p>
                <p className="text-xs text-muted-foreground">Enterprise Plan</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">${invoice.amount}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {invoice.status}
                </span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => handleDownloadInvoice(invoice.id)}
                >
                  <Download className="w-3 h-3" />
                </Button>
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
        <h3 className="heading-quaternary text-foreground mb-3">Change Password</h3>
        <div className="max-w-md space-y-3">
          <div className="relative">
            <FormInput
              label="Current Password"
              type={showPasswords.current ? 'text' : 'password'}
              value={passwordForm.values.currentPassword}
              onChange={(e) => passwordForm.setValue('currentPassword', e.target.value)}
              onBlur={() => passwordForm.setTouched('currentPassword')}
              error={passwordForm.errors.currentPassword}
              touched={passwordForm.touched.currentPassword}
              required
              placeholder="Enter current password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute right-2 top-8"
              onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
            >
              {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>

          <div className="relative">
            <FormInput
              label="New Password"
              type={showPasswords.new ? 'text' : 'password'}
              value={passwordForm.values.newPassword}
              onChange={(e) => passwordForm.setValue('newPassword', e.target.value)}
              onBlur={() => passwordForm.setTouched('newPassword')}
              error={passwordForm.errors.newPassword}
              touched={passwordForm.touched.newPassword}
              required
              placeholder="Enter new password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute right-2 top-8"
              onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
            >
              {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <PasswordStrengthIndicator
              password={passwordForm.values.newPassword}
              score={passwordStrength.score}
              requirements={passwordStrength.requirements}
            />
          </div>

          <div className="relative">
            <FormInput
              label="Confirm New Password"
              type={showPasswords.confirm ? 'text' : 'password'}
              value={passwordForm.values.confirmPassword}
              onChange={(e) => passwordForm.setValue('confirmPassword', e.target.value)}
              onBlur={() => passwordForm.setTouched('confirmPassword')}
              error={passwordForm.errors.confirmPassword}
              touched={passwordForm.touched.confirmPassword}
              required
              placeholder="Confirm new password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute right-2 top-8"
              onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
            >
              {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>

          <div className="flex justify-end gap-2">
            {successMessages.password && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle className="w-4 h-4" />
                {successMessages.password}
              </div>
            )}
            <Button
              onClick={handlePasswordSubmit}
              disabled={!passwordForm.isValid || savingStates.password || passwordStrength.score < 60}
              variant="outline"
            >
              {savingStates.password ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Changing...
                </>
              ) : (
                'Change Password'
              )}
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Two-Factor Authentication</h3>
        <div className="p-3 border border-border rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-medium text-foreground">2FA Status</h4>
              <p className="text-xs text-muted-foreground">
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
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
              )}
              <Checkbox
                checked={security?.twoFactorEnabled || false}
                onCheckedChange={(checked) => 
                  handleSecurityUpdate({ twoFactorEnabled: checked as boolean })
                }
                disabled={savingStates.security}
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Session Settings</h3>
        <div className="space-y-3">
          <div>
            <label className="text-label text-foreground mb-2 block">Session Timeout</label>
            <InlineDropdown
              options={sessionTimeoutOptions}
              value={security?.sessionTimeout || '1hour'}
              onChange={(value) => handleSecurityUpdate({ sessionTimeout: value })}
              placeholder="Select timeout duration"
              className="w-full"
            />
            <p className="text-body-small text-muted-foreground mt-1">Automatically log out after period of inactivity</p>
          </div>
          
          <div className="p-3 border border-border rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-medium text-foreground">Auto-logout on inactivity</h4>
                <p className="text-xs text-muted-foreground">Automatically log out when inactive</p>
              </div>
              <Checkbox
                checked={security?.autoLogout || false}
                onCheckedChange={(checked) => 
                  handleSecurityUpdate({ autoLogout: checked as boolean })
                }
                disabled={savingStates.security}
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="heading-quaternary text-foreground mb-3">Active Sessions</h3>
        <div className="space-y-1">
          {sessions.map((session) => (
            <div key={session.id} className="flex items-center justify-between p-2 border border-border rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-muted rounded flex items-center justify-center">
                  <Smartphone className="w-3 h-3 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">
                    {session.device}
                    {session.current && (
                      <span className="ml-2 text-xs bg-green-100 text-green-700 px-1 py-0.5 rounded-full">
                        Current
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {session.location} • Last active: {session.lastActive}
                  </p>
                </div>
              </div>
              {!session.current && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRevokeSession(session.id)}
                >
                  Revoke
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {successMessages.security && (
        <div className="flex items-center gap-2 text-green-600 text-xs">
          <CheckCircle className="w-3 h-3" />
          {successMessages.security}
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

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
    <div className="max-w-5xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="heading-tertiary text-foreground mb-2">Account Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, company settings, billing, and security preferences.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Sidebar Navigation */}
        <div className="lg:w-56">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'default' : 'ghost'}
                  onClick={() => setActiveTab(tab.id)}
                  className="w-full justify-start text-sm h-10"
                  size="sm"
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {tab.label}
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};
