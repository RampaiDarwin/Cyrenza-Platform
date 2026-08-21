import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronDown,
  Download,
  FileText,
  Folder,
  History,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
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
  useMoveFile,
  useRenameFolder,
  useRestoreFile,
  useUpdateFolder,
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
import { documentKindLabel, formatProductDate } from '@/lib/product-language';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import { CreateFolderModal } from './CreateFolderModal';
import { VaultFileAccessModal } from './VaultFileAccessModal';
import { VaultFileVersionsModal } from './VaultFileVersionsModal';
import type { VaultHeaderState, VaultView } from './vault-navigation';

const DOCUMENT_KINDS = [
  'offering_memorandum',
  'rent_roll',
  'operating_statement',
  'operating_metrics',
  'unit_mix',
  'lease',
  'lease_amendment',
  'lease_proposal',
  'heads_of_terms',
  'appraisal',
  'environmental',
  'property_condition',
  'title',
  'survey',
  'zoning_report',
  'purchase_sale_agreement',
  'loan_agreement',
  'loan_statement',
  'lender_term_sheet',
  'borrower_financials',
  'default_notice',
  'covenant_compliance',
  'modification_proposal',
  'tax_statement',
  'insurance',
  'construction_budget',
  'development_programme',
  'draw_report',
  'leasing_report',
  'capital_plan',
  'sale_bids',
  'broker_correspondence',
  'other',
] as const;

export function Vault({
  folderId,
  onVaultHeaderChange,
}: {
  folderId?: string;
  onVaultHeaderChange?: (state: VaultHeaderState | null) => void;
}) {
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
  const [organizeTarget, setOrganizeTarget] = useState<{
    kind: 'file' | 'folder';
    id: string;
    name: string;
    action: 'rename' | 'move';
  } | null>(null);
  const [organizeValue, setOrganizeValue] = useState('');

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
  const moveFileMutation = useMoveFile();
  const renameFolderMutation = useRenameFolder();
  const updateFolderMutation = useUpdateFolder();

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
  const allFoldersQuery = useQuery({
    queryKey: ['vault', 'all-folders', workspaceId],
    enabled: !!workspaceId,
    queryFn: () => vaultApi.listFolders(undefined, 'flat'),
    staleTime: 30_000,
  });

  const folders = useMemo(() => (
    [...(foldersQuery.data?.folders ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  ), [foldersQuery.data?.folders]);
  const files = filesQuery.files;
  const showFolders = view === 'browse' && !activeSearch && !dealId && !propertyId && !documentKind;
  const folder = folderQuery.data;
  const breadcrumbs = useMemo(() => folder?.breadcrumbs ?? [], [folder?.breadcrumbs]);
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
  }, [breadcrumbs, folder?.name, folderId, setBreadcrumbTrail]);

  const selectView = useCallback((next: VaultView) => {
    setView(next);
    if (next !== 'browse') navigateWorkspace('/vault');
  }, []);

  useEffect(() => {
    onVaultHeaderChange?.({
      activeView: view,
      onViewChange: selectView,
    });
  }, [onVaultHeaderChange, selectView, view]);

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

  const onVaultDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    void uploadFiles(Array.from(event.dataTransfer.files));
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
        notify.success('Folder renamed');
      } else {
        const destination = organizeValue === '__root__' ? null : organizeValue;
        if (organizeTarget.kind === 'file') {
          await moveFileMutation.mutateAsync({ fileId: organizeTarget.id, folderId: destination });
          notify.success('File moved');
        } else {
          await updateFolderMutation.mutateAsync({
            folderId: organizeTarget.id,
            updates: { parent_id: destination },
          });
          notify.success('Folder moved');
        }
      }
      setOrganizeTarget(null);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Vault item could not be updated.');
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

        {view !== 'trash' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SearchField
                containerClassName="max-w-sm"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find in Vault"
                aria-label="Find in Vault"
              />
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
            view={view}
            currentFolderName={folder?.name}
            folders={showFolders ? folders : []}
            files={files}
            isLoading={loading}
            hasFilters={hasFilters}
            query={activeSearch ?? ''}
            hasMore={Boolean(filesQuery.hasNextPage)}
            isLoadingMore={filesQuery.isFetchingNextPage}
            onOpenFolder={openFolder}
            onPreview={previewFile}
            onDownload={(file) => void downloadFile(file)}
            onDeleteFile={(file) => setDeleteTarget({ kind: 'file', id: file.id, name: file.name })}
            onDeleteFolder={(id, name) => setDeleteTarget({ kind: 'folder', id, name })}
            onRenameFolder={(id, name) => openOrganize({ kind: 'folder', id, name }, 'rename')}
            onMoveFolder={(id, name) => openOrganize({ kind: 'folder', id, name }, 'move')}
            onMoveFile={(file) => openOrganize({ kind: 'file', id: file.id, name: file.name }, 'move')}
            onVersions={setVersionsFile}
            onAccess={canManageAccess ? setAccessFile : undefined}
            onLoadMore={() => void filesQuery.fetchNextPage()}
            onUpload={() => fileInputRef.current?.click()}
            onDrop={onVaultDrop}
            onClearFilters={() => {
              setSearch('');
              setDealId('');
              setPropertyId('');
              setDocumentKind('');
              setView('browse');
            }}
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
      {organizeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4" role="dialog" aria-modal="true" aria-label={`${organizeTarget.action} ${organizeTarget.name}`}>
          <section className="w-full max-w-md border border-border bg-background p-5 shadow-xl">
            <h2 className="text-sm text-foreground">
              {organizeTarget.action === 'rename' ? 'Rename folder' : `Move ${organizeTarget.kind}`}
            </h2>
            <p className="mt-1 truncate text-xs text-muted-foreground">{organizeTarget.name}</p>
            {organizeTarget.action === 'rename' ? (
              <input autoFocus value={organizeValue} onChange={(event) => setOrganizeValue(event.target.value)} className="mt-4 h-9 w-full bg-muted px-3 text-sm text-foreground outline-none" />
            ) : (
              <Select value={organizeValue} onValueChange={setOrganizeValue}>
                <SelectTrigger className="mt-4 h-9 w-full border-0 bg-muted"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__root__">Vault root</SelectItem>
                  {(allFoldersQuery.data?.folders ?? [])
                    .filter((candidate) => candidate.folder_id !== organizeTarget.id)
                    .map((candidate) => <SelectItem key={candidate.folder_id} value={candidate.folder_id}>{candidate.path || candidate.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOrganizeTarget(null)} className="ui-control-copy px-3 py-2 text-muted-foreground">Cancel</button>
              <button type="button" disabled={!organizeValue || moveFileMutation.isPending || renameFolderMutation.isPending || updateFolderMutation.isPending} onClick={() => void saveOrganize()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Save</button>
            </div>
          </section>
        </div>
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
              {DOCUMENT_KINDS.map((kind) => <DropdownMenuRadioItem key={kind} value={kind}>{documentKindLabel(kind)}</DropdownMenuRadioItem>)}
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
  view,
  currentFolderName,
  folders,
  files,
  isLoading,
  hasFilters,
  query,
  hasMore,
  isLoadingMore,
  onOpenFolder,
  onPreview,
  onDownload,
  onDeleteFile,
  onDeleteFolder,
  onRenameFolder,
  onMoveFolder,
  onMoveFile,
  onVersions,
  onAccess,
  onLoadMore,
  onUpload,
  onDrop,
  onClearFilters,
}: {
  view: VaultView;
  currentFolderName?: string;
  folders: Array<{ folder_id: string; name: string; file_count: number; subfolder_count?: number }>;
  files: VaultFile[];
  isLoading: boolean;
  hasFilters: boolean;
  query: string;
  hasMore: boolean;
  isLoadingMore: boolean;
  onOpenFolder: (id: string) => void;
  onPreview: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDeleteFile: (file: VaultFile) => void;
  onDeleteFolder: (id: string, name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onMoveFolder: (id: string, name: string) => void;
  onMoveFile: (file: VaultFile) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
  onLoadMore: () => void;
  onUpload: () => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onClearFilters: () => void;
}) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Loading Vault…</p>;
  if (folders.length === 0 && files.length === 0) {
    if (view === 'browse' && !hasFilters && !currentFolderName) {
      return (
        <div
          className="mt-10 flex min-h-[320px] flex-col items-center justify-center border border-border bg-card px-6 py-16 text-center transition-colors hover:border-foreground/30"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
        >
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">Add your CRE evidence</h3>
          <p className="mx-auto mt-2 max-w-md text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            Upload files, folders, or an existing data room. Cyrenza will preserve the source structure and make the evidence available to your Deals.
          </p>
          <p className="mt-6 text-sm text-muted-foreground">Drop files or folders here</p>
          <button type="button" onClick={onUpload} className="ui-control-copy primary-action mt-4">Browse computer</button>
        </div>
      );
    }

    if (view === 'needs_review') {
      return <div className="mt-10"><EmptyState title="No documents need review" description="All current document classifications and extraction states are resolved." /></div>;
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
                <button type="button" onClick={() => onRenameFolder(folder.folder_id, folder.name)} className="ui-control-copy p-1 text-muted-foreground hover:text-foreground">Rename</button>
                <button type="button" onClick={() => onMoveFolder(folder.folder_id, folder.name)} className="ui-control-copy p-1 text-muted-foreground hover:text-foreground">Move</button>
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
                onMove={onMoveFile}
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

function FileRow({ file, onPreview, onDownload, onDelete, onVersions, onAccess, onMove }: {
  file: VaultFile;
  onPreview: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onDelete: (file: VaultFile) => void;
  onVersions: (file: VaultFile) => void;
  onAccess?: (file: VaultFile) => void;
  onMove: (file: VaultFile) => void;
}) {
  const link = file.deal_links?.[0];
  const attention = link && (link.review_status !== 'reviewed' || link.extraction_status === 'failed');
  return (
    <div className="group flex items-center gap-3 py-3">
      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
      <button type="button" onClick={() => onPreview(file)} className="ui-control-copy min-w-0 flex-1 text-left">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate  text-foreground">{file.name}</span>
          {attention && (
            <span className="uppercase text-amber-700 dark:text-amber-400">
              {link.extraction_status === 'failed' ? 'Extraction failed' : 'Review required in Deal Room'}
            </span>
          )}
        </div>
        <p className="mt-1 truncate  text-muted-foreground">
          {link ? [link.property_name, link.deal_name, documentKindLabel(link.document_kind)].filter(Boolean).join(' · ') : 'Unassigned evidence'}
          {' · '}{formatSize(file.size)}{' · '}{formatProductDate(file.created_at)}
        </p>
      </button>
      <button type="button" onClick={() => onVersions(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Version history for ${file.name}`}><History className="h-3.5 w-3.5" /></button>
      {onAccess && <button type="button" onClick={() => onAccess(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Access settings for ${file.name}`}><Shield className="h-3.5 w-3.5" /></button>}
      <button type="button" onClick={() => onMove(file)} className="ui-control-copy p-1 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100" aria-label={`Move ${file.name}`}>Move</button>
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
                {file.folder ? `${file.folder} · ` : ''}Deleted {formatProductDate(file.deleted_at)}
                {file.purge_at ? ` · Removed permanently ${formatProductDate(file.purge_at)}` : ''}
              </p>
            </div>
            <button type="button" onClick={() => onRestore(file)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}
