/**
 * Cyrenza Auth Store Types
 */

import type { CyrenzaSessionUser } from '@/lib/auth/session';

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
  notification_settings: NotificationSettings;
  ui_settings: UISettings;
  professional?: ProfessionalPreferences;
}

export interface ProfessionalPreferences {
  enabled: boolean;
  preferred_area_unit: 'firm_default' | 'sqm' | 'sqft';
  preferred_currency?: string | null;
  response_detail: 'concise' | 'standard' | 'detailed';
  citation_presentation: 'inline' | 'footnotes';
  output_conventions: string[];
}

export interface NotificationSettings {
  email_enabled: boolean;
  push_enabled: boolean;
  agent_mentions: boolean;
}

export interface UISettings {
  sidebar_collapsed: boolean;
  chat_panel_width: number;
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

  // Context
  currentTenantId: string | null;
  currentWorkspaceId: string | null;
}

export interface AuthActions {
  hydrateAuth0User: (user: CyrenzaSessionUser) => void;

  // Resolve the Auth0 identity against authoritative Cyrenza firm data.
  initAuth0Session: () => Promise<void>;
  
  // Session management
  initSession: () => Promise<boolean>;
  refreshToken: () => Promise<void>;
  logout: () => Promise<void>;
  
  // User actions
  fetchUser: () => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;

  // Context actions
  setWorkspace: (workspaceId: string | null) => void;

  // State actions
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type AuthStore = AuthState & AuthActions;
