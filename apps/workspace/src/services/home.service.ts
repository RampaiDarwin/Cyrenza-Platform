/**
 * Home Service (Dashboard/Welcome Page)
 * 
 * ⚠️ IMPORTANT: This is NOT the chat interface!
 * - Home Service = Dashboard welcome messages and workspace context
 * - Chat API = Full conversation interface (see chat.service.ts)
 * 
 * Actions:
 * - get_welcome: Get personalized time-based greeting
 * - get_workspace_context: Get workspace stats and recent activity
 * 
 * @version 3.0.0 - Aligned with backend spec
 */

import { callService } from './unified-service';

// ==================== TYPES ====================

export interface WelcomeMessage {
  greeting: string;
  time_of_day: 'morning' | 'afternoon' | 'evening' | 'late_night';
  workspace_name?: string;
}

export interface WorkspaceContext {
  stats: {
    total_projects: number;
    active_projects: number;
    total_canvases: number;
    total_documents: number;
    total_wiki_pages: number;
    total_members: number;
  };
  recent_activity: Array<{
    type: string;
    user: string;
    item_name: string;
    timestamp: string;
  }>;
  quick_links: Array<{
    label: string;
    count: number;
  }>;
}

// ==================== HOME SERVICE ====================

/**
 * Home Service
 * For dashboard welcome page (NOT chat interface)
 */
export const homeService = {
  /**
   * Get welcome message for home page
   * 
   * Time-based variations:
   * - Morning (5am-12pm): "Good morning!" + 5 variations
   * - Afternoon (12pm-5pm): "Good afternoon!" + 5 variations  
   * - Evening (5pm-9pm): "Good evening!" + 5 variations
   * - Late Night (9pm-5am): "Burning the midnight oil?" + 5 variations
   * 
   * @param workspace_id - Current workspace ID
   * @returns Personalized greeting
   * 
   * @example
   * ```typescript
   * const welcome = await homeService.getWelcome('ws_123');
   * console.log(welcome.greeting); // "Good morning, ready to tackle Q4 planning?"
   * ```
   */
  async getWelcome(workspace_id: string): Promise<WelcomeMessage | null> {
    try {
      const response = await callService<{ workspace_id: string }, WelcomeMessage>(
        'home',
        'get_welcome',
        { workspace_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Home] Failed to get welcome:', error);
      return null;
    }
  },

  /**
   * Get workspace context for dashboard
   * 
   * Returns stats and recent activity for home page overview.
   * 
   * @param workspace_id - Current workspace ID
   * @returns Workspace stats and activity
   * 
   * @example
   * ```typescript
   * const context = await homeService.getWorkspaceContext('ws_123');
   * console.log(context.stats.total_projects); // 5
   * console.log(context.recent_activity.length); // 10
   * ```
   */
  async getWorkspaceContext(workspace_id: string): Promise<WorkspaceContext | null> {
    try {
      const response = await callService<{ workspace_id: string }, WorkspaceContext>(
        'home',
        'get_workspace_context',
        { workspace_id }
      );
      return response.data || null;
    } catch (error) {
      console.error('[Home] Failed to get workspace context:', error);
      return null;
    }
  },
};

export default homeService;
