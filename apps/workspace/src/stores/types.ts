/**
 * Cyrenza Store Base Types
 * 
 * Common types and interfaces for all stores.
 */

// =============================================================================
// LOADING STATE
// =============================================================================

export interface LoadingState {
  isLoading: boolean;
  action?: string;
  progress?: number;
}

// =============================================================================
// BASE STORE STATE
// =============================================================================

export interface BaseStoreState {
  loading: LoadingState;
  error: string | null;
}

export interface ListStoreState<T> extends BaseStoreState {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface EntityStoreState<T> extends ListStoreState<T> {
  selected: T | null;
  selectedId: string | null;
}

// =============================================================================
// STORE ACTIONS
// =============================================================================

export interface BaseStoreActions {
  reset: () => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export interface ListStoreActions<T> extends BaseStoreActions {
  setItems: (items: T[]) => void;
  addItem: (item: T) => void;
  updateItem: (id: string, updates: Partial<T>) => void;
  removeItem: (id: string) => void;
  setPage: (page: number) => void;
}

export interface EntityStoreActions<T> extends ListStoreActions<T> {
  select: (id: string) => void;
  deselect: () => void;
}

// =============================================================================
// ASYNC ACTION HELPERS
// =============================================================================

export type AsyncAction<T = void> = () => Promise<T>;

export interface AsyncState {
  loading: boolean;
  error: string | null;
}

// =============================================================================
// STORE UTILITIES
// =============================================================================

/**
 * Helper to create initial list state
 */
export function createInitialListState<T>(): ListStoreState<T> {
  return {
    loading: { isLoading: false },
    error: null,
    items: [],
    total: 0,
    page: 1,
    pageSize: 20,
    hasMore: false,
  };
}

/**
 * Helper to create initial entity state
 */
export function createInitialEntityState<T>(): EntityStoreState<T> {
  return {
    ...createInitialListState<T>(),
    selected: null,
    selectedId: null,
  };
}
