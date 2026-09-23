import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  File as FileIcon,
  Folder,
  FolderOpen,
  MoreHorizontal,
  Plus,
  RotateCcw,
  CloudUpload,
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import { Button } from '@/components/ui/primitives/button';
import { Input } from '@/components/ui/primitives/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/overlay/dotted-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import {
  useCreateFolder,
  useDeleteFile,
  useDeleteFolder,
  useMoveFile,
  useRenameFolder,
  useRestoreFile,
  useRestoreFolder,
  useUpdateFolder,
  useUploadFile,
  useVaultFiles,
  useVaultFolder,
  useVaultFolders,
  useVaultTrash,
  useVaultTrashFolders,
} from '@/hooks/useVault';
import { creApi, vaultApi } from '@/lib/api';
import type { TrashedFile, TrashedFolder, VaultSearchResponse } from '@/lib/api/vault';
import type { Folder as VaultFolder, VaultFile } from '@/lib/api/types';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { documentKindLabel, formatProductDate, productFieldLabel } from '@/lib/product-language';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import { CreateFolderModal } from './CreateFolderModal';
import { VaultFileAccessModal } from './VaultFileAccessModal';
import { VaultFileVersionsModal } from './VaultFileVersionsModal';
import type { VaultHeaderState, VaultView } from './vault-navigation';

export function Vault({
  folderId,
  onVaultHeaderChange,
  isActive = true,
}: {
  folderId?: string;
  onVaultHeaderChange?: (state: VaultHeaderState | null) => void;
  isActive?: boolean;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUser = useAuthStore((state) => state.user);
  const currentWorkspace = useWorkspacesStore((state) => (
    workspaceId ? state.workspaces.get(workspaceId) : null
  ));
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<VaultView>('browse');
  const [search, setSearch] = useState('');
  const [dealId, setDealId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [documentKind, setDocumentKind] = useState('');
  const [evidenceState, setEvidenceState] = useState('');
  const [accessLevel, setAccessLevel] = useState('');
  const [fileFormat, setFileFormat] = useState('');
  const [sourceParty, setSourceParty] = useState('');
  const [addedFrom, setAddedFrom] = useState('');
  const [addedTo, setAddedTo] = useState('');
  const [sort, setSort] = useState('recently_updated');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'file' | 'folder';
    id: string;
    name: string;
  } | null>(null);
  const [versionsFile, setVersionsFile] = useState<VaultFile | null>(null);
  const [accessFile, setAccessFile] = useState<VaultFile | null>(null);
  const [attachFile, setAttachFile] = useState<VaultFile | null>(null);
  const [attachDealId, setAttachDealId] = useState('');
  const [isAttaching, setIsAttaching] = useState(false);
  const [organizeTarget, setOrganizeTarget] = useState<{
    kind: 'file' | 'folder';
    id: string;
    name: string;
    action: 'rename' | 'move';
  } | null>(null);
  const [organizeValue, setOrganizeValue] = useState('');
  const previousScope = useRef({ folderId, isActive, view });

  // Vault stays mounted between workspace sections. Its transient panels must
  // not follow the user into another folder, view or section.
  useEffect(() => {
    const previous = previousScope.current;
    if (previous.isActive && (!isActive || previous.folderId !== folderId || previous.view !== view)) {
      const { workspaceUI } = useUIStore.getState();
      if (workspaceUI.showDocPanel && workspaceUI.selectedDocument?.source === 'vault') {
        setShowDocPanel(false);
      }
      setOrganizeTarget(null);
      setShowCreateFolder(false);
      setVersionsFile(null);
      setAccessFile(null);
      setDeleteTarget(null);
    }
    previousScope.current = { folderId, isActive, view };
  }, [folderId, isActive, setShowDocPanel, view]);

  const canManageAccess = useMemo(() => {
    const tenantRoles = currentUser?.roles ?? [];
    if (tenantRoles.includes('admin') || tenantRoles.includes('owner')) return true;
    return currentWorkspace?.user_role === 'admin' || currentWorkspace?.user_role === 'owner';
  }, [currentUser?.roles, currentWorkspace?.user_role]);

  useEffect(() => {
    setView('browse');
  }, [folderId]);

  const folderQuery = useVaultFolder(folderId ?? '');
  const foldersQuery = useVaultFolders(folderId);
  const activeSearch = search.trim().length >= 2 ? search.trim() : undefined;
  const smartView = view === 'browse' || view === 'trash' ? undefined : view;
  const filesQuery = useVaultFiles(
    view === 'browse' && !activeSearch && !dealId && !propertyId && !documentKind
      ? folderId
      : undefined,
    {
      ...(activeSearch ? { search: activeSearch } : {}),
      ...(smartView ? { view: smartView } : {}),
      ...(dealId ? { dealId } : {}),
      ...(propertyId ? { propertyId } : {}),
      ...(documentKind ? { documentKind } : {}),
    },
  );
  const trashQuery = useVaultTrash(view === 'trash');
  const trashFoldersQuery = useVaultTrashFolders(view === 'trash');
  const uploadMutation = useUploadFile();
  const createFolderMutation = useCreateFolder();
  const deleteFileMutation = useDeleteFile();
  const deleteFolderMutation = useDeleteFolder();
  const restoreMutation = useRestoreFile();
  const restoreFolderMutation = useRestoreFolder();
  const moveFileMutation = useMoveFile();
  const renameFolderMutation = useRenameFolder();
  const updateFolderMutation = useUpdateFolder();

  const dealsQuery = useQuery({
    queryKey: ['vault', 'deal-filter', workspaceId],
    enabled: !!workspaceId,
    queryFn: () => creApi.listDeals(workspaceId!),
    staleTime: 60_000,
  });
  const allFoldersQuery = useQuery({
    queryKey: ['vault', 'all-folders', workspaceId],
    enabled: !!workspaceId && organizeTarget?.action === 'move',
    queryFn: () => vaultApi.listFolders(undefined, 'flat'),
    staleTime: 30_000,
  });
  const hybridSearchQuery = useQuery({
    queryKey: ['vault', 'hybrid-search', workspaceId, activeSearch, folderId, documentKind, dealId],
    enabled: !!workspaceId && !!activeSearch,
    queryFn: () => vaultApi.search(activeSearch!, {
      folderId,
      documentType: documentKind || undefined,
      dealId: dealId || undefined,
      limit: 50,
    }),
    staleTime: 30_000,
  });

  const folders = useMemo(() => (
    [...(foldersQuery.data?.folders ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  ), [foldersQuery.data?.folders]);
  const selectFiles = useCallback((items: VaultFile[]) => {
    const filtered = items.filter((file) => {
      if (evidenceState && vaultEvidenceState(file) !== evidenceState) return false;
      if (accessLevel && (file.access_level || 'workspace') !== accessLevel) return false;
      if (fileFormat && !file.name.toLowerCase().endsWith(`.${fileFormat.trim().toLowerCase().replace(/^\./, '')}`)) return false;
      if (sourceParty && !file.deal_links?.some((link) => link.source_party?.toLowerCase().includes(sourceParty.trim().toLowerCase()))) return false;
      if (file.metadata?.is_current === false) return false;
      if (addedFrom && file.created_at.slice(0, 10) < addedFrom) return false;
      if (addedTo && file.created_at.slice(0, 10) > addedTo) return false;
      return true;
    });
    return filtered.sort((left, right) => {
      if (sort === 'name') return left.name.localeCompare(right.name);
      if (sort === 'recently_added') return Date.parse(right.created_at) - Date.parse(left.created_at);
      if (sort === 'document_kind') return vaultDocumentKind(left).localeCompare(vaultDocumentKind(right));
      if (sort === 'file_size') return right.size - left.size;
      return Date.parse(right.updated_at) - Date.parse(left.updated_at);
    });
  }, [accessLevel, addedFrom, addedTo, evidenceState, fileFormat, sort, sourceParty]);
  const files = useMemo(() => selectFiles(filesQuery.files), [filesQuery.files, selectFiles]);
  const showFolders = view === 'browse' && !activeSearch && !dealId && !propertyId && !documentKind;
  const folder = folderQuery.data;
  const breadcrumbs = useMemo(() => folder?.breadcrumbs ?? [], [folder?.breadcrumbs]);
  const hasFilters = Boolean(activeSearch || dealId || propertyId || documentKind || evidenceState || accessLevel || fileFormat || sourceParty || addedFrom || addedTo || view !== 'browse');

  useEffect(() => {
    if (!folderId) {
      setBreadcrumbTrail([]);
      return;
    }
    if (breadcrumbs.length === 0) {
      setBreadcrumbTrail([{ label: folder?.name || 'Folder' }]);
      return;
    }
    setBreadcrumbTrail(breadcrumbs.map((crumb) => ({
      label: crumb.name,
      route: `/vault/folders/${crumb.folder_id}`,
    })));
  }, [breadcrumbs, folder?.name, folderId, setBreadcrumbTrail]);

  const selectView = useCallback((next: VaultView) => {
    setView(next);
    if (next !== 'browse') navigateWorkspace('/vault');
  }, []);

  useEffect(() => {
    // Vault is a file environment, not a collection of processing dashboards.
    // Trash remains available contextually from the toolbar.
    onVaultHeaderChange?.(null);
  }, [onVaultHeaderChange]);

  const uploadFiles = async (selected: File[], targetFolderId = folderId) => {
    if (selected.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of selected) {
        await uploadMutation.mutateAsync({ file, folderId: targetFolderId });
      }
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Vault upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const onFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    void uploadFiles(selected);
  };

  const onVaultDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    void uploadFiles(Array.from(event.dataTransfer.files));
  };

  const openFolder = (id: string) => {
    navigateWorkspace(`/vault/folders/${id}`);
  };

  const createFolder = async ({ name, files: selected }: { name: string; files: File[] }) => {
    try {
      const created = await createFolderMutation.mutateAsync({
        name,
        ...(folderId ? { parent_id: folderId } : {}),
      });
      if (selected.length) await uploadFiles(selected, created.folder_id);
      setShowCreateFolder(false);
      return true;
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Folder could not be created');
      return false;
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'file') {
        await deleteFileMutation.mutateAsync(deleteTarget.id);
      } else {
        await deleteFolderMutation.mutateAsync(deleteTarget.id);
        if (deleteTarget.id === folderId) navigateWorkspace('/vault');
      }
      setDeleteTarget(null);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The item could not be moved to Trash');
    }
  };

  const inspectFile = (file: VaultFile) => {
    openFilePreview(file, 'details');
  };

  const openFilePreview = (file: VaultFile, view: 'details' | 'preview' = 'preview') => {
    setShowCitationPanel(false);
    openDocPanel({
      artifact_id: file.id,
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      title: file.name,
      content: '',
      format: file.mime_type,
      source: 'vault',
      fileId: file.id,
      mimeType: file.mime_type,
      view,
    });
  };

  const openSearchHit = async (fileId: string) => {
    try {
      openFilePreview(await vaultApi.getFile(fileId));
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The evidence could not be opened.');
    }
  };

  const downloadFile = async (file: VaultFile) => {
    try {
      const blob = await vaultApi.downloadFile(file.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = file.name;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Download failed');
    }
  };

  const attachSelectedFile = async () => {
    if (!attachFile || !attachDealId) return;
    setIsAttaching(true);
    try {
      await creApi.linkDocument(attachDealId, { vault_file_id: attachFile.id });
      notify.success(`${attachFile.name} attached to Deal`);
      setAttachFile(null);
      setAttachDealId('');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The file could not be attached to the Deal.');
    } finally {
      setIsAttaching(false);
    }
  };

  const restoreFile = async (file: TrashedFile) => {
    try {
      const result = await restoreMutation.mutateAsync(file.file_id);
      notify.success(result.restored_to_root ? 'File restored to the Vault root' : 'File restored');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'File could not be restored');
    }
  };

  const restoreFolder = async (folderToRestore: TrashedFolder) => {
    try {
      const result = await restoreFolderMutation.mutateAsync(folderToRestore.folder_id);
      notify.success(
        result.restored_to_root
          ? 'Folder and its evidence restored to the Vault root'
          : 'Folder and its evidence restored',
      );
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Folder could not be restored');
    }
  };

  const openOrganize = (
    target: { kind: 'file' | 'folder'; id: string; name: string },
    action: 'rename' | 'move',
  ) => {
    setOrganizeTarget({ ...target, action });
    setOrganizeValue(action === 'rename' ? target.name : '__root__');
  };

  const saveOrganize = async () => {
    if (!organizeTarget) return;
    try {
      if (organizeTarget.action === 'rename') {
        if (organizeTarget.kind !== 'folder' || organizeValue.trim().length < 1) return;
        await renameFolderMutation.mutateAsync({
          folderId: organizeTarget.id,
          name: organizeValue.trim(),
        });
      } else {
        const destination = organizeValue === '__root__' ? null : organizeValue;
        if (organizeTarget.kind === 'file') {
          await moveFileMutation.mutateAsync({ fileId: organizeTarget.id, folderId: destination });
        } else {
          await updateFolderMutation.mutateAsync({
            folderId: organizeTarget.id,
            updates: { parent_id: destination },
          });
        }
      }
      setOrganizeTarget(null);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Vault item could not be updated.');
    }
  };

  const loading = view === 'trash'
    ? trashQuery.isLoading || trashFoldersQuery.isLoading
    : filesQuery.isLoading || foldersQuery.isLoading;
  const error = view === 'trash'
    ? trashQuery.error || trashFoldersQuery.error
    : filesQuery.error || foldersQuery.error || folderQuery.error;

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background font-sans text-sm font-normal tracking-[-0.025em]">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          The firm’s files and folders.
        </p>

        {view === 'trash' && (
          <button type="button" onClick={() => selectView('browse')} className="ui-control-copy mb-6 text-muted-foreground hover:text-foreground">
            Back to all files
          </button>
        )}

        {view !== 'trash' && (
          <>
            <div className="mb-6 flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
              <SearchField
                containerClassName="min-w-[14rem] max-w-sm flex-1"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find in Vault"
                aria-label="Find in Vault"
              />
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Select value={sort} onValueChange={setSort}><SelectTrigger aria-label="Sort Vault" className="ui-control-copy h-8 w-40 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="name">Name</SelectItem><SelectItem value="recently_added">Recently added</SelectItem><SelectItem value="recently_updated">Recently updated</SelectItem><SelectItem value="document_kind">Document type</SelectItem><SelectItem value="file_size">File size</SelectItem></SelectContent></Select>
                {view === 'browse' && (
                  <button type="button" onClick={() => setShowCreateFolder(true)} className="ui-control-copy secondary-action"><Plus className="h-3.5 w-3.5" />New folder</button>
                )}
                <DropdownMenu><DropdownMenuTrigger asChild><button type="button" disabled={isUploading} className="ui-control-copy primary-action"><CloudUpload className="h-3.5 w-3.5" />{isUploading ? 'Uploading…' : 'Add files'}<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>Upload files</DropdownMenuItem><DropdownMenuItem onSelect={() => folderInputRef.current?.click()}>Upload folder</DropdownMenuItem><DropdownMenuItem onSelect={() => navigateWorkspace('/settings/connections')}>Import from connected source</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                <DropdownMenu><DropdownMenuTrigger asChild><button type="button" aria-label="Vault actions" className="ui-control-copy flex h-8 w-8 items-center justify-center text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => selectView('trash')}>Trash</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
              </div>
            </div>
            <input ref={fileInputRef} hidden multiple type="file" onChange={onFileSelection} />
            <input ref={folderInputRef} hidden multiple type="file" onChange={onFileSelection} {...({ webkitdirectory: '', directory: '' } as Record<string, string>)} />
          </>
        )}

        {error && !loading && (
          <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-3 border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <span>Vault could not be loaded. Your files have not been changed.</span>
            <button
              type="button"
              className="ui-control-copy underline underline-offset-4"
              onClick={() => {
                if (view === 'trash') void trashQuery.refetch();
                else {
                  void filesQuery.refetch();
                  void foldersQuery.refetch();
                }
              }}
            >
              Try again
            </button>
          </div>
        )}

        {!error && view === 'trash' ? (
          <TrashContents
            files={trashQuery.data ?? []}
            folders={trashFoldersQuery.data ?? []}
            isLoading={loading}
            onRestoreFile={restoreFile}
            onRestoreFolder={restoreFolder}
          />
        ) : !error && activeSearch ? (
          <VaultSearchResults query={activeSearch} results={hybridSearchQuery.data?.results ?? []} isLoading={hybridSearchQuery.isLoading} error={hybridSearchQuery.error} onOpen={(fileId) => void openSearchHit(fileId)} />
        ) : !error ? (
          <VaultContents
            key={`${workspaceId}:${folderId ?? 'root'}:${view}`}
            view={view}
            workspaceId={workspaceId ?? ''}
            isActive={isActive}
            isRoot={!folderId}
            currentFolderName={folder?.name}
            folders={showFolders ? folders : []}
            files={files}
            selectFiles={selectFiles}
            isLoading={loading}
            hasFilters={hasFilters}
            query={activeSearch ?? ''}
            hasMore={Boolean(filesQuery.hasNextPage)}
            isLoadingMore={filesQuery.isFetchingNextPage}
            onOpenFolder={openFolder}
            onPreview={openFilePreview}
            onDetails={inspectFile}
            onDownload={(file) => void downloadFile(file)}
            onDeleteFile={(file) => setDeleteTarget({ kind: 'file', id: file.id, name: file.name })}
            onDeleteFolder={(id, name) => setDeleteTarget({ kind: 'folder', id, name })}
            onRenameFolder={(id, name) => openOrganize({ kind: 'folder', id, name }, 'rename')}
            onMoveFolder={(id, name) => openOrganize({ kind: 'folder', id, name }, 'move')}
            onMoveFile={(file) => openOrganize({ kind: 'file', id: file.id, name: file.name }, 'move')}
            onVersions={setVersionsFile}
            onAccess={canManageAccess ? setAccessFile : undefined}
            onAttach={(file) => { setAttachFile(file); setAttachDealId(''); }}
            onLoadMore={() => void filesQuery.fetchNextPage()}
            onUpload={() => fileInputRef.current?.click()}
            onDrop={onVaultDrop}
            onClearFilters={() => {
              setSearch('');
              setDealId('');
              setPropertyId('');
              setDocumentKind('');
              setEvidenceState('');
              setAccessLevel('');
              setFileFormat('');
              setSourceParty('');
              setAddedFrom('');
              setAddedTo('');
              setView('browse');
            }}
          />
        ) : null}
      </div>

      <CreateFolderModal isOpen={showCreateFolder} onClose={() => setShowCreateFolder(false)} onCreateFolder={createFolder} />
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title={deleteTarget?.kind === 'folder' ? 'Remove folder' : 'Move file to Trash'}
        description={deleteTarget?.kind === 'folder'
          ? 'The folder will be removed. Its files remain recoverable in Trash for 30 days.'
          : 'The file will remain recoverable in Trash for 30 days.'}
        itemName={deleteTarget?.name ?? ''}
        confirmLabel={deleteTarget?.kind === 'folder' ? 'Remove folder' : 'Move to Trash'}
      />
      {versionsFile && (
        <VaultFileVersionsModal
          fileId={versionsFile.id}
          filename={versionsFile.name}
          open
          onOpenChange={(open) => { if (!open) setVersionsFile(null); }}
        />
      )}
      {accessFile && (
        <VaultFileAccessModal
          fileId={accessFile.id}
          filename={accessFile.name}
          currentAccessLevel={accessFile.access_level}
          currentAllowedUsers={accessFile.allowed_users}
          open
          onOpenChange={(open) => { if (!open) setAccessFile(null); }}
        />
      )}
      {attachFile && (
        <Dialog open onOpenChange={(open) => { if (!open && !isAttaching) { setAttachFile(null); setAttachDealId(''); } }}>
          <DialogContent className="max-w-md font-sans font-normal tracking-[-0.025em]">
            <DialogHeader>
              <DialogTitle className="text-sm text-foreground">Attach to Deal</DialogTitle>
              <DialogDescription className="truncate text-xs">{attachFile.name}</DialogDescription>
            </DialogHeader>
            <Select value={attachDealId} onValueChange={setAttachDealId}>
              <SelectTrigger aria-label="Deal" className="h-9 w-full"><SelectValue placeholder="Choose a Deal" /></SelectTrigger>
              <SelectContent>
                {(dealsQuery.data?.deals ?? []).map((deal) => <SelectItem key={deal.deal_id} value={deal.deal_id}>{deal.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <DialogFooter>
              <Button variant="ghost" size="sm" onClick={() => setAttachFile(null)}>Cancel</Button>
              <Button size="sm" disabled={!attachDealId || isAttaching} onClick={() => void attachSelectedFile()}>Attach</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      {organizeTarget && (
        <Dialog open onOpenChange={(open) => { if (!open) setOrganizeTarget(null); }}>
          <DialogContent className="max-w-md font-sans font-normal tracking-[-0.025em]">
            <DialogHeader>
            <DialogTitle className="text-sm text-foreground">
              {organizeTarget.action === 'rename' ? 'Rename folder' : `Move ${organizeTarget.kind}`}
            </DialogTitle>
            <DialogDescription className="truncate text-xs">{organizeTarget.name}</DialogDescription>
            </DialogHeader>
            {organizeTarget.action === 'rename' ? (
              <Input aria-label="Folder name" value={organizeValue} onChange={(event) => setOrganizeValue(event.target.value)} className="h-9" />
            ) : (
              <Select value={organizeValue} onValueChange={setOrganizeValue}>
                <SelectTrigger aria-label="Destination folder" className="h-9 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__root__">Vault root</SelectItem>
                  {(allFoldersQuery.data?.folders ?? [])
                    .filter((candidate) => candidate.folder_id !== organizeTarget.id)
                    .map((candidate) => <SelectItem key={candidate.folder_id} value={candidate.folder_id}>{candidate.path || candidate.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" className="h-8" onClick={() => setOrganizeTarget(null)}>Cancel</Button>
              <Button type="button" size="sm" className="h-8" disabled={!organizeValue.trim() || moveFileMutation.isPending || renameFolderMutation.isPending || updateFolderMutation.isPending} onClick={() => void saveOrganize()}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}


      <style jsx global>{`
        .primary-action, .secondary-action { display: inline-flex; height: 2rem; align-items: center; gap: 0.4rem; border-radius: 0.375rem; padding: 0 0.75rem; font-family: var(--font-sans); font-size: var(--workspace-control-font-size); line-height: var(--workspace-control-line-height); font-weight: var(--workspace-control-font-weight); letter-spacing: var(--workspace-control-letter-spacing); transition: background-color 150ms ease, opacity 150ms ease; }
        .primary-action { background: hsl(var(--foreground)); color: hsl(var(--background)); }
        .primary-action:hover { opacity: 0.9; }
        .secondary-action { background: hsl(var(--muted)); color: hsl(var(--foreground)); }
        .secondary-action:hover { background: hsl(var(--accent)); }
      `}</style>
    </div>
  );
}

function VaultSearchResults({ query, results, isLoading, error, onOpen }: { query: string; results: VaultSearchResponse['results']; isLoading: boolean; error: Error | null; onOpen: (fileId: string) => void }) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Searching Vault evidence…</p>;
  if (error) return <div className="mt-10"><EmptyState title="Vault search could not be completed" description={error.message} /></div>;
  if (results.length === 0) return <div className="mt-10"><EmptyState title={`No evidence matches “${query}”`} description="Try a filename, subject, commercial term, date, or source phrase." /></div>;
  return <section className="mt-8"><div className="mb-4"><h2 className="text-sm text-foreground">Search results</h2><p className="mt-1 text-xs text-muted-foreground">Evidence matching “{query}”. Results open the underlying source.</p></div><div className="divide-y divide-border border-y border-border">{results.map((result) => <article key={result.file_id} className="grid gap-4 py-4 md:grid-cols-[minmax(0,1fr)_auto]"><div><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="text-sm text-foreground">{result.filename}</h3><span className="text-xs text-muted-foreground">{documentKindLabel(result.document_type)}</span></div><p className="mt-1 text-xs text-muted-foreground">{result.folder_path || 'Vault root'}{result.size_bytes ? ` · ${formatSize(result.size_bytes)}` : ''}</p>{result.snippet && <p className="mt-3 text-sm leading-relaxed text-foreground">{result.snippet}</p>}<p className="mt-2 text-xs text-muted-foreground">Why it matched: {result.why_matched}</p>{result.source_location && <p className="mt-1 text-xs text-muted-foreground">Exact source: {recordSummary(result.source_location)}</p>}</div><button type="button" onClick={() => onOpen(result.file_id)} className="ui-control-copy self-start bg-muted px-3 py-2 text-foreground">Open source</button></article>)}</div></section>;
}


type VaultBranchData = {
  folders: VaultFolder[];
  files: VaultFile[];
  hasMore: boolean;
};

type VaultTreeRow =
  | { key: string; kind: 'folder'; depth: number; folder: VaultFolder }
  | { key: string; kind: 'file'; depth: number; file: VaultFile }
  | { key: string; kind: 'message'; depth: number; folderId: string; message: string; retry?: boolean }
  | { key: string; kind: 'load-more'; depth: number; folderId: string };

function VaultContents({
  view,
  workspaceId,
  isActive,
  isRoot,
  currentFolderName,
  folders,
  files,
  selectFiles,
  isLoading,
  hasFilters,
  query,
  hasMore,
  isLoadingMore,
  onOpenFolder,
  onPreview,
  onDetails,
  onDownload,
  onDeleteFile,
  onDeleteFolder,
  onRenameFolder,
  onMoveFolder,
  onMoveFile,
  onVersions,
  onAccess,
  onAttach,
  onLoadMore,
  onUpload,
  onDrop,
  onClearFilters,
}: {
  view: VaultView;
  workspaceId: string;
  isActive: boolean;
  isRoot: boolean;
  currentFolderName?: string;
  folders: VaultFolder[];
  files: VaultFile[];
  selectFiles: (files: VaultFile[]) => VaultFile[];
  isLoading: boolean;
  hasFilters: boolean;
  query: string;
  hasMore: boolean;
  isLoadingMore: boolean;
  onOpenFolder: (id: string) => void;
  onPreview: (file: VaultFile) => void;
  onDetails: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDeleteFile: (file: VaultFile) => void;
  onDeleteFolder: (id: string, name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onMoveFolder: (id: string, name: string) => void;
  onMoveFile: (file: VaultFile) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
  onAttach: (file: VaultFile) => void;
  onLoadMore: () => void;
  onUpload: () => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onClearFilters: () => void;
}) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => new Set());
  const [folderPageCounts, setFolderPageCounts] = useState<Record<string, number>>({});
  const expandedFolderIds = useMemo(() => Array.from(expandedFolders).sort(), [expandedFolders]);
  const branchQueries = useQueries({
    queries: expandedFolderIds.map((expandedFolderId) => ({
      queryKey: ['vault', 'tree-branch', workspaceId, expandedFolderId, folderPageCounts[expandedFolderId] ?? 1],
      queryFn: async (): Promise<VaultBranchData> => {
        const requestedPages = folderPageCounts[expandedFolderId] ?? 1;
        const foldersResponse = await vaultApi.listFolders(expandedFolderId);
        const branchFiles: VaultFile[] = [];
        let cursor: string | undefined;
        let hasMoreFiles = false;
        for (let page = 0; page < requestedPages; page += 1) {
          const response = await vaultApi.listFiles(expandedFolderId, { cursor, limit: 100 });
          branchFiles.push(...response.items);
          hasMoreFiles = Boolean(response.has_more && response.next_cursor);
          cursor = response.next_cursor ?? undefined;
          if (!hasMoreFiles) break;
        }
        return {
          folders: [...foldersResponse.folders].sort((left, right) => left.name.localeCompare(right.name)),
          files: branchFiles,
          hasMore: hasMoreFiles,
        };
      },
      enabled: Boolean(workspaceId && isActive),
      staleTime: 30_000,
      placeholderData: (previous: VaultBranchData | undefined) => previous,
    })),
  });
  const branchIndex = useMemo(() => new Map(expandedFolderIds.map((id, index) => [id, index])), [expandedFolderIds]);
  const treeRows = useMemo(() => {
    const rows: VaultTreeRow[] = [];
    const appendFolder = (folder: VaultFolder, depth: number, ancestors: Set<string>) => {
      rows.push({ key: `folder:${folder.folder_id}`, kind: 'folder', depth, folder });
      if (!expandedFolders.has(folder.folder_id)) return;
      if (ancestors.has(folder.folder_id)) {
        rows.push({ key: `cycle:${folder.folder_id}`, kind: 'message', depth: depth + 1, folderId: folder.folder_id, message: 'This folder could not be expanded.' });
        return;
      }
      const index = branchIndex.get(folder.folder_id);
      const branch = index === undefined ? undefined : branchQueries[index];
      if (!branch || (branch.isLoading && !branch.data)) {
        rows.push({ key: `loading:${folder.folder_id}`, kind: 'message', depth: depth + 1, folderId: folder.folder_id, message: 'Loading…' });
        return;
      }
      if (branch.isError && !branch.data) {
        rows.push({ key: `error:${folder.folder_id}`, kind: 'message', depth: depth + 1, folderId: folder.folder_id, message: 'Folder could not be loaded.', retry: true });
        return;
      }
      const nextAncestors = new Set(ancestors).add(folder.folder_id);
      const nestedFolders = branch.data?.folders ?? [];
      const nestedFiles = selectFiles(branch.data?.files ?? []);
      nestedFolders.forEach((nestedFolder) => appendFolder(nestedFolder, depth + 1, nextAncestors));
      nestedFiles.forEach((file) => rows.push({ key: `file:${file.id}`, kind: 'file', depth: depth + 1, file }));
      if (nestedFolders.length === 0 && nestedFiles.length === 0) {
        rows.push({ key: `empty:${folder.folder_id}`, kind: 'message', depth: depth + 1, folderId: folder.folder_id, message: 'Empty folder' });
      }
      if (branch.data?.hasMore) {
        rows.push({ key: `more:${folder.folder_id}`, kind: 'load-more', depth: depth + 1, folderId: folder.folder_id });
      }
    };
    folders.forEach((folder) => appendFolder(folder, 0, new Set()));
    files.forEach((file) => rows.push({ key: `file:${file.id}`, kind: 'file', depth: 0, file }));
    return rows;
  }, [branchIndex, branchQueries, expandedFolders, files, folders, selectFiles]);

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((current) => {
      const next = new Set(current);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Loading Vault…</p>;
  if (folders.length === 0 && files.length === 0) {
    if (view === 'browse' && !hasFilters && isRoot) {
      return (
        <div
          className="mt-10 flex min-h-[320px] flex-col items-center justify-center border border-border/40 bg-card px-6 py-16 text-center transition-colors"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
        >
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">Add files and folders</h3>
          <p className="mx-auto mt-2 max-w-md text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            Keep the files and folders you want to use with the Assistant or connect to a Deal.
          </p>
          <p className="mt-6 text-sm text-muted-foreground">Drop files or folders here</p>
          <button type="button" onClick={onUpload} className="ui-control-copy primary-action mt-4">Browse computer</button>
        </div>
      );
    }

    if (view === 'needs_attention') {
      return <div className="mt-10"><EmptyState title="No evidence needs attention" description="Current document processing, classification, extraction, and review states are resolved." /></div>;
    }

    if (view === 'needs_review') {
      return <div className="mt-10"><EmptyState title="No evidence needs review" description="All current evidence has an established review position." /></div>;
    }

    if (view === 'unassigned') {
      return <div className="mt-10"><EmptyState title="No unassigned files" description="Every Vault file is linked to a property or Deal." /></div>;
    }

    if (view === 'recently_added' && !query) {
      return <div className="mt-10"><EmptyState title="No recent files" description="Files added or updated recently will appear here." /></div>;
    }

    if (currentFolderName && !hasFilters) {
      return (
        <div className="mt-10">
          <EmptyState
            title="This folder is empty"
            description="Drop files here or add documents from your computer."
            action={<button type="button" onClick={onUpload} className="ui-control-copy primary-action">Add files</button>}
          />
        </div>
      );
    }

    return (
      <div className="mt-10">
        <EmptyState
          title={query ? `No files match “${query}”` : 'No files match these filters'}
          description="Try another search or remove the current filters."
          action={<button type="button" onClick={onClearFilters} className="ui-control-copy primary-action">Clear filters</button>}
        />
      </div>
    );
  }

  return (
    <div className="mt-8" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
      <Table
        variant="register"
        aria-label="Vault contents"
        className="table-fixed border-separate border-spacing-0 [&_tr]:border-0 [&_td:first-child]:rounded-l-md [&_td:last-child]:rounded-r-md [&_tbody>tr:nth-child(even)>td]:bg-muted/40"
      >
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 px-3 py-0">Name</TableHead>
            <TableHead className="hidden h-8 w-32 px-3 py-0 sm:table-cell">Modified</TableHead>
            <TableHead className="h-8 w-24 px-3 py-0 text-right">Size</TableHead>
            <TableHead className="h-8 w-10 p-0"><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence initial={false}>
            {treeRows.map((row) => {
              if (row.kind === 'folder') {
                return <FolderTreeRow
                  key={row.key}
                  depth={row.depth}
                  folder={row.folder}
                  expanded={expandedFolders.has(row.folder.folder_id)}
                  onToggle={toggleFolder}
                  onOpen={onOpenFolder}
                  onRename={onRenameFolder}
                  onMove={onMoveFolder}
                  onDelete={onDeleteFolder}
                />;
              }
              if (row.kind === 'file') {
                return <FileRow
                  key={row.key}
                  depth={row.depth}
                  file={row.file}
                  onPreview={onPreview}
                  onDetails={onDetails}
                  onDownload={onDownload}
                  onDelete={onDeleteFile}
                  onVersions={onVersions}
                  onAccess={onAccess}
                  onAttach={onAttach}
                  onMove={onMoveFile}
                />;
              }
              if (row.kind === 'load-more') {
                const branchQueryPosition = branchIndex.get(row.folderId);
                const branchIsLoading = branchQueryPosition !== undefined && branchQueries[branchQueryPosition].isFetching;
                return <VaultMotionRow key={row.key} depth={row.depth} className="group">
                  <TableCell colSpan={4} className="h-[30px] p-0">
                    <button
                      type="button"
                      disabled={branchIsLoading}
                      onClick={() => setFolderPageCounts((current) => ({ ...current, [row.folderId]: (current[row.folderId] ?? 1) + 1 }))}
                      className="ui-control-copy no-min-height flex h-[30px] w-full items-center text-left text-muted-foreground hover:text-foreground disabled:opacity-50"
                      style={{ paddingLeft: `${12 + row.depth * 18}px` }}
                    >
                      {branchIsLoading ? 'Loading…' : 'Load more'}
                    </button>
                  </TableCell>
                </VaultMotionRow>;
              }
              const branchQueryPosition = branchIndex.get(row.folderId);
              return <VaultMotionRow key={row.key} depth={row.depth} className="group">
                <TableCell colSpan={4} className="h-[30px] p-0">
                  {row.retry ? (
                    <button
                      type="button"
                      onClick={() => { if (branchQueryPosition !== undefined) void branchQueries[branchQueryPosition].refetch(); }}
                      className="ui-control-copy no-min-height flex h-[30px] w-full items-center gap-2 text-left text-muted-foreground hover:text-foreground"
                      style={{ paddingLeft: `${12 + row.depth * 18}px` }}
                    >
                      {row.message} <span className="underline underline-offset-4">Try again</span>
                    </button>
                  ) : (
                    <span className="flex h-[30px] items-center text-xs text-muted-foreground" style={{ paddingLeft: `${12 + row.depth * 18}px` }}>{row.message}</span>
                  )}
                </TableCell>
              </VaultMotionRow>;
            })}
          </AnimatePresence>
        </TableBody>
      </Table>
      {hasMore && (
        <button type="button" onClick={onLoadMore} disabled={isLoadingMore} className="ui-control-copy mt-4 text-muted-foreground hover:text-foreground disabled:opacity-40">
          {isLoadingMore ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
}

function FolderActions({ folder, onOpen, onRename, onMove, onDelete }: {
  folder: VaultFolder;
  onOpen: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onMove: (id: string, name: string) => void;
  onDelete: (id: string, name: string) => void;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Folder actions for ${folder.name}`}
          className={VAULT_ITEM_MENU_CLASS}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => onOpen(folder.folder_id)}>Open folder</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onRename(folder.folder_id, folder.name)}>Rename</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onMove(folder.folder_id, folder.name)}>Move</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onDelete(folder.folder_id, folder.name)} className="text-destructive focus:text-destructive">Move to Trash</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function FolderTreeRow({ folder, depth, expanded, onToggle, onOpen, onRename, onMove, onDelete }: {
  folder: VaultFolder;
  depth: number;
  expanded: boolean;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onMove: (id: string, name: string) => void;
  onDelete: (id: string, name: string) => void;
}) {
  const FolderIcon = expanded ? FolderOpen : Folder;
  return (
    <VaultMotionRow depth={depth} className="group">
      <TableCell className="h-[30px] p-0">
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} folder ${folder.name}`}
          onClick={() => onToggle(folder.folder_id)}
          className={VAULT_ITEM_BUTTON_CLASS}
          style={{ paddingLeft: `${12 + depth * 18}px` }}
        >
          <span aria-hidden="true" className={VAULT_ITEM_ICON_CLASS}>
            <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ease-out ${expanded ? 'rotate-90' : ''}`} strokeWidth={1.75} />
            <FolderIcon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          </span>
          <span className="truncate text-foreground group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">{folder.name}</span>
        </button>
      </TableCell>
      <TableCell className="hidden h-[30px] px-3 py-0 text-xs sm:table-cell">{folder.updated_at ? formatProductDate(folder.updated_at) : '—'}</TableCell>
      <TableCell className="h-[30px] px-3 py-0 text-right text-xs">—</TableCell>
      <TableCell className="h-[30px] p-0 pr-1">
        <FolderActions folder={folder} onOpen={onOpen} onRename={onRename} onMove={onMove} onDelete={onDelete} />
      </TableCell>
    </VaultMotionRow>
  );
}

function FileRow({ file, depth, onPreview, onDetails, onDownload, onDelete, onVersions, onAccess, onAttach, onMove }: {
  file: VaultFile;
  depth: number;
  onPreview: (file: VaultFile) => void;
  onDetails: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDelete: (file: VaultFile) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
  onAttach: (file: VaultFile) => void;
  onMove: (file: VaultFile) => void;
}) {
  const link = file.deal_links?.[0];
  const indexingStatus = file.indexing_status;
  const reviewIsResolved = !link || ['approved', 'corrected', 'system_validated', 'reviewed']
    .includes(link.review_status);
  const processing = indexingStatus === 'pending' || indexingStatus === 'processing'
    || link?.extraction_status === 'pending' || link?.extraction_status === 'processing';
  const attentionLabel = link?.extraction_status === 'failed'
    ? 'Cyrenza could not read this file'
    : indexingStatus === 'failed'
      ? 'Search indexing failed'
      : indexingStatus === 'unsupported'
        ? 'Search is unavailable for this format'
        : processing
          ? 'Cyrenza is processing this file'
          : !reviewIsResolved
            ? 'Needs review'
            : null;
  const isProcessing = attentionLabel === 'Cyrenza is processing this file';
  const StatusIcon = isProcessing ? Clock3 : CircleAlert;
  return (
    <VaultMotionRow depth={depth} className="group">
      <TableCell className="h-[30px] p-0">
        <div className="flex min-w-0 items-center">
          <button type="button" onClick={() => onPreview(file)} className={VAULT_ITEM_BUTTON_CLASS} style={{ paddingLeft: `${12 + depth * 18}px` }} title={file.name}>
            <span aria-hidden="true" className={VAULT_ITEM_ICON_CLASS}>
              <FileIcon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span className="truncate text-foreground group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">{file.name}</span>
          </button>
          {attentionLabel && (
            <Tooltip content={attentionLabel} position="top-end" usePortal>
              <button
                type="button"
                aria-label={`${attentionLabel} for ${file.name}`}
                onClick={() => onDetails(file)}
                className={`ui-control-copy no-min-height flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-accent ${isProcessing ? 'text-muted-foreground' : 'text-amber-700 dark:text-amber-400'}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
              </button>
            </Tooltip>
          )}
        </div>
      </TableCell>
      <TableCell className="hidden h-[30px] px-3 py-0 text-xs sm:table-cell">{formatProductDate(file.updated_at)}</TableCell>
      <TableCell className="h-[30px] whitespace-nowrap px-3 py-0 text-right text-xs">{formatSize(file.size)}</TableCell>
      <TableCell className="h-[30px] p-0 pr-1">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label={`File actions for ${file.name}`} className={VAULT_ITEM_MENU_CLASS}>
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={() => onPreview(file)}>Open preview</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onDetails(file)}>File details</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onAttach(file)}>Attach to Deal</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onVersions(file)}>Version history</DropdownMenuItem>
            {onAccess && <DropdownMenuItem onSelect={() => onAccess(file)}>Manage access</DropdownMenuItem>}
            <DropdownMenuItem onSelect={() => onMove(file)}>Move</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onDownload(file)}>Download</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onDelete(file)} className="text-destructive focus:text-destructive">Move to Trash</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </VaultMotionRow>
  );
}

function VaultMotionRow({ depth, className, children }: { depth: number; className?: string; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const animateHeight = depth > 0 && !reduceMotion;
  return <motion.tr
    initial={animateHeight ? { height: 0 } : false}
    animate={{ height: 30 }}
    exit={animateHeight ? { height: 0 } : undefined}
    transition={animateHeight ? { duration: 0.18, ease: [0.2, 0, 0, 1] } : { duration: 0 }}
    className={`border-b transition-none hover:bg-transparent ${className ?? ''}`}
    style={{ overflow: 'hidden' }}
  >
    {children}
  </motion.tr>;
}

const VAULT_ITEM_BUTTON_CLASS = 'ui-control-copy no-min-height flex h-[30px] w-full min-w-0 flex-1 items-center gap-2 rounded-md text-left text-foreground hover:underline hover:decoration-border hover:underline-offset-4 focus:outline-none focus-visible:bg-muted/60 focus-visible:outline-none';
const VAULT_ITEM_ICON_CLASS = 'flex w-9 shrink-0 items-center justify-end gap-1.5 text-muted-foreground';
const VAULT_ITEM_MENU_CLASS = 'ui-control-copy no-min-height ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground focus:outline-none focus-visible:bg-muted focus-visible:outline-none group-hover:opacity-100 group-focus-within:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100';

function TrashContents({
  files,
  folders,
  isLoading,
  onRestoreFile,
  onRestoreFolder,
}: {
  files: TrashedFile[];
  folders: TrashedFolder[];
  isLoading: boolean;
  onRestoreFile: (file: TrashedFile) => void;
  onRestoreFolder: (folder: TrashedFolder) => void;
}) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Loading Trash…</p>;
  if (files.length === 0 && folders.length === 0) return <div className="mt-10"><EmptyState title="Trash is empty" description="Deleted evidence remains here for 30 days before permanent removal." /></div>;
  return (
    <section className="mt-8">
      <h1 className="text-lg font-normal text-foreground">Trash</h1>
      <p className="mt-1 text-sm text-muted-foreground">Restore evidence before its retention date.</p>
      {folders.length > 0 && <Table variant="register" className="mt-5 min-w-[880px]"><TableHeader><TableRow>{['Folder', 'Retained contents', 'Deleted by', 'Deleted at', 'Scheduled purge', 'Restore'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{folders.map((folder) => <TableRow key={folder.folder_id}><TableCell className="px-3 py-3 text-sm text-foreground"><span className="flex items-center gap-2"><Folder className="h-4 w-4 text-muted-foreground" />{folder.path}</span></TableCell><TableCell className="px-3 py-3 text-xs">{folder.retained_folder_count} folder{folder.retained_folder_count === 1 ? '' : 's'} · {folder.retained_file_count} file{folder.retained_file_count === 1 ? '' : 's'}</TableCell><TableCell className="px-3 py-3 text-xs">{folder.deleted_by || 'Workspace member'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(folder.deleted_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(folder.purge_at)}</TableCell><TableCell className="px-3 py-3"><button type="button" onClick={() => onRestoreFolder(folder)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button></TableCell></TableRow>)}</TableBody></Table>}
      {files.length > 0 && <Table variant="register" className="mt-5 min-w-[880px]"><TableHeader><TableRow>{['File', 'Original folder', 'Deleted by', 'Deleted at', 'Scheduled purge', 'Restore'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{files.map((file) => <TableRow key={file.file_id}><TableCell className="px-3 py-3 text-sm text-foreground">{file.filename}</TableCell><TableCell className="px-3 py-3 text-xs">{file.folder || 'Vault root'}</TableCell><TableCell className="px-3 py-3 text-xs">{file.deleted_by || 'Workspace member'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(file.deleted_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(file.purge_at)}</TableCell><TableCell className="px-3 py-3"><button type="button" onClick={() => onRestoreFile(file)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button></TableCell></TableRow>)}</TableBody></Table>}
    </section>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function metadataText(file: VaultFile, key: string): string | null {
  const value = file.metadata?.[key];
  return typeof value === 'string' || typeof value === 'number' ? String(value) : null;
}

function vaultDocumentKind(file: VaultFile): string {
  return file.deal_links?.[0]?.document_kind || metadataText(file, 'document_kind') || file.mime_type.split('/').pop() || 'other';
}

function vaultEvidenceState(file: VaultFile): string {
  const link = file.deal_links?.[0];
  if (file.indexing_status === 'failed' || link?.extraction_status === 'failed') return 'failed';
  if (file.indexing_status === 'unsupported') return 'unsupported';
  if (file.indexing_status === 'pending' || file.indexing_status === 'processing' || link?.extraction_status === 'pending' || link?.extraction_status === 'processing') return 'processing';
  if (link && !['approved', 'corrected', 'reviewed', 'system_validated'].includes(link.review_status)) return 'needs_attention';
  return 'ready';
}

function recordValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map(recordValue).join(' · ');
  if (typeof value === 'object') return recordSummary(value as Record<string, unknown>);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function recordSummary(record: Record<string, unknown>): string {
  return Object.entries(record).map(([key, value]) => `${productFieldLabel(key)}: ${recordValue(value)}`).join(' · ');
}
