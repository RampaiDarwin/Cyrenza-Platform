// Simulated API functions for user and settings management

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  phone?: string;
  timezone: string;
  avatar?: string;
  role: 'admin' | 'user' | 'manager';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: string;
  website?: string;
  address?: string;
  phone?: string;
  country: string;
  timezone: string;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  taskUpdates: boolean;
  aiAlerts: boolean;
  weeklyReports: boolean;
  marketingEmails: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: string;
  autoLogout: boolean;
  passwordLastChanged: string;
  loginAttempts: number;
}

export interface BillingInfo {
  plan: 'free' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  amount: number;
  currency: string;
  paymentMethod?: {
    type: string;
    last4: string;
    expiryMonth: number;
    expiryYear: number;
  };
}

// Simulated data store
let userData: User = {
  id: '1',
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  phone: '',
  timezone: '',
  avatar: undefined,
  role: 'admin',
  isActive: true,
  lastLogin: undefined,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

let companyData: Company = {
  id: '1',
  name: '',
  industry: '',
  size: '',
  website: '',
  address: '',
  phone: '',
  country: '',
  timezone: '',
};

let notificationSettings: NotificationSettings = {
  email: true,
  push: true,
  sms: false,
  taskUpdates: true,
  aiAlerts: true,
  weeklyReports: true,
  marketingEmails: false,
};

let securitySettings: SecuritySettings = {
  twoFactorEnabled: false,
  sessionTimeout: '1hour',
  autoLogout: true,
  passwordLastChanged: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
  loginAttempts: 0,
};

const billingInfo: BillingInfo = {
  plan: 'enterprise',
  status: 'active',
  currentPeriodStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
  amount: 99,
  currency: 'USD',
  paymentMethod: {
    type: 'card',
    last4: '4242',
    expiryMonth: 12,
    expiryYear: 2026,
  },
};

// Utility function to simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// User API
export const userApi = {
  async getUser(): Promise<User> {
    await delay(500);
    return { ...userData };
  },

  async updateUser(updates: Partial<User>): Promise<User> {
    await delay(800);
    
    // Simulate email uniqueness check
    if (updates.email && updates.email !== userData.email) {
      const existingEmails = ['admin@company.com', 'user@test.com'];
      if (existingEmails.includes(updates.email)) {
        throw new Error('Email address is already in use');
      }
    }

    // Simulate username uniqueness check
    if (updates.username && updates.username !== userData.username) {
      const existingUsernames = ['admin', 'test', 'user123'];
      if (existingUsernames.includes(updates.username)) {
        throw new Error('Username is already taken');
      }
    }

    userData = {
      ...userData,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return { ...userData };
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await delay(1000);
    
    // Simulate password validation
    if (currentPassword !== 'currentpass123') {
      throw new Error('Current password is incorrect');
    }

    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long');
    }

    // Update password change timestamp
    securitySettings.passwordLastChanged = new Date().toISOString();
  },

  async uploadAvatar(file: File): Promise<string> {
    await delay(1500);
    
    // Simulate file upload
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      throw new Error('File size must be less than 5MB');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPEG, PNG, and GIF files are allowed');
    }

    // Simulate successful upload
    const avatarUrl = `https://avatars.example.com/${userData.id}/${Date.now()}.jpg`;
    userData.avatar = avatarUrl;
    userData.updatedAt = new Date().toISOString();
    
    return avatarUrl;
  },

  async deleteAvatar(): Promise<void> {
    await delay(500);
    userData.avatar = undefined;
    userData.updatedAt = new Date().toISOString();
  },
};

// Company API
export const companyApi = {
  async getCompany(): Promise<Company> {
    await delay(400);
    return { ...companyData };
  },

  async updateCompany(updates: Partial<Company>): Promise<Company> {
    await delay(700);
    
    companyData = {
      ...companyData,
      ...updates,
    };

    return { ...companyData };
  },
};

// Notifications API
export const notificationsApi = {
  async getSettings(): Promise<NotificationSettings> {
    await delay(300);
    return { ...notificationSettings };
  },

  async updateSettings(updates: Partial<NotificationSettings>): Promise<NotificationSettings> {
    await delay(600);
    
    notificationSettings = {
      ...notificationSettings,
      ...updates,
    };

    return { ...notificationSettings };
  },

  async testNotification(type: 'email' | 'push' | 'sms'): Promise<void> {
    await delay(1000);
    
    // Simulate sending test notification
    console.log(`Test ${type} notification sent successfully`);
  },
};

// Security API
export const securityApi = {
  async getSettings(): Promise<SecuritySettings> {
    await delay(400);
    return { ...securitySettings };
  },

  async updateSettings(updates: Partial<SecuritySettings>): Promise<SecuritySettings> {
    await delay(700);
    
    securitySettings = {
      ...securitySettings,
      ...updates,
    };

    return { ...securitySettings };
  },

  async enableTwoFactor(): Promise<{ qrCode: string; backupCodes: string[] }> {
    await delay(1200);
    
    // Simulate 2FA setup
    securitySettings.twoFactorEnabled = true;
    
    return {
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAADICAYAAACtWK6eAAAGH...',
      backupCodes: [
        '123456789',
        '987654321',
        '456789123',
        '789123456',
        '321654987',
        '654987321',
        '147258369',
        '963852741'
      ]
    };
  },

  async disableTwoFactor(password: string): Promise<void> {
    await delay(800);
    
    if (password !== 'currentpass123') {
      throw new Error('Password is incorrect');
    }

    securitySettings.twoFactorEnabled = false;
  },

  async getSessions(): Promise<Array<{
    id: string;
    device: string;
    location: string;
    ip: string;
    current: boolean;
    lastActive: string;
    userAgent: string;
  }>> {
    await delay(500);
    
    return [
      {
        id: '1',
        device: 'MacBook Pro',
        location: 'San Francisco, CA',
        ip: '192.168.1.100',
        current: true,
        lastActive: new Date().toISOString(),
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      },
      {
        id: '2',
        device: 'iPhone 15',
        location: 'San Francisco, CA',
        ip: '192.168.1.101',
        current: false,
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
      },
      {
        id: '3',
        device: 'Chrome Browser',
        location: 'New York, NY',
        ip: '203.0.113.42',
        current: false,
        lastActive: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    ];
  },

  async revokeSession(sessionId: string): Promise<void> {
    await delay(600);
    
    // Simulate session revocation
    console.log(`Session ${sessionId} revoked successfully`);
  },

  async revokeAllSessions(): Promise<void> {
    await delay(1000);
    
    // Simulate revoking all sessions except current
    console.log('All sessions except current have been revoked');
  },
};

// Billing API
export const billingApi = {
  async getBilling(): Promise<BillingInfo> {
    await delay(600);
    return { ...billingInfo };
  },

  async updatePaymentMethod(paymentMethod: BillingInfo['paymentMethod']): Promise<void> {
    await delay(1200);
    
    billingInfo.paymentMethod = paymentMethod;
  },

  async changePlan(plan: BillingInfo['plan']): Promise<void> {
    await delay(1000);
    
    billingInfo.plan = plan;
    
    // Update amount based on plan
    const planPricing = {
      free: 0,
      pro: 49,
      enterprise: 99,
    };
    
    billingInfo.amount = planPricing[plan];
  },

  async getInvoices(): Promise<Array<{
    id: string;
    date: string;
    amount: number;
    status: 'paid' | 'pending' | 'failed';
    downloadUrl: string;
  }>> {
    await delay(700);
    
    return [
      {
        id: 'inv_001',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 99,
        status: 'paid',
        downloadUrl: '/api/invoices/inv_001/download'
      },
      {
        id: 'inv_002',
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 99,
        status: 'paid',
        downloadUrl: '/api/invoices/inv_002/download'
      },
      {
        id: 'inv_003',
        date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 99,
        status: 'paid',
        downloadUrl: '/api/invoices/inv_003/download'
      }
    ];
  },

  async downloadInvoice(invoiceId: string): Promise<void> {
    await delay(800);
    
    // Simulate invoice download
    console.log(`Downloading invoice ${invoiceId}`);
    
    // In a real app, this would trigger a file download
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKc...`;
    link.download = `invoice-${invoiceId}.pdf`;
    link.click();
  },
};

// General API utilities
export const apiUtils = {
  async validateEmail(email: string): Promise<boolean> {
    await delay(300);
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return false;
    }

    // Simulate checking against a list of disposable email providers
    const disposableProviders = ['10minutemail.com', 'temp-mail.org', 'guerrillamail.com'];
    const domain = email.split('@')[1];
    
    return !disposableProviders.includes(domain);
  },

  async validateUsername(username: string): Promise<boolean> {
    await delay(400);
    
    if (username.length < 3 || username.length > 20) {
      return false;
    }

    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(username)) {
      return false;
    }

    // Check against reserved usernames
    const reservedUsernames = ['admin', 'root', 'api', 'support', 'system'];
    return !reservedUsernames.includes(username.toLowerCase());
  },

  async checkPasswordStrength(password: string): Promise<{
    score: number;
    feedback: string[];
    requirements: {
      length: boolean;
      uppercase: boolean;
      lowercase: boolean;
      numbers: boolean;
      symbols: boolean;
    };
  }> {
    await delay(200);
    
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /\d/.test(password),
      symbols: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    let score = 0;
    const feedback: string[] = [];

    if (requirements.length) score += 20;
    else feedback.push('Use at least 8 characters');

    if (requirements.uppercase) score += 20;
    else feedback.push('Include uppercase letters');

    if (requirements.lowercase) score += 20;
    else feedback.push('Include lowercase letters');

    if (requirements.numbers) score += 20;
    else feedback.push('Include numbers');

    if (requirements.symbols) score += 20;
    else feedback.push('Include symbols');

    // Check for common passwords
    const commonPasswords = ['password', '123456', 'qwerty', 'admin', 'letmein'];
    if (commonPasswords.includes(password.toLowerCase())) {
      score = Math.min(score, 20);
      feedback.push('Avoid common passwords');
    }

    return { score, feedback, requirements };
  },
};
