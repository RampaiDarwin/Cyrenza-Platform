// Canvas System Types - Core data models for Cyrenza Canvas System
export type IndustryType = 
  | 'business' 
  | 'tax' 
  | 'real_estate' 
  | 'insurance' 
  | 'legal' 
  | 'consulting' 
  | 'marketing';

export type AgentType = 
  | 'financial_analyst'
  | 'tax_specialist'
  | 'legal_advisor'
  | 'writing_assistant'
  | 'data_specialist'
  | 'business_analyst'
  | 'marketing_specialist';

export type CanvasType = 'spreadsheet' | 'document';
export type CanvasMode = 'spreadsheet_only' | 'document_only' | 'dual_canvas';

// Cell addressing (familiar to Excel users)
export interface CellAddress {
  row: number; // 1-based like Excel
  column: string; // A, B, C like Excel
}

export interface CellRange {
  start: CellAddress;
  end: CellAddress;
  display: string; // "A1:C10" familiar format
}

// Spreadsheet Canvas Data Models
export interface ColumnDefinition {
  display_name: string; // "Total Revenue" not "revenue_amt_usd"
  type: "text" | "number" | "currency" | "percentage" | "date" | "boolean";
  excel_format?: string; // "$#,##0.00" for currency
  required?: boolean;
  validation?: {
    min_value?: number;
    max_value?: number;
    pattern?: string;
  };
  sortable?: boolean;
  filterable?: boolean;
  ai_suggestions_enabled?: boolean;
  formula_assistance?: boolean;
}

export interface SpreadsheetSchema {
  columns: { [key: string]: ColumnDefinition };
  column_groups: ColumnGroup[];
  compliance_requirements: string[];
  familiar_interface_preserved: boolean;
}

export interface ColumnGroup {
  name: string;
  columns: string[];
}

export interface FamiliarSpreadsheetInterface {
  freeze_header_row: boolean;
  auto_resize_columns: boolean;
  enable_sorting: boolean;
  enable_filtering: boolean;
  show_gridlines: boolean;
  show_row_numbers: boolean;
  enable_cell_selection: boolean;
  enable_copy_paste: boolean;
  enable_undo_redo: boolean;
  formula_bar: boolean;
  status_bar: boolean;
  keyboard_shortcuts: { [key: string]: string };
  context_menu: string[];
  excel_compatibility: boolean;
  sheets_compatibility: boolean;
}

export interface SpreadsheetRow {
  row_id: string;
  data: { [column_id: string]: any };
  ai_insights?: {
    [column_id: string]: {
      type: "suggestion" | "insight" | "validation";
      content: string;
      confidence: number;
      presentation: "cell_comment" | "status_bar";
    };
  };
  formatting?: {
    [column_id: string]: {
      background_color?: string;
      font_color?: string;
      font_weight?: "bold" | "normal";
      conditional_formatting?: boolean;
    };
  };
}

// Document Canvas Data Models
export interface DocumentTemplate {
  template_id: string;
  industry: IndustryType;
  sections: DocumentSection[];
  document_layout: DocumentLayout;
  heading_styles: { [level: string]: HeadingStyle };
}

export interface DocumentSection {
  section_id: string;
  display_title: string;
  order: number;
  required: boolean;
  content_type: "paragraph" | "list" | "table" | "heading";
  ai_content_generation: boolean;
  suggested_length?: number;
  tone?: "professional" | "formal" | "conversational";
}

export interface DocumentLayout {
  page_margins: {
    top: string;
    bottom: string;
    left: string;
    right: string;
  };
  page_size: string;
  orientation: "Portrait" | "Landscape";
  default_font: string;
  font_size: number;
  line_spacing: number;
  paragraph_spacing: number;
}

export interface HeadingStyle {
  font_size: number;
  font_weight?: "bold" | "normal";
  margin_top?: number;
  margin_bottom?: number;
}

export interface FamiliarDocumentInterface {
  toolbar: {
    formatting: string[];
    paragraph: string[];
    insert: string[];
    review: string[];
  };
  ruler: boolean;
  status_bar: boolean;
  navigation_pane: boolean;
  comments_sidebar: boolean;
  version_history: boolean;
  auto_save: boolean;
  keyboard_shortcuts: { [key: string]: string };
  word_compatibility: boolean;
  docs_compatibility: boolean;
}

export interface ContentBlock {
  block_id: string;
  type: "paragraph" | "heading" | "list" | "table" | "image";
  content: string;
  section_id?: string;
  order: number;
  formatting: {
    font_family?: string;
    font_size?: number;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    alignment?: "left" | "center" | "right" | "justify";
    style?: "Normal" | "Heading 1" | "Heading 2" | "Heading 3";
  };
  ai_suggestions?: AISuggestion[];
}

// AI Employee Data Models
export interface AIEmployee {
  agent_id: string;
  agent_type: AgentType;
  industry_specialization: IndustryType;
  status: "available" | "thinking" | "offline";
  confidence_level: number;
  specialization: string;
  capabilities: string[];
  familiar_interface_training: {
    spreadsheet_guidelines: InterfaceGuidelines;
    document_guidelines: InterfaceGuidelines;
    cross_canvas_rules: CrossCanvasRules;
  };
  learning_stats: {
    total_interactions: number;
    successful_suggestions: number;
    user_satisfaction_avg: number;
    last_learning_update: string;
  };
}

export interface InterfaceGuidelines {
  preservation_rules: string[];
  enhancement_approach: "suggest_dont_replace" | "assist_only";
  forbidden_actions: string[];
  preferred_presentation: string[];
}

export interface CrossCanvasRules {
  sync_behavior: string[];
  linking_patterns: string[];
  user_control_requirements: string[];
}

export interface AISuggestion {
  suggestion_id: string;
  agent_id: string;
  type: "formula_suggestion" | "data_insight" | "content_improvement" | "formatting_suggestion";
  content: string;
  rationale: string;
  confidence: number;
  target: {
    canvas_type: "spreadsheet" | "document";
    location: string;
  };
  presentation: {
    method: "cell_comment" | "sidebar" | "status_bar" | "word_comment";
    dismissible: boolean;
    auto_dismiss_timeout?: number;
  };
  user_response?: "accepted" | "rejected" | "modified" | "pending";
  feedback_score?: number;
  preserves_familiar_interface: boolean;
  breaks_familiar_patterns: string[];
}

export interface AIComment {
  comment_id: string;
  agent_id: string;
  content: string;
  type: "suggestion" | "insight" | "question";
  target_block_id: string;
  character_range?: { start: number; end: number };
  presentation: {
    style: "word_comment_bubble";
    sidebar_visible: boolean;
    highlight_text: boolean;
  };
  status: "active" | "resolved" | "dismissed";
  created_at: string;
  resolved_at?: string;
}

// Cross-Canvas Integration
export interface CrossCanvasLink {
  link_id: string;
  workspace_id: string;
  source: {
    canvas_type: "spreadsheet" | "document";
    canvas_id: string;
    location: string;
    data_type: string;
  };
  target: {
    canvas_type: "spreadsheet" | "document";
    canvas_id: string;
    location: string;
  };
  relationship: "data_reference" | "summary" | "calculation" | "narrative";
  sync_settings: {
    auto_update: boolean;
    update_frequency: "real_time" | "on_save" | "manual";
    conflict_resolution: "user_choice" | "source_wins" | "target_wins";
  };
  status: "synchronized" | "out_of_sync" | "conflicted";
  last_sync: string;
}

// Canvas State Management
export interface SpreadsheetCanvasState {
  canvas_id: string;
  workspace_id: string;
  industry: IndustryType;
  schema: SpreadsheetSchema;
  data: SpreadsheetRow[];
  interface_config: FamiliarSpreadsheetInterface;
  ai_employees: AIEmployee[];
  ai_suggestions: AISuggestion[];
  selected_range?: CellRange;
  active_cell?: CellAddress;
  formula_bar_content?: string;
  edit_mode: boolean;
  edit_cell?: CellAddress;
  unsaved_changes: boolean;
}

export interface DocumentCanvasState {
  canvas_id: string;
  workspace_id: string;
  industry: IndustryType;
  document_template: DocumentTemplate;
  content: ContentBlock[];
  interface_config: FamiliarDocumentInterface;
  ai_employees: AIEmployee[];
  ai_comments: AIComment[];
  cursor_position?: number;
  selection?: { start: number; end: number; text?: string };
  active_block?: string;
  edit_mode: boolean;
  unsaved_changes: boolean;
}

export interface WorkspaceCanvasState {
  workspace_id: string;
  industry: IndustryType;
  industry_confidence: number;
  mode: CanvasMode;
  active_canvas: CanvasType;
  spreadsheet?: SpreadsheetCanvasState;
  document?: DocumentCanvasState;
  cross_canvas_links: CrossCanvasLink[];
  ui_state: {
    layout: "split_horizontal" | "split_vertical" | "tabbed";
    split_ratio?: number;
    synchronized_scrolling?: boolean;
  };
}

// Industry-Specific Templates
export interface IndustryTemplate {
  industry: IndustryType;
  spreadsheet_schema: SpreadsheetSchema;
  document_templates: DocumentTemplate[];
  ai_employee_team: AIEmployee[];
  common_workflows: IndustryWorkflow[];
  interface_adaptations: {
    spreadsheet_specializations: string[];
    document_specializations: string[];
    industry_terminology: { [key: string]: string };
  };
}

export interface IndustryWorkflow {
  workflow_id: string;
  name: string;
  steps: WorkflowStep[];
  ai_automation_level: "none" | "assisted" | "semi_automated" | "fully_automated";
}

export interface WorkflowStep {
  step_id: string;
  name: string;
  canvas_type: CanvasType;
  ai_employee_required?: AgentType;
  user_interaction_required: boolean;
}
