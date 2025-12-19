/**
 * Documents Service
 * 
 * Handles document upload, parsing, and annotation retrieval.
 * Note: File uploads use multipart/form-data, not the unified service pattern
 */

import { api } from './apiClient';
import { unifiedServiceClient } from './unified-service';
import type {
  Document,
  DocumentAnnotation,
  ServiceResponse,
} from '@/types/services.types';

/**
 * Documents Service - Document processing and management
 */
export const documentsService = {
  // ============================================================================
  // DOCUMENT UPLOAD (Direct API call, not unified service)
  // ============================================================================

  /**
   * Upload a document file
   * Uses multipart/form-data upload
   */
  upload: async (
    file: File,
    metadata?: {
      project_id?: string;
      canvas_id?: string;
      description?: string;
    }
  ): Promise<ServiceResponse<Document>> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      if (metadata?.project_id) {
        formData.append('project_id', metadata.project_id);
      }
      if (metadata?.canvas_id) {
        formData.append('canvas_id', metadata.canvas_id);
      }
      if (metadata?.description) {
        formData.append('description', metadata.description);
      }

      const response = await api.post<Document>('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] Upload failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Upload failed',
      };
    }
  },

  /**
   * Upload multiple documents
   */
  uploadMultiple: async (
    files: File[],
    metadata?: {
      project_id?: string;
      canvas_id?: string;
    }
  ): Promise<ServiceResponse<Document[]>> => {
    try {
      const formData = new FormData();
      
      files.forEach((file) => {
        formData.append(`files`, file);
      });
      
      if (metadata?.project_id) {
        formData.append('project_id', metadata.project_id);
      }
      if (metadata?.canvas_id) {
        formData.append('canvas_id', metadata.canvas_id);
      }

      const response = await api.post<Document[]>('/documents/upload-multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] Multiple upload failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Upload failed',
      };
    }
  },

  // ============================================================================
  // DOCUMENT OPERATIONS (Unified Service)
  // ============================================================================

  /**
   * Parse an uploaded document
   */
  parse: async (documentId: string): Promise<ServiceResponse<Document>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'parse_document',
      data: { document_id: documentId },
    });
  },

  /**
   * Get document by ID
   */
  get: async (documentId: string): Promise<ServiceResponse<Document>> => {
    try {
      const response = await api.get<Document>(`/documents/${documentId}`);
      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] Get failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Get document failed',
      };
    }
  },

  /**
   * List documents with filters
   */
  list: async (filters?: {
    project_id?: string;
    canvas_id?: string;
    parsed?: boolean;
    limit?: number;
  }): Promise<ServiceResponse<Document[]>> => {
    try {
      const params = new URLSearchParams();
      
      if (filters?.project_id) params.append('project_id', filters.project_id);
      if (filters?.canvas_id) params.append('canvas_id', filters.canvas_id);
      if (filters?.parsed !== undefined) params.append('parsed', String(filters.parsed));
      if (filters?.limit) params.append('limit', String(filters.limit));

      const response = await api.get<Document[]>(`/documents?${params.toString()}`);
      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] List failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'List documents failed',
      };
    }
  },

  /**
   * Delete a document
   */
  delete: async (documentId: string): Promise<ServiceResponse<void>> => {
    try {
      await api.delete(`/documents/${documentId}`);
      return {
        status: 'success',
      };
    } catch (error: any) {
      console.error('[Documents] Delete failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Delete failed',
      };
    }
  },

  // ============================================================================
  // DOCUMENT ANNOTATIONS
  // ============================================================================

  /**
   * Get visual annotations for a document
   */
  getAnnotations: async (documentId: string): Promise<ServiceResponse<DocumentAnnotation[]>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'get_document_annotations',
      data: { document_id: documentId },
    });
  },

  /**
   * Create a new annotation on a document
   */
  createAnnotation: async (
    documentId: string,
    annotation: {
      page_number: number;
      x: number;
      y: number;
      width: number;
      height: number;
      type: 'highlight' | 'note' | 'extraction';
      content?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<ServiceResponse<DocumentAnnotation>> => {
    try {
      const response = await api.post<DocumentAnnotation>(
        `/documents/${documentId}/annotations`,
        annotation
      );
      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] Create annotation failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Create annotation failed',
      };
    }
  },

  /**
   * Update an annotation
   */
  updateAnnotation: async (
    annotationId: string,
    updates: {
      content?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<ServiceResponse<DocumentAnnotation>> => {
    try {
      const response = await api.patch<DocumentAnnotation>(
        `/documents/annotations/${annotationId}`,
        updates
      );
      return {
        status: 'success',
        data: response.data,
      };
    } catch (error: any) {
      console.error('[Documents] Update annotation failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Update annotation failed',
      };
    }
  },

  /**
   * Delete an annotation
   */
  deleteAnnotation: async (annotationId: string): Promise<ServiceResponse<void>> => {
    try {
      await api.delete(`/documents/annotations/${annotationId}`);
      return {
        status: 'success',
      };
    } catch (error: any) {
      console.error('[Documents] Delete annotation failed:', error);
      return {
        status: 'error',
        message: error.response?.data?.detail || 'Delete annotation failed',
      };
    }
  },

  // ============================================================================
  // CONVENIENCE METHODS
  // ============================================================================

  /**
   * Upload and parse a document in one call
   */
  uploadAndParse: async (
    file: File,
    metadata?: {
      project_id?: string;
      canvas_id?: string;
    }
  ): Promise<ServiceResponse<Document>> => {
    // First upload
    const uploadResponse = await documentsService.upload(file, metadata);
    
    if (uploadResponse.status !== 'success' || !uploadResponse.data) {
      return uploadResponse;
    }

    const documentId = uploadResponse.data.id;

    // Then parse
    const parseResponse = await documentsService.parse(documentId);
    
    return parseResponse;
  },

  /**
   * Check parsing status (poll until complete)
   */
  waitForParsing: async (
    documentId: string,
    maxWaitTime: number = 60000 // 1 minute default
  ): Promise<ServiceResponse<Document>> => {
    const startTime = Date.now();
    const pollInterval = 2000; // Poll every 2 seconds

    while (Date.now() - startTime < maxWaitTime) {
      const response = await documentsService.get(documentId);
      
      if (response.status !== 'success' || !response.data) {
        return response;
      }

      // Check if parsing is complete
      if (response.data.parsed) {
        return response;
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }

    // Timeout
    return {
      status: 'error',
      message: 'Parsing timeout - document did not complete parsing within the specified time',
    };
  },
};

/**
 * Export for convenience
 */
export default documentsService;
