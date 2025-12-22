/**
 * Connections Service
 * 
 * Handles external system integrations (part of Records)
 */

import { apiClient } from './api-client';

type ConnectionCategory = 'google' | 'microsoft' | 'productivity' | 'crm' | 'automation';

interface Connection {
  id: string;
  name: string;
  category: ConnectionCategory;
  icon: string;
  isConnected: boolean;
  lastSynced?: string;
  accountEmail?: string;
  permissions?: string[];
}

export const connectionsService = {
  /**
   * List all available connections
   */
  async listConnections(): Promise<Connection[]> {
    return apiClient.get('/records/connections');
  },

  /**
   * Get connection details
   */
  async getConnection(connectionId: string): Promise<Connection> {
    return apiClient.get(`/records/connections/${connectionId}`);
  },

  /**
   * Initiate OAuth flow for a connection
   */
  async connectIntegration(connectionId: string): Promise<{ redirectUrl: string }> {
    return apiClient.post(`/records/connections/${connectionId}/connect`);
  },

  /**
   * Disconnect an integration
   */
  async disconnectIntegration(connectionId: string): Promise<void> {
    return apiClient.post(`/records/connections/${connectionId}/disconnect`);
  },

  /**
   * Sync data from a connection
   */
  async syncConnection(connectionId: string): Promise<{ status: string }> {
    return apiClient.post(`/records/connections/${connectionId}/sync`);
  }
};
