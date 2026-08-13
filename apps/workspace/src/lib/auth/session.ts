export const CYRENZA_SESSION_USER_CLAIM = 'https://cyrenza.com/session/user';

export interface CyrenzaSessionUser {
  id?: string;
  user_id?: string;
  email: string;
  username?: string;
  full_name?: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  profile?: {
    first_name?: string;
    last_name?: string;
    display_name?: string;
    avatar_url?: string;
    [key: string]: unknown;
  };
  role?: string;
  roles?: string[];
  tenant_id: string;
  workspace_id?: string;
  workspaces?: string[];
  created_at?: string;
  updated_at?: string;
  preferences?: Record<string, unknown>;
}
