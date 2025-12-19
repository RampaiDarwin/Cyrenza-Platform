/**
 * Airtable Integration Service
 * 
 * Complete Airtable API integration with OAuth 2.0 authentication
 * Provides full CRUD operations for Airtable bases, tables, and records.
 * 
 * Backend Endpoints: app/api/endpoints/airtable.py
 * 
 * @version 1.0.0
 * @see https://api.cyrenza.com/docs - Full API documentation
 */

import { api } from './apiClient';

// ==================== TYPES ====================

export interface AirtableOAuthUrlResponse {
  status: 'success' | 'error';
  data: {
    authorization_url: string;
    state: string;
  };
  message?: string;
}

export interface AirtableOAuthCallbackResponse {
  status: 'success' | 'error';
  data: {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    token_type: string;
    scope?: string;
  };
  message?: string;
}

export interface AirtableBase {
  id: string;
  name: string;
  permission_level: 'read' | 'comment' | 'edit' | 'create';
}

export interface AirtableBasesResponse {
  status: 'success' | 'error';
  data: {
    bases: AirtableBase[];
  };
  message?: string;
}

export interface AirtableField {
  id: string;
  name: string;
  type: string;
  description?: string;
  options?: any;
}

export interface AirtableTable {
  id: string;
  name: string;
  description?: string;
  primary_field_id: string;
  fields: AirtableField[];
}

export interface AirtableSchemaResponse {
  status: 'success' | 'error';
  data: {
    tables: AirtableTable[];
  };
  message?: string;
}

export interface AirtableRecord {
  id: string;
  fields: Record<string, any>;
  created_time: string;
}

export interface AirtableRecordsResponse {
  status: 'success' | 'error';
  data: {
    records: AirtableRecord[];
    offset?: string;
  };
  message?: string;
}

export interface CreateRecordRequest {
  base_id: string;
  table_id: string;
  fields: Record<string, any>;
}

export interface UpdateRecordRequest {
  base_id: string;
  table_id: string;
  record_id: string;
  fields: Record<string, any>;
}

export interface DeleteRecordRequest {
  base_id: string;
  table_id: string;
  record_id: string;
}

// ==================== AIRTABLE SERVICE ====================

/**
 * Airtable Integration Service
 * Full OAuth and CRUD operations for Airtable
 */
export const airtableAPI = {
  /**
   * 1. Start OAuth Flow - Get Authorization URL
   * 
   * Generates the Airtable OAuth authorization URL to redirect user to.
   * User will authenticate with Airtable and grant permissions.
   * 
   * @param frontendRedirectUrl - Where to redirect user after OAuth completes on backend
   * @returns Authorization URL and state parameter
   * 
   * @example
   * ```typescript
   * const response = await airtableAPI.getAuthUrl(
   *   'https://app.cyrenza.com/workspace?integration=airtable&status=connected'
   * );
   * 
   * // Redirect user to Airtable
   * window.location.href = response.data.authorization_url;
   * ```
   */
  async getAuthUrl(frontendRedirectUrl: string): Promise<AirtableOAuthUrlResponse> {
    try {
      console.log('🔵 [AirtableAPI] Requesting auth URL from backend...');
      console.log('🔵 [AirtableAPI] Frontend redirect:', frontendRedirectUrl);
      
      const response = await api.get<AirtableOAuthUrlResponse>(
        '/integrations/airtable/auth/url',
        {
          params: { frontend_redirect: frontendRedirectUrl }
        }
      );
      
      console.log('✅ [AirtableAPI] Response received:', response);
      return response.data!;
    } catch (error: any) {
      console.error('❌ [AirtableAPI] Failed to get auth URL:', error);
      console.error('❌ [AirtableAPI] Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      
      throw new Error(
        error.response?.data?.message || 
        error.response?.data?.detail ||
        error.message ||
        'Failed to get Airtable authorization URL'
      );
    }
  },

  /**
   * 2. OAuth Callback - Exchange Code for Token
   * 
   * Handles the OAuth callback after user authorizes.
   * Exchanges the authorization code for an access token.
   * 
   * @param code - Authorization code from Airtable callback
   * @param state - State parameter to verify request authenticity
   * @returns Access token and refresh token
   * 
   * @example
   * ```typescript
   * // In your callback route handler
   * const params = new URLSearchParams(window.location.search);
   * const code = params.get('code');
   * const state = params.get('state');
   * 
   * // Verify state matches
   * const savedState = sessionStorage.getItem('airtable_oauth_state');
   * if (state !== savedState) {
   *   throw new Error('Invalid state parameter');
   * }
   * 
   * const tokens = await airtableAPI.handleCallback(code!, state!);
   * console.log('Access token:', tokens.access_token);
   * ```
   */
  async handleCallback(
    code: string,
    state: string
  ): Promise<AirtableOAuthCallbackResponse> {
    try {
      const response = await api.get<AirtableOAuthCallbackResponse>(
        '/integrations/airtable/auth/callback',
        {
          params: { code, state }
        }
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] OAuth callback failed:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to complete Airtable authorization'
      );
    }
  },

  /**
   * 3. List Accessible Bases
   * 
   * Get all Airtable bases the user has access to.
   * Requires authenticated user with valid access token.
   * 
   * @returns List of bases with permission levels
   * 
   * @example
   * ```typescript
   * const { bases } = await airtableAPI.listBases();
   * 
   * bases.forEach(base => {
   *   console.log(`${base.name} (${base.permission_level})`);
   * });
   * ```
   */
  async listBases(): Promise<AirtableBasesResponse> {
    try {
      const response = await api.get<AirtableBasesResponse>(
        '/integrations/airtable/bases'
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to list bases:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to list Airtable bases'
      );
    }
  },

  /**
   * 4. Get Base Schema
   * 
   * Retrieve the complete schema (tables and fields) for a specific base.
   * 
   * @param baseId - The Airtable base ID
   * @returns Complete schema with all tables and fields
   * 
   * @example
   * ```typescript
   * const { tables } = await airtableAPI.getBaseSchema('appXXXXXXXXXXXXXX');
   * 
   * tables.forEach(table => {
   *   console.log(`Table: ${table.name}`);
   *   table.fields.forEach(field => {
   *     console.log(`  - ${field.name} (${field.type})`);
   *   });
   * });
   * ```
   */
  async getBaseSchema(baseId: string): Promise<AirtableSchemaResponse> {
    try {
      const response = await api.get<AirtableSchemaResponse>(
        `/integrations/airtable/bases/${baseId}/schema`
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to get base schema:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to get Airtable base schema'
      );
    }
  },

  /**
   * 5. List Records from Table
   * 
   * Get records from a specific table in a base.
   * Supports pagination via offset parameter.
   * 
   * @param baseId - The Airtable base ID
   * @param tableId - The table ID or name
   * @param options - Query options (filters, sorts, pagination)
   * @returns List of records with pagination info
   * 
   * @example
   * ```typescript
   * const { records, offset } = await airtableAPI.listRecords(
   *   'appXXXXXXXXXXXXXX',
   *   'tblYYYYYYYYYYYYYY',
   *   {
   *     pageSize: 100,
   *     offset: undefined,
   *     filterByFormula: '{Status} = "Active"',
   *     sort: [{ field: 'Name', direction: 'asc' }]
   *   }
   * );
   * 
   * records.forEach(record => {
   *   console.log(record.fields);
   * });
   * 
   * // Pagination - fetch next page
   * if (offset) {
   *   const nextPage = await airtableAPI.listRecords(
   *     baseId,
   *     tableId,
   *     { offset }
   *   );
   * }
   * ```
   */
  async listRecords(
    baseId: string,
    tableId: string,
    options?: {
      pageSize?: number;
      offset?: string;
      filterByFormula?: string;
      sort?: Array<{ field: string; direction: 'asc' | 'desc' }>;
      view?: string;
      fields?: string[];
    }
  ): Promise<AirtableRecordsResponse> {
    try {
      const params: any = {};
      if (options?.pageSize) params.pageSize = options.pageSize;
      if (options?.offset) params.offset = options.offset;
      if (options?.filterByFormula) params.filterByFormula = options.filterByFormula;
      if (options?.sort) params.sort = JSON.stringify(options.sort);
      if (options?.view) params.view = options.view;
      if (options?.fields) params.fields = options.fields.join(',');

      const response = await api.get<AirtableRecordsResponse>(
        `/integrations/airtable/bases/${baseId}/tables/${tableId}/records`,
        { params }
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to list records:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to list Airtable records'
      );
    }
  },

  /**
   * 6. Create Record
   * 
   * Create a new record in an Airtable table.
   * 
   * @param request - Record creation data
   * @returns Created record with ID
   * 
   * @example
   * ```typescript
   * const newRecord = await airtableAPI.createRecord({
   *   base_id: 'appXXXXXXXXXXXXXX',
   *   table_id: 'tblYYYYYYYYYYYYYY',
   *   fields: {
   *     'Name': 'John Doe',
   *     'Email': 'john@example.com',
   *     'Status': 'Active'
   *   }
   * });
   * 
   * console.log('Created record:', newRecord.data.id);
   * ```
   */
  async createRecord(
    request: CreateRecordRequest
  ): Promise<{ status: string; data: AirtableRecord }> {
    try {
      const response = await api.post<{ status: string; data: AirtableRecord }>(
        '/integrations/airtable/records/create',
        request
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to create record:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create Airtable record'
      );
    }
  },

  /**
   * 7. Update Record
   * 
   * Update an existing record in an Airtable table.
   * Only provided fields will be updated.
   * 
   * @param request - Record update data
   * @returns Updated record
   * 
   * @example
   * ```typescript
   * const updated = await airtableAPI.updateRecord({
   *   base_id: 'appXXXXXXXXXXXXXX',
   *   table_id: 'tblYYYYYYYYYYYYYY',
   *   record_id: 'recZZZZZZZZZZZZZZ',
   *   fields: {
   *     'Status': 'Completed',
   *     'Updated': new Date().toISOString()
   *   }
   * });
   * 
   * console.log('Updated record:', updated.data.fields);
   * ```
   */
  async updateRecord(
    request: UpdateRecordRequest
  ): Promise<{ status: string; data: AirtableRecord }> {
    try {
      const response = await api.patch<{ status: string; data: AirtableRecord }>(
        '/integrations/airtable/records/update',
        request
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to update record:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to update Airtable record'
      );
    }
  },

  /**
   * 8. Delete Record
   * 
   * Permanently delete a record from an Airtable table.
   * 
   * @param request - Record deletion data
   * @returns Success confirmation
   * 
   * @example
   * ```typescript
   * await airtableAPI.deleteRecord({
   *   base_id: 'appXXXXXXXXXXXXXX',
   *   table_id: 'tblYYYYYYYYYYYYYY',
   *   record_id: 'recZZZZZZZZZZZZZZ'
   * });
   * 
   * console.log('Record deleted successfully');
   * ```
   */
  async deleteRecord(request: DeleteRecordRequest): Promise<{ status: string }> {
    try {
      const response = await api.delete<{ status: string }>(
        '/integrations/airtable/records/delete',
        { data: request }
      );
      return response.data!;
    } catch (error: any) {
      console.error('[AirtableAPI] Failed to delete record:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to delete Airtable record'
      );
    }
  },
};

export default airtableAPI;
