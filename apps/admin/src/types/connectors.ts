// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Runtime Connector Types (Cap 4, 2026-04-20)
// ─────────────────────────────────────────────────────────────

export type ConnectorType =
  | 'runtime:capiq'
  | 'runtime:westlaw'
  | 'runtime:costar';

export type ConnectorStatus = 'active' | 'error' | 'disabled';

export interface CapIQCredentials {
  type: 'runtime:capiq';
  client_id: string;
  client_secret: string;
}

export interface WestlawCredentials {
  type: 'runtime:westlaw';
  api_key: string;
  client_id?: string;
}

export interface CoStarCredentials {
  type: 'runtime:costar';
  api_key: string;
}

export type ConnectorCredentials =
  | CapIQCredentials
  | WestlawCredentials
  | CoStarCredentials;

/**
 * The record returned by the list / detail endpoints. Secrets are never
 * returned — only the last 4 characters of the primary secret as a masked
 * preview.
 */
export interface Connector {
  connector_id: string;
  type: ConnectorType;
  /** Short masked preview of the primary secret, e.g. `••••_w42k` */
  masked_secret: string;
  status: ConnectorStatus;
  last_sync_at: string | null;
  last_error: string | null;
  created_at: string;
  created_by_user_id: string | null;
  created_by_name: string | null;
}

export interface ConnectorListResponse {
  items: Connector[];
  total: number;
}

export interface ConnectorCreateRequest {
  credentials: ConnectorCredentials;
}
