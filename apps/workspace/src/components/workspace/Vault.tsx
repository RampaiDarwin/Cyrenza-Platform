import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronDown,
  Download,
  FileText,
  Folder,
  History,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/navigation/tabs';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import {
  useCreateFolder,
  useDeleteFile,
  useDeleteFolder,
  useRestoreFile,
  useUploadFile,
  useVaultFiles,
  useVaultFolder,
  useVaultFolders,
  useVaultTrash,
} from '@/hooks/useVault';
import { creApi, vaultApi } from '@/lib/api';
import type { TrashedFile } from '@/lib/api/vault';
import type { VaultFile } from '@/lib/api/types';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import { CreateFolderModal } from './CreateFolderModal';
import { VaultFileAccessModal } from './VaultFileAccessModal';
import { VaultFileVersionsModal } from './VaultFileVersionsModal';

type VaultView = 'browse' | 'needs_review' | 'recently_added' | 'unassigned' | 'trash';

const DOCUMENT_KINDS = [
  'offering_memorandum',
  'rent_roll',
  'operating_statement',
  'lease',
  'lease_amendment',
  'appraisal',
  'environmental',
  'property_condition',
  'title',
  'survey',
  'tax_statement',
  'insurance',
  'construction_budget',
] as const;

export function Vault({ folderId }: { folderId?: string }) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUser = useAuthStore((state) => state.user);
  const currentWorkspace = useWorkspacesStore((state) => (
    workspaceId ? state.workspaces.get(workspaceId) : null
  ));
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<VaultView>('browse');
  const [search, setSearch] = useState('');
  const [dealId, setDealId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [documentKind, setDocumentKind] = useState('');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'file' | 'folder';
    id: string;
    name: string;
  } | null>(null);
  const [versionsFile, setVersionsFile] = useState<VaultFile | null>(null);
  const [accessFile, setAccessFile] = useState<VaultFile | null>(null);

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
  const trashQuery = useVaultTrash();
  const uploadMutation = useUploadFile();
  const createFolderMutation = useCreateFolder();
  const deleteFileMutation = useDeleteFile();
  const deleteFolderMutation = useDeleteFolder();
  const restoreMutation = useRestoreFile();

  const dealsQuery = useQuery({
    queryKey: ['vault', 'deal-filter', workspaceId],
    enabled: !!workspaceId,
    queryFn: () => creApi.listDeals(workspaceId!),
    staleTime: 60_000,
  });
  const propertiesQuery = useQuery({
    queryKey: ['vault', 'property-filter', workspaceId],
    enabled: !!workspaceId,
    queryFn: () => creApi.listProperties(workspaceId!),
    staleTime: 60_000,
  });

  const folders = useMemo(() => (
    [...(foldersQuery.data?.folders ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  ), [foldersQuery.data?.folders]);
  const files = filesQuery.files;
  const showFolders = view === 'browse' && !activeSearch && !dealId && !propertyId && !documentKind;
  const folder = folderQuery.data;
  const breadcrumbs = folder?.breadcrumbs ?? [];
  const hasFilters = Boolean(activeSearch || dealId || propertyId || documentKind || view !== 'browse');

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
  }, [folder?.breadcrumbs, folder?.name, folderId, setBreadcrumbTrail]);

  const selectView = (next: VaultView) => {
    setView(next);
    if (next !== 'browse') navigateWorkspace('/vault');
  };

  const openFolder = (id: string) => {
    setView('browse');
    navigateWorkspace(`/vault/folders/${id}`);
  };

  const uploadFiles = async (selected: File[], targetFolderId = folderId) => {
    if (selected.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of selected) {
        await uploadMutation.mutateAsync({ file, folderId: targetFolderId });
      }
      notify.success(`${selected.length} file${selected.length === 1 ? '' : 's'} added to Vault`);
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

  const createFolder = async ({ name, files: selected }: { name: string; files: File[] }) => {
    try {
      const created = await createFolderMutation.mutateAsync({
        name,
        ...(folderId ? { parent_id: folderId } : {}),
      });
      if (selected.length) await uploadFiles(selected, created.folder_id);
      setShowCreateFolder(false);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Folder could not be created');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'file') {
        await deleteFileMutation.mutateAsync(deleteTarget.id);
        notify.success('File moved to Trash');
      } else {
        await deleteFolderMutation.mutateAsync(deleteTarget.id);
        notify.success('Folder removed; contained files are available in Trash');
        if (deleteTarget.id === folderId) navigateWorkspace('/vault');
      }
      setDeleteTarget(null);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The item could not be moved to Trash');
    }
  };

  const previewFile = (file: VaultFile) => {
    openDocPanel({
      artifact_id: file.id,
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      title: file.name,
      content: '',
      format: file.mime_type,
      source: 'vault',
      fileId: file.id,
      mimeType: file.mime_type,
    });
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

  const restoreFile = async (file: TrashedFile) => {
    try {
      const result = await restoreMutation.mutateAsync(file.file_id);
      notify.success(result.restored_to_root ? 'File restored to the Vault root' : 'File restored');
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'File could not be restored');
    }
  };

  const loading = view === 'trash' ? trashQuery.isLoading : filesQuery.isLoading || foldersQuery.isLoading;
  const error = view === 'trash' ? trashQuery.error : filesQuery.error || foldersQuery.error || folderQuery.error;

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Deal and firm evidence, preserved once and linked wherever it is used.
        </p>

        <Tabs value={view} onValueChange={(value) => selectView(value as VaultView)} className="mb-5 overflow-x-auto pb-1">
          <TabsList aria-label="Vault views" className="h-10 w-max justify-start rounded-lg bg-muted/70 p-1">
            <TabsTrigger value="browse" className="h-8 rounded-md px-3   data-[state=active]:shadow-sm">Folders</TabsTrigger>
            <TabsTrigger value="needs_review" className="h-8 rounded-md px-3   data-[state=active]:shadow-sm">Needs Review</TabsTrigger>
            <TabsTrigger value="recently_added" className="h-8 rounded-md px-3   data-[state=active]:shadow-sm">Recently Added</TabsTrigger>
            <TabsTrigger value="unassigned" className="h-8 rounded-md px-3   data-[state=active]:shadow-sm">Unassigned</TabsTrigger>
            <TabsTrigger value="trash" className="h-8 rounded-md px-3   data-[state=active]:shadow-sm">Trash</TabsTrigger>
          </TabsList>
        </Tabs>

        {view !== 'trash' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find in Vault"
                  aria-label="Find in Vault"
                  className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>
              <div className="flex items-center gap-2">
                <VaultFilters
                  dealId={dealId}
                  propertyId={propertyId}
                  documentKind={documentKind}
                  deals={dealsQuery.data?.deals ?? []}
                  properties={propertiesQuery.data?.properties ?? []}
                  onDeal={setDealId}
                  onProperty={setPropertyId}
                  onDocumentKind={setDocumentKind}
                />
                {view === 'browse' && (
                  <button type="button" onClick={() => setShowCreateFolder(true)} className="ui-control-copy secondary-action"><Plus className="h-3.5 w-3.5" />New folder</button>
                )}
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="ui-control-copy primary-action">
                  <Upload className="h-3.5 w-3.5" />{isUploading ? 'Uploading…' : 'Upload'}
                </button>
              </div>
            </div>
            <input ref={fileInputRef} hidden multiple type="file" onChange={onFileSelection} />
          </>
        )}

        {error && !loading && (
          <div className="mt-8 border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            Vault could not be loaded. Your files have not been changed.
          </div>
        )}

        {!error && view === 'trash' ? (
          <TrashContents files={trashQuery.data ?? []} isLoading={loading} onRestore={restoreFile} />
        ) : !error ? (
          <VaultContents
            currentFolderName={folder?.name}
            folders={showFolders ? folders : []}
            files={files}
            isLoading={loading}
            hasFilters={hasFilters}
            hasMore={Boolean(filesQuery.hasNextPage)}
            isLoadingMore={filesQuery.isFetchingNextPage}
            onOpenFolder={openFolder}
            onPreview={previewFile}
            onDownload={(file) => void downloadFile(file)}
            onDeleteFile={(file) => setDeleteTarget({ kind: 'file', id: file.id, name: file.name })}
            onDeleteFolder={(id, name) => setDeleteTarget({ kind: 'folder', id, name })}
            onVersions={setVersionsFile}
            onAccess={canManageAccess ? setAccessFile : undefined}
            onLoadMore={() => void filesQuery.fetchNextPage()}
            onUpload={() => fileInputRef.current?.click()}
          />
        ) : null}
      </div>

      <CreateFolderModal isOpen={showCreateFolder} onClose={() => setShowCreateFolder(false)} onCreateFolder={(data) => void createFolder(data)} />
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

function VaultFilters({
  dealId,
  propertyId,
  documentKind,
  deals,
  properties,
  onDeal,
  onProperty,
  onDocumentKind,
}: {
  dealId: string;
  propertyId: string;
  documentKind: string;
  deals: Array<{ deal_id: string; name: string }>;
  properties: Array<{ property_id: string; name: string }>;
  onDeal: (value: string) => void;
  onProperty: (value: string) => void;
  onDocumentKind: (value: string) => void;
}) {
  const activeCount = [dealId, propertyId, documentKind].filter(Boolean).length;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="ui-control-copy secondary-action" aria-label="Filter Vault evidence">
          Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Deal</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-52">
            <DropdownMenuRadioGroup value={dealId || '__all__'} onValueChange={(value) => onDeal(value === '__all__' ? '' : value)}>
              <DropdownMenuRadioItem value="__all__">All Deals</DropdownMenuRadioItem>
              {deals.map((deal) => <DropdownMenuRadioItem key={deal.deal_id} value={deal.deal_id}>{deal.name}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Property</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-52">
            <DropdownMenuRadioGroup value={propertyId || '__all__'} onValueChange={(value) => onProperty(value === '__all__' ? '' : value)}>
              <DropdownMenuRadioItem value="__all__">All Properties</DropdownMenuRadioItem>
              {properties.map((property) => <DropdownMenuRadioItem key={property.property_id} value={property.property_id}>{property.name}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Document type</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-56">
            <DropdownMenuRadioGroup value={documentKind || '__all__'} onValueChange={(value) => onDocumentKind(value === '__all__' ? '' : value)}>
              <DropdownMenuRadioItem value="__all__">All document types</DropdownMenuRadioItem>
              {DOCUMENT_KINDS.map((kind) => <DropdownMenuRadioItem key={kind} value={kind}>{formatKind(kind)}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {activeCount > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => { onDeal(''); onProperty(''); onDocumentKind(''); }}>Clear filters</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function VaultContents({
  currentFolderName,
  folders,
  files,
  isLoading,
  hasFilters,
  hasMore,
  isLoadingMore,
  onOpenFolder,
  onPreview,
  onDownload,
  onDeleteFile,
  onDeleteFolder,
  onVersions,
  onAccess,
  onLoadMore,
  onUpload,
}: {
  currentFolderName?: string;
  folders: Array<{ folder_id: string; name: string; file_count: number; subfolder_count?: number }>;
  files: VaultFile[];
  isLoading: boolean;
  hasFilters: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onOpenFolder: (id: string) => void;
  onPreview: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDeleteFile: (file: VaultFile) => void;
  onDeleteFolder: (id: string, name: string) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
  onLoadMore: () => void;
  onUpload: () => void;
}) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Loading Vault…</p>;
  if (folders.length === 0 && files.length === 0) {
    return (
      <div className="mt-10">
        <EmptyState
          title={hasFilters ? 'No evidence matches this view' : currentFolderName ? 'This folder is empty' : 'Vault is empty'}
          description={hasFilters
            ? 'Change the search or CRE filters.'
            : 'Add source evidence or create a folder for a property, Deal, or firm source.'}
          action={!hasFilters ? (
            <button type="button" onClick={onUpload} className="ui-control-copy primary-action">Upload evidence</button>
          ) : undefined}
        />
      </div>
    );
  }
  return (
    <div className="mt-8">
      {folders.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs uppercase tracking-[0.12em] text-muted-foreground">Folders</h2>
          <div className="divide-y divide-border border-y border-border">
            {folders.map((folder) => (
              <div key={folder.folder_id} className="flex items-center gap-3 py-3">
                <button type="button" onClick={() => onOpenFolder(folder.folder_id)} className="ui-control-copy flex min-w-0 flex-1 items-center gap-3 text-left">
                  <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate  text-foreground">{folder.name}</span>
                  <span className="ml-auto  text-muted-foreground">{folder.file_count + (folder.subfolder_count ?? 0)} items</span>
                </button>
                <button type="button" onClick={() => onDeleteFolder(folder.folder_id, folder.name)} className="ui-control-copy p-1 text-muted-foreground hover:text-destructive" aria-label={`Remove ${folder.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </section>
      )}

      {files.length > 0 && (
        <section className={folders.length ? 'mt-8' : ''}>
          <h2 className="mb-2 text-xs uppercase tracking-[0.12em] text-muted-foreground">Files</h2>
          <div className="divide-y divide-border border-y border-border">
            {files.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                onPreview={onPreview}
                onDownload={onDownload}
                onDelete={onDeleteFile}
                onVersions={onVersions}
                onAccess={onAccess}
              />
            ))}
          </div>
          {hasMore && (
            <button type="button" onClick={onLoadMore} disabled={isLoadingMore} className="ui-control-copy mt-4  text-muted-foreground hover:text-foreground disabled:opacity-40">
              {isLoadingMore ? 'Loading…' : 'Load more'}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

function FileRow({ file, onPreview, onDownload, onDelete, onVersions, onAccess }: {
  file: VaultFile;
  onPreview: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDelete: (file: VaultFile) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
}) {
  const link = file.deal_links?.[0];
  const attention = link && (link.review_status !== 'reviewed' || link.extraction_status === 'failed');
  return (
    <div className="group flex items-center gap-3 py-3">
      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
      <button type="button" onClick={() => onPreview(file)} className="ui-control-copy min-w-0 flex-1 text-left">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate  text-foreground">{file.name}</span>
          {attention && <span className=" uppercase  text-amber-700 dark:text-amber-400">Needs review</span>}
        </div>
        <p className="mt-1 truncate  text-muted-foreground">
          {link ? [link.property_name, link.deal_name, formatKind(link.document_kind)].filter(Boolean).join(' · ') : 'Unassigned evidence'}
          {' · '}{formatSize(file.size)}{' · '}{formatDate(file.created_at)}
        </p>
      </button>
      <button type="button" onClick={() => onVersions(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Version history for ${file.name}`}><History className="h-3.5 w-3.5" /></button>
      {onAccess && <button type="button" onClick={() => onAccess(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Access settings for ${file.name}`}><Shield className="h-3.5 w-3.5" /></button>}
      <button type="button" onClick={() => onDownload(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Download ${file.name}`}><Download className="h-3.5 w-3.5" /></button>
      <button type="button" onClick={() => onDelete(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100" aria-label={`Move ${file.name} to Trash`}><Trash2 className="h-3.5 w-3.5" /></button>
    </div>
  );
}

function TrashContents({ files, isLoading, onRestore }: { files: TrashedFile[]; isLoading: boolean; onRestore: (file: TrashedFile) => void }) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Loading Trash…</p>;
  if (files.length === 0) return <div className="mt-10"><EmptyState title="Trash is empty" description="Deleted evidence remains here for 30 days before permanent removal." /></div>;
  return (
    <section className="mt-8">
      <h1 className="text-lg font-normal text-foreground">Trash</h1>
      <p className="mt-1 text-sm text-muted-foreground">Restore evidence before its retention date.</p>
      <div className="mt-5 divide-y divide-border border-y border-border">
        {files.map((file) => (
          <div key={file.file_id} className="flex items-center gap-3 py-3">
            <Trash2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">{file.filename}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {file.folder ? `${file.folder} · ` : ''}Deleted {formatDate(file.deleted_at)}
                {file.purge_at ? ` · Removed permanently ${new Date(file.purge_at).toLocaleDateString()}` : ''}
              </p>
            </div>
            <button type="button" onClick={() => onRestore(file)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function formatKind(value: string): string {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString();
}
