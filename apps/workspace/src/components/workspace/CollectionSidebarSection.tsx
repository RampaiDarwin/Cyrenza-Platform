import { useEffect, useState } from 'react';
import { CaretRight, DotsThree, FolderSimple, Plus } from '@phosphor-icons/react';
import type { Collection } from '@/lib/api/collections';
import { useCollections, useCollectionSelection } from '@/hooks/useCollections';
import { useConversationHistory } from '@/hooks/useConversationHistory';
import { resolveConversationTitle } from '@/lib/conversation/title';
import { collectionPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useChatStore } from '@/stores';
import { collectionsApi } from '@/lib/api/collections';
import { chatApi } from '@/lib/api/chat';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay/dropdown-menu';
import { CollectionCreateDialog } from './CollectionCreateDialog';
import { CollectionMaterialDialog } from './CollectionMaterialDialog';
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { Input } from '@/components/ui/primitives/input';
import { Button } from '@/components/ui/primitives/button';

function CollectionFolder({ collection, collapsed, expanded, active, onToggle, onOpenMaterials, onRename, onArchive, onRemove, onOpenConversation, busy, activeConversationId }: {
  collection: Collection; collapsed: boolean; expanded: boolean; active: boolean; onToggle: () => void; onOpenMaterials: () => void;
  onRename: () => void; onArchive: () => void; onRemove: () => void; onOpenConversation: (id: string) => void; busy: boolean; activeConversationId: string | null;
}) {
  const history = useConversationHistory(false, collection.id, expanded && !collapsed);
  return <li className="group/collection relative">
    <div className={`relative flex h-7 min-w-0 items-center rounded-md hover:bg-foreground/5 ${active ? 'bg-foreground/[0.05]' : ''}`}>
      <button type="button" aria-label={collection.name} aria-expanded={collapsed ? undefined : expanded} onClick={onToggle} disabled={busy}
        className={`ui-control-copy flex h-7 min-w-0 flex-1 items-center rounded-md border border-transparent text-left hover:text-foreground ${active ? 'text-foreground' : 'text-muted-foreground'} ${collapsed ? '' : 'pr-8'}`}>
        <span className={`flex shrink-0 items-center justify-center ${collapsed ? 'w-[34px]' : '-mr-2 w-11'}`}>
          <FolderSimple aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
        </span>
        {!collapsed && <span className="min-w-0 flex-1 truncate">{collection.name}</span>}
      </button>
      {!collapsed && <>
        <CaretRight aria-hidden="true" className={`pointer-events-none absolute right-3 h-3 w-3 text-muted-foreground transition-transform group-hover/collection:opacity-0 group-focus-within/collection:opacity-0 ${expanded ? 'rotate-90' : ''}`} />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><button type="button" aria-label={`Manage ${collection.name}`} disabled={busy}
            className="ui-control-copy absolute right-1 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground group-hover/collection:opacity-100 group-focus-within/collection:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100">
            <DotsThree aria-hidden="true" className="h-4 w-4" />
          </button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom" className="collection-context-menu w-48">
            <DropdownMenuItem onSelect={onOpenMaterials}>Files and results</DropdownMenuItem>
            <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
            <DropdownMenuItem onSelect={onArchive}>Archive</DropdownMenuItem>
            <DropdownMenuItem onSelect={onRemove}>Delete if empty</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>}
    </div>
    {expanded && !collapsed && <div className="pl-9">
      {history.isError ? <div className="px-2 py-2 text-xs text-muted-foreground">Instructions unavailable. <button type="button" className="underline" onClick={() => void history.refetch()}>Try again</button></div>
        : history.isLoading ? <p role="status" className="px-2 py-2 text-xs text-muted-foreground">Loading instructions…</p>
          : history.conversations.length === 0 ? <p className="ui-control-copy flex h-7 items-center px-2 text-muted-foreground">No instructions</p>
            : <ul className="space-y-px">{history.conversations.map((conversation) => {
            const title = resolveConversationTitle({ title: conversation.title, lastMessage: conversation.last_message });
            return <li key={conversation.id}><button type="button" title={title} aria-current={conversation.id === activeConversationId ? 'page' : undefined}
              onClick={() => onOpenConversation(conversation.id)} disabled={busy}
              className={`ui-control-copy flex h-7 w-full items-center rounded-md px-2 text-left ${conversation.id === activeConversationId ? 'bg-foreground/[0.05] text-foreground' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'}`}>
              <span className="truncate">{title}</span>
            </button></li>;
          })}</ul>}
      {history.hasNextPage && <button type="button" disabled={history.isFetchingNextPage} onClick={() => void history.fetchNextPage()}
        className="ui-control-copy px-2 py-2 text-xs text-muted-foreground hover:text-foreground">{history.isFetchingNextPage ? 'Loading…' : 'Load more'}</button>}
    </div>}
  </li>;
}

export function CollectionSidebarSection({ collapsed, activeCollectionId, onExpandSidebar }: {
  collapsed: boolean; activeCollectionId?: string; onExpandSidebar?: () => void;
}) {
  const catalog = useCollections();
  const [archivedOpen, setArchivedOpen] = useState(false);
  const archivedCatalog = useCollections(true, archivedOpen);
  const selection = useCollectionSelection(false);
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const [expanded, setExpanded] = useState<string | null>(activeCollectionId ?? null);
  const [creating, setCreating] = useState(false);
  const [materialsId, setMaterialsId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<Collection | null>(null);
  const [renameName, setRenameName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  useEffect(() => { if (activeCollectionId) setExpanded(activeCollectionId); }, [activeCollectionId]);
  const chooseCollection = async (collection: Collection, conversationId?: string) => {
    if (busy) return;
    setBusy(collection.id); setActionError('');
    try {
      await selection.select.mutateAsync(collection.id);
      if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      if (conversationId) {
        selectConversation(conversationId);
        navigateWorkspace(collectionPath(collection.id, conversationId));
      } else navigateWorkspace(collectionPath(collection.id));
    } catch (cause) { setActionError(cause instanceof Error ? cause.message : 'The Collection could not be selected.'); }
    finally { setBusy(null); }
  };
  const archiveCollection = async (collection: Collection) => {
    if (busy) return;
    setBusy(collection.id); setActionError('');
    try {
      await catalog.archive.mutateAsync(collection.id);
      if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      if (activeCollectionId === collection.id) navigateWorkspace('/home');
    } catch (cause) { setActionError(cause instanceof Error ? cause.message : 'The Collection could not be archived.'); }
    finally { setBusy(null); }
  };
  const checkEmpty = async (collection: Collection) => {
    if (!workspaceId || busy) return;
    setBusy(collection.id); setActionError('');
    try {
      const [files, conversations] = await Promise.all([
        collectionsApi.files(collection.id),
        chatApi.listConversations(1, 1, { workspace_id: workspaceId, collection_id: collection.id, include_archived: true }),
      ]);
      if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      if (files.files.length || files.unavailable_material || conversations.items.length) {
        setActionError('This Collection has conversations or linked files. Archive it instead; its work will be retained.');
      } else setDeleteTarget(collection);
    } catch (cause) { setActionError(cause instanceof Error ? cause.message : 'Could not confirm that this Collection is empty.'); }
    finally { setBusy(null); }
  };
  return <section aria-label="Collections" className={`flex min-h-0 flex-col pt-1 ${collapsed ? 'pl-[11px] pr-px' : 'px-1.5'}`}>
    <div className={`group/collections flex shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
      {!collapsed && <p className="ui-control-copy sidebar-section-label pl-[15px] text-muted-foreground">Collections</p>}
      {!collapsed && <div className="flex items-center">
        <DropdownMenu modal={false}><DropdownMenuTrigger asChild><button type="button" aria-label="Collections menu"
          className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground group-hover/collections:opacity-100 group-focus-within/collections:opacity-100 [@media(hover:none)]:opacity-100"><DotsThree aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="collection-context-menu w-48"><DropdownMenuItem onSelect={() => setArchivedOpen(true)}>Archived Collections</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <button type="button" aria-label="New Collection" onClick={() => setCreating(true)}
          className="ui-control-copy flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground group-hover/collections:opacity-100 group-focus-within/collections:opacity-100 [@media(hover:none)]:opacity-100"><Plus aria-hidden="true" className="workspace-control-icon h-3.5 w-3.5" /></button>
      </div>}
    </div>
    {actionError && !collapsed && <p role="alert" className="px-2 py-1 text-xs text-destructive">{actionError}</p>}
    {catalog.isError ? !collapsed && <p role="alert" className="px-2 py-2 text-xs text-muted-foreground">Collections unavailable. <button type="button" className="underline" onClick={() => void catalog.refetch()}>Try again</button></p>
      : catalog.isLoading ? !collapsed && <p role="status" className="px-2 py-2 text-xs text-muted-foreground">Loading Collections…</p>
        : <ul className="min-h-0 max-h-[42vh] space-y-px overflow-y-auto overscroll-contain">{catalog.data?.map((collection) => <CollectionFolder key={collection.id} collection={collection} collapsed={collapsed}
          expanded={expanded === collection.id} active={activeCollectionId === collection.id} activeConversationId={currentConversationId}
          busy={busy !== null}
          onOpenMaterials={() => setMaterialsId(collection.id)}
          onRename={() => { setRenameTarget(collection); setRenameName(collection.name); setActionError(''); }}
          onArchive={() => void archiveCollection(collection)}
          onRemove={() => void checkEmpty(collection)}
          onOpenConversation={(id) => void chooseCollection(collection, id)}
          onToggle={() => {
            if (collapsed) {
              setExpanded(collection.id);
              onExpandSidebar?.();
            } else setExpanded((previous) => previous === collection.id ? null : collection.id);
            if (activeCollectionId !== collection.id || new URLSearchParams(window.location.search).has('conversation')) void chooseCollection(collection);
          }} />)}</ul>}
    <CollectionCreateDialog open={creating} onClose={() => setCreating(false)} />
    {materialsId && <CollectionMaterialDialog collectionId={materialsId} open onClose={() => setMaterialsId(null)} />}
    <EditMenuDialog open={renameTarget !== null} onClose={() => setRenameTarget(null)} title="Rename Collection" description="Only the folder name changes." busy={busy !== null}>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); if (!renameTarget || !renameName.trim()) return;
        setBusy(renameTarget.id); setActionError(''); void catalog.rename.mutateAsync({ id: renameTarget.id, name: renameName.trim() })
          .then(() => setRenameTarget(null)).catch((cause) => setActionError(cause instanceof Error ? cause.message : 'Could not rename this Collection.')).finally(() => setBusy(null)); }}>
        <label className="block text-sm text-muted-foreground">Name<Input aria-label="Collection name" value={renameName} maxLength={255} disabled={busy !== null} onChange={(event) => setRenameName(event.target.value)} className="mt-1 h-9 border-0 bg-muted shadow-none" /></label>
        {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => setRenameTarget(null)}>Cancel</Button><Button type="submit" size="sm" disabled={!renameName.trim() || busy !== null}>Save name</Button></div>
      </form>
    </EditMenuDialog>
    <EditMenuDialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Delete empty Collection" description="Only empty folders can be deleted." busy={busy !== null}>
      <div className="space-y-3"><p className="truncate text-sm">{deleteTarget?.name}</p>{actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button type="button" variant="destructive" size="sm" disabled={busy !== null} onClick={() => { if (!deleteTarget) return;
            setBusy(deleteTarget.id); setActionError(''); void catalog.removeEmpty.mutateAsync(deleteTarget.id)
              .then(() => { if (useAuthStore.getState().currentWorkspaceId !== workspaceId) return; if (activeCollectionId === deleteTarget.id) navigateWorkspace('/home'); setDeleteTarget(null); })
              .catch((cause) => setActionError(cause instanceof Error ? cause.message : 'The Collection is no longer empty. Archive it instead.'))
              .finally(() => setBusy(null)); }}>Delete Collection</Button></div>
      </div>
    </EditMenuDialog>
    <EditMenuDialog open={archivedOpen} onClose={() => setArchivedOpen(false)} title="Archived Collections" description="Restore folders with their work intact." busy={busy !== null}>
      {archivedCatalog.isError ? <p role="alert" className="text-sm">Archived Collections could not be loaded. <button type="button" className="underline" onClick={() => void archivedCatalog.refetch()}>Try again</button></p>
        : archivedCatalog.isLoading ? <p role="status" className="text-sm text-muted-foreground">Loading…</p>
          : <ul className="divide-y divide-border/40">{archivedCatalog.data?.filter((item) => item.archived_at).map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-1.5"><span className="min-w-0 truncate text-sm">{item.name}</span><Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => { setBusy(item.id); setActionError(''); void catalog.restore.mutateAsync(item.id).catch((cause) => setActionError(cause instanceof Error ? cause.message : 'Could not restore this Collection.')).finally(() => setBusy(null)); }}>Restore</Button></li>)}</ul>}
      {archivedCatalog.data && !archivedCatalog.data.some((item) => item.archived_at) && <p className="py-2 text-xs text-muted-foreground">No archived Collections.</p>}
      {actionError && <p role="alert" className="mt-3 text-sm text-destructive">{actionError}</p>}
    </EditMenuDialog>
  </section>;
}
