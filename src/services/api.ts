import { STORAGE_KEYS } from '@/utils/constants';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// API Error Types
export interface APIError {
  message: string;
  status: number;
  code?: string;
}

// Generic API Response
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Auth Response Types
export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role?: 'admin' | 'manager' | 'employee' | 'viewer';
    avatar?: string;
    department?: string;
    permissions?: Array<{
      resource: string;
      actions: ('read' | 'write' | 'delete' | 'admin')[];
    }>;
    preferences?: {
      theme?: 'light' | 'dark' | 'auto';
      language?: string;
      timezone?: string;
      notifications?: boolean;
    };
    createdAt?: string;
    lastActive?: string;
  };
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  company?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Token Management
export const getAuthToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
};

// Base fetch wrapper with authentication
export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getAuthToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

// Authentication API Functions
export const authAPI = {
  // Register new user
  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Registration failed');
    }

    const data = await response.json();
    
    // Store token automatically
    if (data.token) {
      setAuthToken(data.token);
    }
    
    return data;
  },

  // Login user
  login: async (credentials: LoginData): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Login failed');
    }

    const data = await response.json();
    
    // Store token automatically
    if (data.token) {
      setAuthToken(data.token);
    }
    
    return data;
  },

  // Logout user
  logout: async (): Promise<void> => {
    const token = getAuthToken();
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        console.error('Logout API error:', error);
      }
    }
    removeAuthToken();
  },

  // Verify token and get user info
  verifyToken: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error('No token found');

    const response = await fetch(`${API_BASE_URL}/auth/verify`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        throw new Error('Token expired or invalid');
      }
      throw new Error('Token verification failed');
    }

    const data = await response.json();
    if (!data.valid) {
      throw new Error('Invalid token');
    }

    // Transform the response to match our User interface
    return {
      id: data.user.id,
      name: data.user.clientName,
      email: data.user.email || '',
      role: data.user.role
    };
  }
};

// AI Employees API
export const aiEmployeesAPI = {
  getAll: async () => {
    return apiRequest('/ai-employees');
  },

  getById: async (id: string) => {
    return apiRequest(`/ai-employees/${id}`);
  },

  create: async (employeeData: any) => {
    return apiRequest('/ai-employees', {
      method: 'POST',
      body: JSON.stringify(employeeData)
    });
  },

  update: async (id: string, updates: any) => {
    return apiRequest(`/ai-employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  delete: async (id: string) => {
    return apiRequest(`/ai-employees/${id}`, {
      method: 'DELETE'
    });
  }
};

// Tasks API
export const tasksAPI = {
  getAll: async () => {
    return apiRequest('/tasks');
  },

  getById: async (id: string) => {
    return apiRequest(`/tasks/${id}`);
  },

  create: async (taskData: any) => {
    return apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    });
  },

  update: async (id: string, updates: any) => {
    return apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  delete: async (id: string) => {
    return apiRequest(`/tasks/${id}`, {
      method: 'DELETE'
    });
  }
};

// Users API
export const usersAPI = {
  getProfile: async () => {
    return apiRequest('/users/profile');
  },

  updateProfile: async (updates: any) => {
    return apiRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }
};

// Conversations API
export const conversationsAPI = {
  getAll: async () => {
    return apiRequest('/conversations');
  },

  getById: async (id: string) => {
    return apiRequest(`/conversations/${id}`);
  },

  create: async (conversationData: any) => {
    return apiRequest('/conversations', {
      method: 'POST',
      body: JSON.stringify(conversationData)
    });
  }
};

// Messages API
export const messagesAPI = {
  getByConversation: async (conversationId: string) => {
    return apiRequest(`/messages?conversationId=${conversationId}`);
  },

  send: async (messageData: any) => {
    return apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData)
    });
  }
};

// Analytics API
export const analyticsAPI = {
  getDashboard: async () => {
    return apiRequest('/analytics/dashboard');
  },

  getReports: async (type: string, dateRange?: { start: string; end: string }) => {
    const params = new URLSearchParams({ type });
    if (dateRange) {
      params.append('start', dateRange.start);
      params.append('end', dateRange.end);
    }
    return apiRequest(`/analytics/reports?${params}`);
  }
};

// Files API
export const filesAPI = {
  upload: async (file: File, metadata?: any) => {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/files/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('File upload failed');
    }

    return response.json();
  },

  getAll: async () => {
    return apiRequest('/files');
  },

  getById: async (id: string) => {
    return apiRequest(`/files/${id}`);
  },

  delete: async (id: string) => {
    return apiRequest(`/files/${id}`, {
      method: 'DELETE'
    });
  }
};

export default {
  auth: authAPI,
  aiEmployees: aiEmployeesAPI,
  tasks: tasksAPI,
  users: usersAPI,
  conversations: conversationsAPI,
  messages: messagesAPI,
  analytics: analyticsAPI,
  files: filesAPI
};
