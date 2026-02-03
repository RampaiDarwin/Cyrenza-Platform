# State Management Architecture

## Overview

Cyrenza uses a **hybrid state management** pattern that separates:

- **React Query** = Server State (what the API returns)
- **Zustand** = Client State (what the user is doing)

> "Don't put API responses in Zustand. Don't put UI toggles in React Query."

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Component                              │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │               Hybrid Data Hook                           │ │
│  │          (useVaultData, useBillingData, etc.)           │ │
│  └───────────────────┬─────────────────────────────────────┘ │
│                      │                                       │
│        ┌─────────────┴─────────────┐                        │
│        │                           │                        │
│        ▼                           ▼                        │
│  ┌─────────────┐           ┌─────────────┐                  │
│  │ React Query │           │  Zustand UI │                  │
│  │ (Server)    │           │  Store      │                  │
│  └──────┬──────┘           └─────────────┘                  │
│         │                                                    │
│         ▼                                                    │
│  ┌─────────────┐                                            │
│  │  API Layer  │                                            │
│  │ (lib/api)   │                                            │
│  └──────┬──────┘                                            │
│         │                                                    │
│         ▼                                                    │
│  ┌─────────────┐                                            │
│  │  Backend    │                                            │
│  └─────────────┘                                            │
└─────────────────────────────────────────────────────────────┘
```

## File Structure

```
hooks/
├── useVault.ts          # React Query hooks (server state)
├── useVaultData.ts      # Hybrid hook (combines RQ + Zustand)
├── useBilling.ts        # React Query hooks
├── useBillingData.ts    # Hybrid hook
├── useWorkspaces.ts     # React Query hooks
├── useWorkspacesData.ts # Hybrid hook
├── useAgents.ts         # React Query hooks
├── useAgentsData.ts     # Hybrid hook
└── index.ts             # Exports

stores/
├── vault/
│   ├── vaultUIStore.ts  # Client-only UI state
│   └── index.ts
├── billing/
│   ├── billingUIStore.ts
│   └── index.ts
├── workspaces/
│   ├── workspacesUIStore.ts
│   └── index.ts
├── agents/
│   ├── agentsUIStore.ts
│   └── index.ts
└── index.ts             # Exports
```

## Usage Patterns

### Before (Old Pattern - Mixed State)

```tsx
// ❌ OLD: Server state in Zustand
const folders = useVaultStore((s) => s.folders);
const fetchFolders = useVaultStore((s) => s.fetchFolders);

useEffect(() => {
  fetchFolders();
}, [fetchFolders]);
```

### After (New Pattern - Separated State)

```tsx
// ✅ NEW: Hybrid hook combines server + client state
const { 
  folders,           // Server state (React Query)
  selectedFileIds,   // Client state (Zustand)
  createFolder,      // Action (mutation)
  openNewFolderModal // UI action (Zustand)
} = useVaultData();
```

## React Query Hooks

Located in `hooks/use[Domain].ts`:

```tsx
// Query keys for cache management
export const vaultKeys = {
  all: ['vault'] as const,
  folders: () => [...vaultKeys.all, 'folders'] as const,
  files: (folderId?: string) => [...vaultKeys.all, 'files', folderId] as const,
};

// Queries (GET operations)
export function useVaultFolders() {
  return useQuery({
    queryKey: vaultKeys.folders(),
    queryFn: () => vaultApi.listFolders(),
  });
}

// Mutations (POST/PUT/DELETE operations)
export function useCreateFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateFolderRequest) => vaultApi.createFolder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}
```

## Zustand UI Stores

Located in `stores/[domain]/[domain]UIStore.ts`:

```tsx
// Client-only state
interface VaultUIState {
  // Selection
  selectedFileIds: Set<string>;
  selectedFolderIds: Set<string>;
  
  // View settings
  viewMode: 'grid' | 'list';
  sortBy: 'name' | 'date' | 'size';
  
  // Modal state
  showNewFolderModal: boolean;
  showDeleteConfirm: boolean;
  
  // Drag & Drop
  isDragging: boolean;
  dragTarget: string | null;
}

export const useVaultUIStore = create<VaultUIState & VaultUIActions>()(
  devtools(
    (set, get) => ({
      // Initial state
      selectedFileIds: new Set(),
      viewMode: 'grid',
      showNewFolderModal: false,
      
      // Actions
      selectFile: (id) => { ... },
      openNewFolderModal: () => set({ showNewFolderModal: true }),
    }),
    { name: 'vault-ui' }
  )
);
```

## Hybrid Data Hooks

Located in `hooks/use[Domain]Data.ts`:

```tsx
export function useVaultData(folderId?: string) {
  const queryClient = useQueryClient();

  // SERVER STATE (React Query)
  const { data: foldersData, isLoading } = useVaultFolders();
  const createFolderMutation = useCreateFolder();

  // CLIENT STATE (Zustand)
  const { 
    selectedFileIds,
    selectFile,
    showNewFolderModal,
    openNewFolderModal,
    closeNewFolderModal,
  } = useVaultUIStore();

  // ADAPTED DATA (transform API responses)
  const folders = useMemo(() => {
    return (foldersData?.folders || []).map(adaptFolder);
  }, [foldersData]);

  // ACTIONS (combine mutation + UI state)
  const createFolder = useCallback(async (name: string) => {
    await createFolderMutation.mutateAsync({ name });
    closeNewFolderModal();
  }, [createFolderMutation, closeNewFolderModal]);

  // RETURN unified interface
  return {
    // Server State
    folders,
    isLoading,
    
    // Client State
    selectedFileIds,
    showNewFolderModal,
    
    // Actions
    selectFile,
    createFolder,
    openNewFolderModal,
    closeNewFolderModal,
    
    // Mutation states
    isCreating: createFolderMutation.isPending,
  };
}
```

## Adapter Pattern

Transform API responses (snake_case) to component-friendly format (camelCase):

```tsx
interface AdaptedFolder {
  id: string;           // folder_id
  name: string;
  itemCount: number;    // file_count + subfolder_count
  createdAt: string;    // created_at
}

const adaptFolder = (folder: Folder): AdaptedFolder => ({
  id: folder.folder_id,
  name: folder.name,
  itemCount: folder.file_count + (folder.subfolder_count || 0),
  createdAt: folder.created_at,
});
```

## Migration Guide

### Step 1: Identify Store Usage

```bash
grep -r "useVaultStore" src/components/
```

### Step 2: Replace with Hybrid Hook

```diff
- import { useVaultStore } from '@/stores';
+ import { useVaultData } from '@/hooks';

- const folders = useVaultStore((s) => s.folders);
- const createFolder = useVaultStore((s) => s.createFolder);
+ const { folders, createFolder } = useVaultData();
```

### Step 3: Remove Fetch Effects

```diff
- useEffect(() => {
-   fetchFolders();
- }, [fetchFolders]);
+ // React Query handles data fetching automatically
```

### Step 4: Update Local State to UI Store

```diff
- const [showModal, setShowModal] = useState(false);
+ const { showNewFolderModal, openNewFolderModal, closeNewFolderModal } = useVaultData();

- onClick={() => setShowModal(true)}
+ onClick={openNewFolderModal}
```

## Best Practices

1. **Always use hybrid hooks in components** - They provide the unified interface
2. **Don't import React Query hooks directly** - Use them only in hybrid hooks
3. **Keep UI stores minimal** - Only user interaction state
4. **Persist sparingly** - Only persist what survives page refresh (e.g., currentWorkspaceId)
5. **Adapt all API responses** - Keep component code clean

## Available Hybrid Hooks

| Hook | Purpose | Server State | Client State |
|------|---------|--------------|--------------|
| `useVaultData` | Vault folders & files | folders, files | selection, modals |
| `useBillingData` | Subscription & payments | plans, invoices | tabs, modals |
| `useWorkspacesData` | Workspaces & members | workspaces | navigation, selection |
| `useAgentsData` | AI agents | agents, industries | filters, job tracking |

## Backward Compatibility

Old stores (`useVaultStore`, `useBillingStore`, etc.) still work but mix server and client state. Use hybrid hooks for new code and gradually migrate existing components.
