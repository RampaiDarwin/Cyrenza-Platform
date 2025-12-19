// AI Canvas Service - API integration for Canvas system
import type {
  CanvasType,
  IndustryType,
  WorkspaceCanvasState,
  SpreadsheetCanvasState,
  DocumentCanvasState,
  AISuggestion,
  CrossCanvasLink
} from '@/types/canvas';

// API Configuration
const API_CONFIG = {
  baseURL: "https://api.cyrenza.com/api/v1",
  industryURL: "https://api.cyrenza.com/api/v1/industry",
  canvasURL: "https://api.cyrenza.com/api/v1/canvas",
  headers: {
    "Authorization": "Bearer {jwt_token}",
    "Content-Type": "application/json"
  }
};

export class AICanvasService {
  // Initialize workspace with familiar interface
  static async initializeWorkspace(
    workspaceId: string,
    canvasType: CanvasType,
    context: any
  ): Promise<WorkspaceCanvasState> {
    try {
      const response = await fetch(`${API_CONFIG.canvasURL}/familiar-interface/${workspaceId}/detect-and-generate`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          canvas_type: canvasType,
          workspace_context: context,
          preserve_familiar_interface: true,
          user_preferences: {
            preferred_currency_symbol: "$",
            preferred_date_format: "MM/DD/YYYY",
            preferred_font: "Calibri"
          }
        })
      });

      const result = await response.json();
      return this.transformAPIResponse(result.data);
    } catch (error) {
      console.error('Failed to initialize workspace:', error);
      return this.createFallbackWorkspace(workspaceId, canvasType);
    }
  }

  // Create spreadsheet canvas with Excel-like interface
  static async createSpreadsheetCanvas(
    workspaceId: string,
    industry: IndustryType,
    context: any
  ): Promise<SpreadsheetCanvasState> {
    try {
      const response = await fetch(`${API_CONFIG.industryURL}/canvas/spreadsheet/${workspaceId}`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          industry,
          workspace_context: context,
          ai_employee_preferences: {
            agent_types: ["financial_analyst", "data_specialist"],
            specialization_level: "industry_expert"
          }
        })
      });

      const result = await response.json();
      return this.transformSpreadsheetResponse(result.data);
    } catch (error) {
      console.error('Failed to create spreadsheet canvas:', error);
      return this.createFallbackSpreadsheet(workspaceId, industry);
    }
  }

  // Create document canvas with Word-like interface
  static async createDocumentCanvas(
    workspaceId: string,
    industry: IndustryType,
    context: any
  ): Promise<DocumentCanvasState> {
    try {
      const response = await fetch(`${API_CONFIG.industryURL}/canvas/document/${workspaceId}`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          industry,
          workspace_context: context,
          document_type: "business_report",
          template_preferences: {
            include_executive_summary: true,
            include_recommendations: true,
            professional_tone: true
          }
        })
      });

      const result = await response.json();
      return this.transformDocumentResponse(result.data);
    } catch (error) {
      console.error('Failed to create document canvas:', error);
      return this.createFallbackDocument(workspaceId, industry);
    }
  }

  // Get AI suggestions (non-intrusive)
  static async getAISuggestions(
    workspaceId: string,
    canvasType: CanvasType,
    currentData: any
  ): Promise<AISuggestion[]> {
    try {
      const response = await fetch(`${API_CONFIG.industryURL}/ai-employees/route`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          workspace_id: workspaceId,
          canvas_type: canvasType,
          task_type: "suggest_improvements",
          context: {
            current_data: currentData,
            user_action: "data_entry_completed",
            preserve_familiar_interface: true
          }
        })
      });

      const result = await response.json();
      return result.data.suggestions || [];
    } catch (error) {
      console.error('Failed to get AI suggestions:', error);
      return [];
    }
  }

  // Record AI interaction feedback
  static async recordAIFeedback(
    agentId: string,
    industry: IndustryType,
    interaction: any
  ): Promise<void> {
    try {
      await fetch(`${API_CONFIG.industryURL}/ai-learning/record-interaction`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          agent_id: agentId,
          agent_type: "financial_analyst",
          industry,
          interaction_data: {
            success: true,
            pattern_type: interaction.type,
            user_feedback_score: interaction.score || 8,
            canvas_modifications: interaction.modifications,
            context: {
              canvas_type: interaction.canvas_type,
              industry,
              preserved_familiar_interface: true
            }
          }
        })
      });
    } catch (error) {
      console.error('Failed to record AI feedback:', error);
    }
  }

  // Orchestrate dual-canvas workflow
  static async orchestrateDualCanvas(
    workspaceId: string,
    operation: string,
    config: any
  ): Promise<any> {
    try {
      const response = await fetch(`${API_CONFIG.canvasURL}/orchestrate/${workspaceId}`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          operation,
          source_canvas: config.source_canvas,
          target_canvas: config.target_canvas,
          data_selection: config.data_selection,
          ai_enhancement: {
            generate_narrative: true,
            maintain_familiar_formatting: true,
            use_professional_tone: true
          }
        })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to orchestrate dual canvas:', error);
      return null;
    }
  }

  // Sync canvas changes
  static async syncCanvasChanges(
    workspaceId: string,
    changes: any[]
  ): Promise<CrossCanvasLink[]> {
    try {
      const response = await fetch(`${API_CONFIG.canvasURL}/sync/${workspaceId}`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({
          source_canvas: "spreadsheet",
          changes,
          sync_targets: ["document"],
          preserve_familiar_interface: true
        })
      });

      const result = await response.json();
      return result.data.cross_canvas_links || [];
    } catch (error) {
      console.error('Failed to sync canvas changes:', error);
      return [];
    }
  }

  // Detect industry from context
  static async detectIndustry(workspaceContext: any): Promise<{
    industry: IndustryType;
    confidence: number;
    features: string[];
  }> {
    try {
      const response = await fetch(`${API_CONFIG.industryURL}/detect`, {
        method: 'POST',
        headers: API_CONFIG.headers,
        body: JSON.stringify({ workspace_context: workspaceContext })
      });

      const result = await response.json();
      return {
        industry: result.data.detected_industry || 'business',
        confidence: result.data.confidence || 0.5,
        features: result.data.industry_specific_features || []
      };
    } catch (error) {
      console.error('Failed to detect industry:', error);
      return {
        industry: 'business',
        confidence: 0.5,
        features: []
      };
    }
  }

  // Transform API responses to local state format
  private static transformAPIResponse(data: any): WorkspaceCanvasState {
    return {
      workspace_id: data.workspace_id || `workspace_${Date.now()}`,
      industry: data.detected_industry || 'business',
      industry_confidence: data.industry_confidence || 0.5,
      mode: 'dual_canvas',
      active_canvas: 'spreadsheet',
      cross_canvas_links: [],
      ui_state: {
        layout: 'tabbed'
      }
    };
  }

  private static transformSpreadsheetResponse(data: any): SpreadsheetCanvasState {
    return {
      canvas_id: data.canvas_id || `spreadsheet_${Date.now()}`,
      workspace_id: data.workspace_id || 'default',
      industry: data.industry || 'business',
      schema: data.schema || this.getDefaultSpreadsheetSchema(),
      data: data.data || [],
      interface_config: this.getDefaultSpreadsheetInterface(),
      ai_employees: data.ai_employees || [],
      ai_suggestions: [],
      edit_mode: false,
      unsaved_changes: false
    };
  }

  private static transformDocumentResponse(data: any): DocumentCanvasState {
    return {
      canvas_id: data.canvas_id || `document_${Date.now()}`,
      workspace_id: data.workspace_id || 'default',
      industry: data.industry || 'business',
      document_template: data.document_template || this.getDefaultDocumentTemplate(),
      content: data.content || [],
      interface_config: this.getDefaultDocumentInterface(),
      ai_employees: data.ai_employees || [],
      ai_comments: [],
      edit_mode: false,
      unsaved_changes: false
    };
  }

  // Fallback methods for offline/error scenarios
  private static createFallbackWorkspace(workspaceId: string, canvasType: CanvasType): WorkspaceCanvasState {
    return {
      workspace_id: workspaceId,
      industry: 'business',
      industry_confidence: 0.5,
      mode: 'dual_canvas',
      active_canvas: canvasType,
      cross_canvas_links: [],
      ui_state: {
        layout: 'tabbed'
      }
    };
  }

  private static createFallbackSpreadsheet(workspaceId: string, industry: IndustryType): SpreadsheetCanvasState {
    const canvasId = `canvas_${Date.now()}`;
    return {
      canvas_id: canvasId,
      workspace_id: workspaceId,
      industry,
      schema: this.getDefaultSpreadsheetSchema(),
      data: [],
      interface_config: this.getDefaultSpreadsheetInterface(),
      ai_employees: [],
      ai_suggestions: [],
      edit_mode: false,
      unsaved_changes: false
    };
  }

  private static createFallbackDocument(workspaceId: string, industry: IndustryType): DocumentCanvasState {
    const canvasId = `canvas_${Date.now()}`;
    return {
      canvas_id: canvasId,
      workspace_id: workspaceId,
      industry,
      document_template: this.getDefaultDocumentTemplate(),
      content: [],
      interface_config: this.getDefaultDocumentInterface(),
      ai_employees: [],
      ai_comments: [],
      edit_mode: false,
      unsaved_changes: false
    };
  }

  // Default configurations
  private static getDefaultSpreadsheetSchema() {
    return {
      columns: {
        col_a: {
          display_name: "Column A",
          type: "text" as const,
          sortable: true,
          filterable: true,
          ai_suggestions_enabled: true
        }
      },
      column_groups: [],
      compliance_requirements: [],
      familiar_interface_preserved: true
    };
  }

  private static getDefaultSpreadsheetInterface() {
    return {
      freeze_header_row: true,
      auto_resize_columns: true,
      enable_sorting: true,
      enable_filtering: true,
      show_gridlines: true,
      show_row_numbers: true,
      enable_cell_selection: true,
      enable_copy_paste: true,
      enable_undo_redo: true,
      formula_bar: true,
      status_bar: true,
      keyboard_shortcuts: {
        "ctrl_c": "copy",
        "ctrl_v": "paste",
        "ctrl_z": "undo",
        "f2": "edit_cell",
        "enter": "move_down",
        "tab": "move_right"
      },
      context_menu: ["Cut", "Copy", "Paste", "Insert Row", "Delete Row"],
      excel_compatibility: true,
      sheets_compatibility: true
    };
  }

  private static getDefaultDocumentTemplate() {
    return {
      template_id: `template_${Date.now()}`,
      industry: 'business' as IndustryType,
      sections: [
        {
          section_id: "introduction",
          display_title: "Introduction",
          order: 1,
          required: false,
          content_type: "paragraph" as const,
          ai_content_generation: true
        }
      ],
      document_layout: {
        page_margins: {
          top: "1 in",
          bottom: "1 in", 
          left: "1 in",
          right: "1 in"
        },
        page_size: "8.5 x 11 in",
        orientation: "Portrait" as const,
        default_font: "Calibri",
        font_size: 11,
        line_spacing: 1.15,
        paragraph_spacing: 8
      },
      heading_styles: {
        "1": { font_size: 16, font_weight: "bold" as const },
        "2": { font_size: 14, font_weight: "bold" as const },
        "3": { font_size: 12, font_weight: "bold" as const }
      }
    };
  }

  private static getDefaultDocumentInterface() {
    return {
      toolbar: {
        formatting: ["Bold", "Italic", "Underline", "Font Size", "Font Color"],
        paragraph: ["Bullets", "Numbering", "Indent", "Align Left", "Center"],
        insert: ["Table", "Image", "Page Break", "Header", "Footer"],
        review: ["Track Changes", "Comments", "Spelling & Grammar"]
      },
      ruler: true,
      status_bar: true,
      navigation_pane: true,
      comments_sidebar: true,
      version_history: true,
      auto_save: true,
      keyboard_shortcuts: {
        "ctrl_b": "bold",
        "ctrl_i": "italic",
        "ctrl_u": "underline",
        "ctrl_s": "save",
        "ctrl_p": "print"
      },
      word_compatibility: true,
      docs_compatibility: true
    };
  }
}
