/**
 * Settings Service
 * 
 * Handles organization settings API calls
 */

import { apiClient } from './api-client';

interface OrgSettings {
  name: string;
  logo?: string;
  timezone: string;
  dateFormat: string;
  defaultLanguage: string;
}

export const settingsService = {
  /**
   * Get organization settings
   */
  async getOrgSettings(): Promise<OrgSettings> {
    return apiClient.get('/settings/org');
  },

  /**
   * Update organization settings
   */
  async updateOrgSettings(settings: Partial<OrgSettings>): Promise<OrgSettings> {
    return apiClient.put('/settings/org', settings);
  }
};

/**
 * Members Service
 * 
 * Handles team member management
 */

interface Member {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  joinedAt: string;
}

export const membersService = {
  /**
   * List all members
   */
  async listMembers(): Promise<Member[]> {
    return apiClient.get('/settings/members');
  },

  /**
   * Invite a user
   */
  async inviteUser(email: string, role: Member['role']): Promise<{ inviteId: string }> {
    return apiClient.post('/settings/members/invite', { email, role });
  },

  /**
   * Remove a user
   */
  async removeUser(userId: string): Promise<void> {
    return apiClient.delete(`/settings/members/${userId}`);
  },

  /**
   * Change a user's role
   */
  async changeRole(userId: string, role: Member['role']): Promise<Member> {
    return apiClient.put(`/settings/members/${userId}`, { role });
  }
};
