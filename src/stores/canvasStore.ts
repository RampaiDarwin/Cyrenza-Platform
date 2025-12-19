// Canvas State Store - Zustand store for Canvas system state management
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  WorkspaceCanvasState,
  CanvasType,
  CanvasMode,
  CellAddress,
  CellRange,
  AIComment,
  CrossCanvasLink
} from '../types/canvas';
import { AICanvasService } from '@/services/aiCanvasService';

interface CanvasStore extends WorkspaceCanvasState {
  // Loading states
  loading: boolean;
  error: string | null;
  
  // Actions
  initializeWorkspace: (workspaceId: string, context: any) => Promise<void>;
  setMode: (mode: CanvasMode) => void;
  setActiveCanvas: (canvas: CanvasType) => void;
  
  // Spreadsheet actions
  updateSpreadsheetCell: (address: CellAddress, value: string) => void;
  setSelectedRange: (range: CellRange) => void;
  setActiveCell: (address: CellAddress) => void;
  setEditMode: (enabled: boolean, cell?: CellAddress) => void;
  
  // Document actions
  updateDocumentContent: (blockId: string, content: string) => void;
  setCursorPosition: (position: number) => void;
  setSelection: (start: number, end: number, text?: string) => void;
  
  // AI interactions
  requestAISuggestions: (canvasType: CanvasType, currentData: any) => Promise<void>;
  acceptAISuggestion: (suggestionId: string) => void;
  rejectAISuggestion: (suggestionId: string) => void;
  addAIComment: (comment: AIComment) => void;
  resolveAIComment: (commentId: string) => void;
  
  // Cross-canvas operations
  syncCanvases: (changes: any[]) => Promise<void>;
  createCrossCanvasLink: (link: CrossCanvasLink) => void;
  
  // Industry detection
  detectIndustry: (context: any) => Promise<void>;
}

export const useCanvasStore = create<CanvasStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      workspace_id: '',
      industry: 'business',
      industry_confidence: 0.5,
      mode: 'dual_canvas',
      active_canvas: 'spreadsheet',
      cross_canvas_links: [],
      ui_state: {
        layout: 'tabbed'
      },
      loading: false,
      error: null,

      // Actions
      initializeWorkspace: async (workspaceId: string, context: any) => {
        set({ loading: true, error: null });
        
        try {
          // Detect industry first
          const industryInfo = await AICanvasService.detectIndustry(context);
          
          // Initialize workspace
          const workspaceState = await AICanvasService.initializeWorkspace(
            workspaceId,
            'spreadsheet',
            context
          );
          
          // Create both canvases
          const [spreadsheetCanvas, documentCanvas] = await Promise.all([
            AICanvasService.createSpreadsheetCanvas(workspaceId, industryInfo.industry, context),
            AICanvasService.createDocumentCanvas(workspaceId, industryInfo.industry, context)
          ]);

          set({
            ...workspaceState,
            workspace_id: workspaceId,
            industry: industryInfo.industry,
            industry_confidence: industryInfo.confidence,
            spreadsheet: spreadsheetCanvas,
            document: documentCanvas,
            loading: false
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to initialize workspace',
            loading: false 
          });
        }
      },

      setMode: (mode: CanvasMode) => {
        set({ mode });
      },

      setActiveCanvas: (canvas: CanvasType) => {
        set({ active_canvas: canvas });
      },

      // Spreadsheet actions
      updateSpreadsheetCell: (address: CellAddress, value: string) => {
        const state = get();
        if (!state.spreadsheet) return;

        const rowKey = `row_${address.row}`;
        const columnKey = `${address.column.toLowerCase()}_col`;
        
        // Find or create row
        const rowIndex = state.spreadsheet.data.findIndex(row => row.row_id === rowKey);
        const updatedData = [...state.spreadsheet.data];
        
        if (rowIndex === -1) {
          // Create new row
          updatedData.push({
            row_id: rowKey,
            data: { [columnKey]: value }
          });
        } else {
          // Update existing row
          updatedData[rowIndex] = {
            ...updatedData[rowIndex],
            data: {
              ...updatedData[rowIndex].data,
              [columnKey]: value
            }
          };
        }

        set({
          spreadsheet: {
            ...state.spreadsheet,
            data: updatedData,
            unsaved_changes: true
          }
        });

        // Request AI suggestions after cell update
        get().requestAISuggestions('spreadsheet', updatedData);
      },

      setSelectedRange: (range: CellRange) => {
        const state = get();
        if (!state.spreadsheet) return;

        set({
          spreadsheet: {
            ...state.spreadsheet,
            selected_range: range
          }
        });
      },

      setActiveCell: (address: CellAddress) => {
        const state = get();
        if (!state.spreadsheet) return;

        set({
          spreadsheet: {
            ...state.spreadsheet,
            active_cell: address
          }
        });
      },

      setEditMode: (enabled: boolean, cell?: CellAddress) => {
        const state = get();
        if (!state.spreadsheet) return;

        set({
          spreadsheet: {
            ...state.spreadsheet,
            edit_mode: enabled,
            edit_cell: cell
          }
        });
      },

      // Document actions
      updateDocumentContent: (blockId: string, content: string) => {
        const state = get();
        if (!state.document) return;

        const updatedContent = state.document.content.map(block =>
          block.block_id === blockId ? { ...block, content } : block
        );

        set({
          document: {
            ...state.document,
            content: updatedContent,
            unsaved_changes: true
          }
        });

        // Request AI suggestions after content update
        get().requestAISuggestions('document', updatedContent);
      },

      setCursorPosition: (position: number) => {
        const state = get();
        if (!state.document) return;

        set({
          document: {
            ...state.document,
            cursor_position: position
          }
        });
      },

      setSelection: (start: number, end: number, text?: string) => {
        const state = get();
        if (!state.document) return;

        set({
          document: {
            ...state.document,
            selection: { start, end, text }
          }
        });
      },

      // AI interactions
      requestAISuggestions: async (canvasType: CanvasType, currentData: any) => {
        const state = get();
        
        try {
          const suggestions = await AICanvasService.getAISuggestions(
            state.workspace_id,
            canvasType,
            currentData
          );

          if (canvasType === 'spreadsheet' && state.spreadsheet) {
            set({
              spreadsheet: {
                ...state.spreadsheet,
                ai_suggestions: suggestions
              }
            });
          }
        } catch (error) {
          console.error('Failed to get AI suggestions:', error);
        }
      },

      acceptAISuggestion: (suggestionId: string) => {
        const state = get();
        
        // Find and apply the suggestion
        if (state.spreadsheet) {
          const suggestion = state.spreadsheet.ai_suggestions.find(s => s.suggestion_id === suggestionId);
          if (suggestion && suggestion.type === 'formula_suggestion') {
            // Apply formula suggestion
            const location = suggestion.target.location;
            // Parse location like "cell_C10" to CellAddress
            const match = location.match(/cell_([A-Z]+)(\d+)/);
            if (match) {
              const address: CellAddress = {
                column: match[1],
                row: parseInt(match[2])
              };
              get().updateSpreadsheetCell(address, suggestion.content);
            }
          }

          // Remove suggestion after acceptance
          set({
            spreadsheet: {
              ...state.spreadsheet,
              ai_suggestions: state.spreadsheet.ai_suggestions.filter(s => s.suggestion_id !== suggestionId)
            }
          });

          // Record feedback if suggestion exists
          if (suggestion) {
            AICanvasService.recordAIFeedback(suggestion.agent_id, state.industry, {
              type: suggestion.type,
              score: 9,
              canvas_type: 'spreadsheet',
              modifications: { accepted: true }
            });
          }
        }
      },

      rejectAISuggestion: (suggestionId: string) => {
        const state = get();
        
        if (state.spreadsheet) {
          const suggestion = state.spreadsheet.ai_suggestions.find(s => s.suggestion_id === suggestionId);
          
          // Remove suggestion
          set({
            spreadsheet: {
              ...state.spreadsheet,
              ai_suggestions: state.spreadsheet.ai_suggestions.filter(s => s.suggestion_id !== suggestionId)
            }
          });

          // Record negative feedback
          if (suggestion) {
            AICanvasService.recordAIFeedback(suggestion.agent_id, state.industry, {
              type: suggestion.type,
              score: 3,
              canvas_type: 'spreadsheet',
              modifications: { rejected: true }
            });
          }
        }
      },

      addAIComment: (comment: AIComment) => {
        const state = get();
        if (!state.document) return;

        set({
          document: {
            ...state.document,
            ai_comments: [...state.document.ai_comments, comment]
          }
        });
      },

      resolveAIComment: (commentId: string) => {
        const state = get();
        if (!state.document) return;

        const updatedComments = state.document.ai_comments.map(comment =>
          comment.comment_id === commentId 
            ? { ...comment, status: 'resolved' as const, resolved_at: new Date().toISOString() }
            : comment
        );

        set({
          document: {
            ...state.document,
            ai_comments: updatedComments
          }
        });
      },

      // Cross-canvas operations
      syncCanvases: async (changes: any[]) => {
        const state = get();
        
        try {
          const links = await AICanvasService.syncCanvasChanges(state.workspace_id, changes);
          
          set({
            cross_canvas_links: [...state.cross_canvas_links, ...links]
          });
        } catch (error) {
          console.error('Failed to sync canvases:', error);
        }
      },

      createCrossCanvasLink: (link: CrossCanvasLink) => {
        const state = get();
        
        set({
          cross_canvas_links: [...state.cross_canvas_links, link]
        });
      },

      // Industry detection
      detectIndustry: async (context: any) => {
        try {
          const industryInfo = await AICanvasService.detectIndustry(context);
          
          set({
            industry: industryInfo.industry,
            industry_confidence: industryInfo.confidence
          });
        } catch (error) {
          console.error('Failed to detect industry:', error);
        }
      }
    }),
    {
      name: 'canvas-store',
      partialize: (state: CanvasStore) => ({
        workspace_id: state.workspace_id,
        industry: state.industry,
        mode: state.mode,
        active_canvas: state.active_canvas,
        ui_state: state.ui_state
      })
    }
  )
);
