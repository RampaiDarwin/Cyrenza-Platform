/**
 * Projects Service
 * 
 * Handles all project-related operations using the unified service pattern.
 * Backend endpoint: POST /api/v1/service/projects
 */

import { unifiedServiceClient } from './unified-service';
import type {
  Project,
  Canvas,
  CanvasRow,
  CanvasColumn,
  ServiceResponse,
} from '@/types/services.types';

/**
 * Projects Service - Comprehensive project management
 */
export const projectsService = {
  // ============================================================================
  // PROJECT CRUD OPERATIONS
  // ============================================================================

  /**
   * List all projects with optional filtering and pagination
   */
  list: async (filters?: {
    team_id?: string;
    status?: 'active' | 'archived' | 'completed';
    search?: string;
    owner_id?: string;
  }): Promise<ServiceResponse<Project[]>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'list_projects',
      data: filters || {},
      options: {
        pagination: { page: 1, limit: 50 },
        include_relations: ['team', 'owner'],
        sort: 'updated_at:desc',
      },
    });
  },

  /**
   * Create a new project
   */
  create: async (data: {
    name: string;
    description?: string;
    team_id?: string;
    status?: 'active' | 'archived';
  }): Promise<ServiceResponse<Project>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'create_project',
      data: {
        name: data.name,
        description: data.description || '',
        team_id: data.team_id,
        status: data.status || 'active',
      },
      options: {
        include_relations: ['team', 'owner'],
      },
    });
  },

  /**
   * Get a single project by ID
   */
  get: async (projectId: string): Promise<ServiceResponse<Project>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'get_project',
      data: { project_id: projectId },
      options: {
        include_relations: ['team', 'owner', 'members', 'canvases'],
      },
    });
  },

  /**
   * Update an existing project
   */
  update: async (
    projectId: string,
    updates: {
      name?: string;
      description?: string;
      status?: 'active' | 'archived' | 'completed';
      team_id?: string;
    }
  ): Promise<ServiceResponse<Project>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_project',
      data: {
        project_id: projectId,
        ...updates,
      },
      options: {
        include_relations: ['team'],
      },
    });
  },

  /**
   * Delete a project
   */
  delete: async (projectId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'delete_project',
      data: { project_id: projectId },
    });
  },

  /**
   * Archive a project
   */
  archive: async (projectId: string): Promise<ServiceResponse<Project>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'archive_project',
      data: { project_id: projectId },
    });
  },

  /**
   * Restore an archived project
   */
  restore: async (projectId: string): Promise<ServiceResponse<Project>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'restore_project',
      data: { project_id: projectId },
    });
  },

  // ============================================================================
  // CANVAS OPERATIONS
  // ============================================================================

  /**
   * List all canvases in a project
   */
  getCanvases: async (projectId: string): Promise<ServiceResponse<Canvas[]>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'list_project_canvases',
      data: { project_id: projectId },
      options: {
        include_relations: ['columns', 'rows'],
        sort: 'created_at:asc',
      },
    });
  },

  /**
   * Create a new canvas in a project
   */
  createCanvas: async (
    projectId: string,
    canvasData: {
      name: string;
      type: 'spreadsheet' | 'document';
      template_id?: string;
    }
  ): Promise<ServiceResponse<Canvas>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'create_project_canvas',
      data: {
        project_id: projectId,
        canvas_name: canvasData.name,
        canvas_type: canvasData.type,
        template_id: canvasData.template_id,
      },
      options: {
        include_relations: ['columns', 'rows'],
      },
    });
  },

  /**
   * Get a single canvas by ID
   */
  getCanvas: async (canvasId: string): Promise<ServiceResponse<Canvas>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'get_canvas',
      data: { canvas_id: canvasId },
      options: {
        include_relations: ['columns', 'rows'],
      },
    });
  },

  /**
   * Update canvas metadata (name, etc.)
   */
  updateCanvas: async (
    canvasId: string,
    updates: {
      name?: string;
    }
  ): Promise<ServiceResponse<Canvas>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_canvas',
      data: {
        canvas_id: canvasId,
        ...updates,
      },
    });
  },

  /**
   * Delete a canvas
   */
  deleteCanvas: async (canvasId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'delete_canvas',
      data: { canvas_id: canvasId },
    });
  },

  /**
   * Populate canvas from uploaded document
   */
  populateCanvasFromDocument: async (
    canvasId: string,
    documentId: string
  ): Promise<ServiceResponse<Canvas>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'populate_canvas_from_document',
      data: {
        canvas_id: canvasId,
        document_id: documentId,
      },
      options: {
        include_relations: ['columns', 'rows'],
      },
    });
  },

  // ============================================================================
  // CANVAS ROWS (Spreadsheet Canvas)
  // ============================================================================

  /**
   * Add a new row to a spreadsheet canvas
   */
  addRow: async (
    canvasId: string,
    rowData: Record<string, any>,
    order?: number
  ): Promise<ServiceResponse<CanvasRow>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'add_canvas_row',
      data: {
        canvas_id: canvasId,
        row_data: rowData,
        order: order,
      },
    });
  },

  /**
   * Update an existing row
   */
  updateRow: async (
    rowId: string,
    rowData: Record<string, any>
  ): Promise<ServiceResponse<CanvasRow>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_canvas_row',
      data: {
        row_id: rowId,
        row_data: rowData,
      },
    });
  },

  /**
   * Delete a row
   */
  deleteRow: async (rowId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'delete_canvas_row',
      data: { row_id: rowId },
    });
  },

  /**
   * Reorder rows in a canvas
   */
  reorderRows: async (
    canvasId: string,
    rowOrders: { row_id: string; order: number }[]
  ): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'reorder_canvas_rows',
      data: {
        canvas_id: canvasId,
        row_orders: rowOrders,
      },
    });
  },

  // ============================================================================
  // CANVAS CELLS (Spreadsheet Canvas)
  // ============================================================================

  /**
   * Update a single cell in a spreadsheet canvas
   */
  updateCell: async (
    canvasId: string,
    rowId: string,
    columnId: string,
    value: any
  ): Promise<ServiceResponse<CanvasRow>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_canvas_cell',
      data: {
        canvas_id: canvasId,
        row_id: rowId,
        column_id: columnId,
        value: value,
      },
    });
  },

  /**
   * Bulk update multiple cells at once
   */
  bulkUpdateCells: async (
    canvasId: string,
    updates: {
      row_id: string;
      column_id: string;
      value: any;
    }[]
  ): Promise<ServiceResponse<CanvasRow[]>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'bulk_update_cells',
      data: {
        canvas_id: canvasId,
        cell_updates: updates,
      },
    });
  },

  // ============================================================================
  // CANVAS COLUMNS (Spreadsheet Canvas)
  // ============================================================================

  /**
   * Add a new column to a spreadsheet canvas
   */
  addColumn: async (
    canvasId: string,
    columnData: {
      name: string;
      type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email';
      options?: string[];
      order?: number;
      width?: number;
    }
  ): Promise<ServiceResponse<CanvasColumn>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'add_canvas_column',
      data: {
        canvas_id: canvasId,
        ...columnData,
      },
    });
  },

  /**
   * Update a column
   */
  updateColumn: async (
    columnId: string,
    updates: {
      name?: string;
      type?: string;
      options?: string[];
      width?: number;
    }
  ): Promise<ServiceResponse<CanvasColumn>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_canvas_column',
      data: {
        column_id: columnId,
        ...updates,
      },
    });
  },

  /**
   * Delete a column
   */
  deleteColumn: async (columnId: string): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'delete_canvas_column',
      data: { column_id: columnId },
    });
  },

  /**
   * Reorder columns in a canvas
   */
  reorderColumns: async (
    canvasId: string,
    columnOrders: { column_id: string; order: number }[]
  ): Promise<ServiceResponse<void>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'reorder_canvas_columns',
      data: {
        canvas_id: canvasId,
        column_orders: columnOrders,
      },
    });
  },

  // ============================================================================
  // DOCUMENT CANVAS OPERATIONS
  // ============================================================================

  /**
   * Update document canvas content
   */
  updateDocumentContent: async (
    canvasId: string,
    content: string
  ): Promise<ServiceResponse<Canvas>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'update_document_content',
      data: {
        canvas_id: canvasId,
        content: content,
      },
    });
  },

  /**
   * Get document canvas content
   */
  getDocumentContent: async (canvasId: string): Promise<ServiceResponse<{ content: string }>> => {
    return await unifiedServiceClient.call('projects', {
      action: 'get_document_content',
      data: { canvas_id: canvasId },
    });
  },
};

/**
 * Export for convenience
 */
export default projectsService;
