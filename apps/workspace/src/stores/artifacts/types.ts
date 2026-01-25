/**
 * Cyrenza Artifacts Store Types
 */

// =============================================================================
// ARTIFACT
// =============================================================================

export type ArtifactType =
  | 'document'
  | 'report'
  | 'analysis'
  | 'presentation'
  | 'spreadsheet'
  | 'code'
  | 'visualization'
  | 'summary'
  | 'other';

export type ArtifactStatus = 'generating' | 'ready' | 'error' | 'archived';

export interface Artifact {
  artifact_id: string;
  workspace_id?: string;
  conversation_id?: string;
  agent_id?: string;
  name: string;
  type: ArtifactType;
  status: ArtifactStatus;
  content: string;
  content_format: 'markdown' | 'html' | 'json' | 'plain' | 'code';
  file_url?: string;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
  metadata?: ArtifactMetadata;
}

export interface ArtifactMetadata {
  agent_name?: string;
  execution_id?: string;
  source_ids?: string[];
  word_count?: number;
  tokens_used?: number;
  generation_time_ms?: number;
  version?: number;
  tags?: string[];
  custom_fields?: Record<string, string>;
}

// =============================================================================
// ARTIFACT VERSION
// =============================================================================

export interface ArtifactVersion {
  version_id: string;
  artifact_id: string;
  version_number: number;
  content: string;
  created_at: string;
  created_by?: string;
  change_summary?: string;
}

// =============================================================================
// ARTIFACT REQUESTS
// =============================================================================

export interface CreateArtifactRequest {
  name: string;
  type: ArtifactType;
  content: string;
  content_format?: 'markdown' | 'html' | 'json' | 'plain' | 'code';
  conversation_id?: string;
  agent_id?: string;
  tags?: string[];
}

export interface UpdateArtifactRequest {
  name?: string;
  content?: string;
  tags?: string[];
}

export interface ExportArtifactRequest {
  format: 'pdf' | 'docx' | 'html' | 'markdown';
}

// =============================================================================
// ARTIFACTS STORE
// =============================================================================

export interface ArtifactsState {
  // Artifacts
  artifacts: Map<string, Artifact>;
  artifactsByType: Map<ArtifactType, Artifact[]>;
  artifactsByConversation: Map<string, Artifact[]>;

  // Versions
  versions: Map<string, ArtifactVersion[]>;

  // Selection
  selectedArtifactId: string | null;

  // Loading
  isLoading: boolean;
  isSaving: boolean;
  isExporting: boolean;
  error: string | null;

  // Pagination
  hasMoreArtifacts: boolean;
  artifactsCursor: string | null;
}

export interface ArtifactsActions {
  // Fetch actions
  fetchArtifacts: (limit?: number) => Promise<void>;
  fetchMoreArtifacts: () => Promise<void>;
  fetchArtifact: (artifactId: string) => Promise<Artifact>;
  fetchArtifactsByConversation: (conversationId: string) => Promise<void>;
  fetchVersions: (artifactId: string) => Promise<ArtifactVersion[]>;

  // CRUD actions
  createArtifact: (request: CreateArtifactRequest) => Promise<Artifact>;
  updateArtifact: (artifactId: string, request: UpdateArtifactRequest) => Promise<void>;
  deleteArtifact: (artifactId: string) => Promise<void>;
  archiveArtifact: (artifactId: string) => Promise<void>;
  restoreVersion: (artifactId: string, versionId: string) => Promise<void>;

  // Export actions
  exportArtifact: (artifactId: string, request: ExportArtifactRequest) => Promise<void>;
  copyToClipboard: (artifactId: string) => Promise<void>;

  // Selection actions
  selectArtifact: (artifactId: string | null) => void;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ArtifactsStore = ArtifactsState & ArtifactsActions;
