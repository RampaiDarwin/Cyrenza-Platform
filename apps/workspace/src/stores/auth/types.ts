/**
 * Cyrenza Auth Store Types
 */

// =============================================================================
// USER
// =============================================================================

export interface User {
  user_id: string;
  email: string;
  name: string;
  avatar_url?: string;
  roles: string[];
  scopes: string[];
  tenant_id: string;
  workspaces: string[];
  default_workspace_id?: string;
  preferences: UserPreferences;
  created_at: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  default_agent_id?: string;
  notification_settings: NotificationSettings;
  ui_settings: UISettings;
}

export interface NotificationSettings {
  email_enabled: boolean;
  push_enabled: boolean;
  workflow_completed: boolean;
  agent_mentions: boolean;
}

export interface UISettings {
  sidebar_collapsed: boolean;
  chat_panel_width: number;
}

// =============================================================================
// AUTH REQUESTS/RESPONSES
// =============================================================================

export interface LoginRequest {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type: 'bearer';
  expires_in: number;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company_name?: string;
}

export interface RegisterResponse {
  user_id: string;
  email: string;
  name: string;
  verification_required: boolean;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

// =============================================================================
// AUTH STORE
// =============================================================================

export interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Session
  accessToken: string | null;
  expiresAt: number | null;

  // Context
  currentTenantId: string | null;
  currentWorkspaceId: string | null;
}

export interface AuthActions {
  // Auth0 token exchange (production flow)
  exchangeToken: () => Promise<void>;
  
  // Session management
  initSession: () => Promise<boolean>;
  refreshToken: () => Promise<void>;
  logout: () => Promise<void>;
  
  // Dev auth (development only)
  devLogin: () => Promise<boolean>;

  // User actions
  fetchUser: () => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;

  // Context actions
  setWorkspace: (workspaceId: string) => void;

  // State actions
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type AuthStore = AuthState & AuthActions;
