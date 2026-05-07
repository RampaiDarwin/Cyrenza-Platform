// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Learning Effectiveness + Benchmarks Types
// Cap 2 (Measurable Excellence) — 2026-04-20
// ─────────────────────────────────────────────────────────────

export interface LearningMetric {
  /** ISO week in the form `2026-W15` */
  week: string;
  reviewer_pass_rate: number;
  artifact_edit_rate: number;
  quality_score: number;
  eval_composite: number;
}

export interface LearningEffectivenessResponse {
  /** null = aggregated across all agents */
  agent_id: string | null;
  agent_name: string | null;
  weeks: LearningMetric[];
  /** Delta over the 8-week window, keyed by metric name */
  deltas: Partial<Record<keyof Omit<LearningMetric, 'week'>, number>>;
  /** The list of agents available for selection (returned once per request) */
  agents: Array<{ agent_id: string; agent_name: string }>;
}

export type BenchmarkVertical =
  | 'finance'
  | 'legal'
  | 'commercial_real_estate'
  | 'all';

export interface BenchmarkRunSummary {
  run_id: string;
  run_date: string;
  vertical: Exclude<BenchmarkVertical, 'all'>;
  prompts_total: number;
  cyrenza_win_rate: number;
  claude_win_rate: number;
  gpt5_win_rate: number;
  /** Cyrenza advantage vs. best-of-competitor (positive = Cyrenza ahead) */
  delta_vs_best_competitor: number;
}

export interface BenchmarkRunListResponse {
  items: BenchmarkRunSummary[];
  total: number;
}

export interface BenchmarkPromptAnalysis {
  prompt_id: string;
  prompt_text: string;
  cyrenza_score: number;
  claude_score: number;
  gpt5_score: number;
  winner: 'cyrenza' | 'claude' | 'gpt5' | 'tie';
  loss_reason?: string;
}

export interface BenchmarkRunDetail extends BenchmarkRunSummary {
  prompts: BenchmarkPromptAnalysis[];
}
