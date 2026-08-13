# State Management Architecture

## Rule

Cyrenza has one owner for each kind of state:

- Backend APIs own Deal, Vault, Firm Intelligence, permissions, and processing state.
- React Query owns the browser cache of that server state.
- `useAuthStore.currentWorkspaceId` owns the active workspace selection.
- Component state owns short-lived interaction state such as an open modal or an unsaved filter.
- Durable URLs own product location: core, Deal, Vault folder, and Firm Intelligence record.

Do not copy an API collection into Zustand. Do not create a second active-workspace value. Do not store a durable product location only in component state.

## Data flow

```text
Durable route
    -> active workspace from AuthStore
    -> typed API client
    -> React Query cache
    -> component interaction state
```

The backend remains authoritative. A frontend mutation updates or invalidates the relevant query keys; the component does not reconstruct backend state locally.

## Vault example

Vault uses the focused hooks in `hooks/useVault.ts` directly:

```tsx
const folder = useVaultFolder(folderId);
const folders = useVaultFolders(folderId);
const files = useVaultFiles(folderId, { documentKind: 'rent_roll' });
const upload = useUploadFile();
```

`/vault/folders/{folderId}` owns the open folder. React Query owns folder contents and canonical file metadata. The Vault component may locally own the selected smart view or an open confirmation dialog because neither is authoritative business state.

The removed `useVaultData`/`useVaultUIStore` layer must not be restored. It duplicated server collections, folder navigation, uploads, selection, and modal state across React Query and Zustand.

## Workspace example

Only `useAuthStore.currentWorkspaceId` is authoritative. Workspace hydration may preserve that value only when the signed-in user is still a member; otherwise it selects an authorized fallback.

Every workspace-scoped query key includes the active workspace. Changing workspace invalidates or reloads scoped data rather than leaving the prior workspace mounted invisibly.

## Route ownership

```text
/home
/deals
/deals/new
/deals/{dealId}
/vault
/vault/folders/{folderId}
/firm-intelligence
/firm-intelligence/{recordId}
/settings
```

Back/Forward, reload, deep links, and permission errors must all work from these URLs. The sidebar navigates to routes; it does not switch hidden cores in memory.

## Query and mutation checklist

Every backend resource used by the product needs:

1. A typed response contract.
2. A workspace-aware query key where applicable.
3. Loading, empty, error, and retry behavior.
4. A mutation that invalidates every affected read model.
5. Backend-provided permissions or capabilities for protected actions.

Local optimistic updates are allowed only when the mutation response is authoritative and the cache shape is exact. Otherwise invalidate and reload.
