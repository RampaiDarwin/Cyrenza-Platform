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
  CloudUpload,
  X,
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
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
import type { VaultFile } from '@/lib/api/types';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { documentKindLabel, formatProductDate, productFieldLabel } from '@/lib/product-language';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import { CreateFolderModal } from './CreateFolderModal';
import { VaultFileAccessModal } from './VaultFileAccessModal';
import { VaultFileVersionsModal } from './VaultFileVersionsModal';
import type { VaultHeaderState, VaultView } from './vault-navigation';
import { FilterOptionPicker, FilterRange, FilterTextValue, ProfessionalFilters } from './ProfessionalFilters';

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
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<VaultView>('browse');
  const [search, setSearch] = useState('');
  const [dealId, setDealId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [documentKind, setDocumentKind] = useState('');
  const [evidenceState, setEvidenceState] = useState('');
  const [accessLevel, setAccessLevel] = useState('');
  const [usedInFilter, setUsedInFilter] = useState('');
  const [fileFormat, setFileFormat] = useState('');
  const [sourceParty, setSourceParty] = useState('');
  const [addedFrom, setAddedFrom] = useState('');
  const [addedTo, setAddedTo] = useState('');
  const [sort, setSort] = useState('recently_updated');
  const [detailFile, setDetailFile] = useState<VaultFile | null>(null);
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
  const propertiesQuery = useQuery({
    queryKey: ['vault', 'property-filter', workspaceId],
    enabled: !!workspaceId,
    queryFn: () => creApi.listProperties(workspaceId!),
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
  const evidenceDetailQuery = useQuery({
    queryKey: ['vault', 'evidence-detail', detailFile?.id],
    enabled: !!detailFile,
    queryFn: () => vaultApi.inspectEvidence(detailFile!.id),
  });

  const folders = useMemo(() => (
    [...(foldersQuery.data?.folders ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  ), [foldersQuery.data?.folders]);
  const files = useMemo(() => {
    const filtered = filesQuery.files.filter((file) => {
      if (evidenceState && vaultEvidenceState(file) !== evidenceState) return false;
      if (accessLevel && (file.access_level || 'workspace') !== accessLevel) return false;
      if (usedInFilter === 'professional_work' && !metadataHasValues(file, 'professional_work_ids')) return false;
      if (usedInFilter === 'decision' && !metadataHasValues(file, 'decision_package_ids')) return false;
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
  }, [accessLevel, addedFrom, addedTo, evidenceState, fileFormat, filesQuery.files, sort, sourceParty, usedInFilter]);
  const showFolders = view === 'browse' && !activeSearch && !dealId && !propertyId && !documentKind;
  const folder = folderQuery.data;
  const breadcrumbs = useMemo(() => folder?.breadcrumbs ?? [], [folder?.breadcrumbs]);
  const hasFilters = Boolean(activeSearch || dealId || propertyId || documentKind || evidenceState || accessLevel || usedInFilter || fileFormat || sourceParty || addedFrom || addedTo || view !== 'browse');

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
    setDetailFile(file);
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

  const openSearchHit = async (fileId: string) => {
    try {
      previewFile(await vaultApi.getFile(fileId));
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The evidence could not be opened.');
    }
  };

  const retryEvidence = async () => {
    if (!detailFile) return;
    try {
      await vaultApi.reindexFile(detailFile.id);
      notify.success('Evidence processing restarted');
      await Promise.all([evidenceDetailQuery.refetch(), filesQuery.refetch()]);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'Evidence processing could not be restarted.');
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

  const loading = view === 'trash'
    ? trashQuery.isLoading || trashFoldersQuery.isLoading
    : filesQuery.isLoading || foldersQuery.isLoading;
  const error = view === 'trash'
    ? trashQuery.error || trashFoldersQuery.error
    : filesQuery.error || foldersQuery.error || folderQuery.error;

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Deal and firm evidence, preserved once and linked wherever it is used.
        </p>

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
                <ProfessionalFilters
                  onClearAll={() => { setDealId(''); setPropertyId(''); setDocumentKind(''); setEvidenceState(''); setAccessLevel(''); setUsedInFilter(''); setFileFormat(''); setSourceParty(''); setAddedFrom(''); setAddedTo(''); }}
                  filters={[
                    { id: 'deal', label: 'Deal', active: Boolean(dealId), valueLabel: dealsQuery.data?.deals.find((deal) => deal.deal_id === dealId)?.name, clear: () => setDealId(''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a Deal" value={dealId} onChange={setDealId} options={(dealsQuery.data?.deals ?? []).map((deal) => ({ value: deal.deal_id, label: deal.name }))} /> },
                    { id: 'property', label: 'Property', active: Boolean(propertyId), valueLabel: propertiesQuery.data?.properties.find((property) => property.property_id === propertyId)?.name, clear: () => setPropertyId(''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a Property" value={propertyId} onChange={setPropertyId} options={(propertiesQuery.data?.properties ?? []).map((property) => ({ value: property.property_id, label: property.name }))} /> },
                    { id: 'document-type', label: 'Document type', active: Boolean(documentKind), valueLabel: documentKindLabel(documentKind), clear: () => setDocumentKind(''), editor: <FilterOptionPicker searchable searchPlaceholder="Find a document type" value={documentKind} onChange={setDocumentKind} options={DOCUMENT_KINDS.map((kind) => ({ value: kind, label: documentKindLabel(kind), group: documentKindGroup(kind) }))} /> },
                    { id: 'evidence-state', label: 'Evidence state', active: Boolean(evidenceState), valueLabel: productFieldLabel(evidenceState), clear: () => setEvidenceState(''), editor: <FilterOptionPicker value={evidenceState} onChange={setEvidenceState} options={['processing', 'ready', 'needs_attention', 'failed', 'unsupported'].map((value) => ({ value, label: productFieldLabel(value) }))} /> },
                    { id: 'source', label: 'Source', active: Boolean(sourceParty), valueLabel: sourceParty, clear: () => setSourceParty(''), editor: <FilterTextValue value={sourceParty} onChange={setSourceParty} placeholder="Broker, borrower, lender, manager…" /> },
                    { id: 'added-date', label: 'Added date', active: Boolean(addedFrom || addedTo), valueLabel: addedFrom && addedTo ? `${formatProductDate(addedFrom)} – ${formatProductDate(addedTo)}` : addedTo ? `By ${formatProductDate(addedTo)}` : `From ${formatProductDate(addedFrom)}`, clear: () => { setAddedFrom(''); setAddedTo(''); }, editor: <FilterRange from={addedFrom} to={addedTo} onFrom={setAddedFrom} onTo={setAddedTo} /> },
                    { id: 'used-in', label: 'Used in', active: Boolean(usedInFilter), valueLabel: usedInFilter === 'decision' ? 'Decision' : 'Professional Work', clear: () => setUsedInFilter(''), editor: <FilterOptionPicker value={usedInFilter} onChange={setUsedInFilter} options={[{ value: 'professional_work', label: 'Professional Work' }, { value: 'decision', label: 'Decision' }]} /> },
                    { id: 'file-type', label: 'File type', active: Boolean(fileFormat), valueLabel: fileFormat.toUpperCase(), clear: () => setFileFormat(''), editor: <FilterOptionPicker value={fileFormat} onChange={setFileFormat} options={['pdf', 'xlsx', 'xls', 'docx', 'pptx', 'csv', 'eml', 'msg', 'jpg', 'png'].map((value) => ({ value, label: value.toUpperCase() }))} /> },
                    ...(canManageAccess ? [{ id: 'access', label: 'Access', active: Boolean(accessLevel), valueLabel: productFieldLabel(accessLevel), clear: () => setAccessLevel(''), editor: <FilterOptionPicker value={accessLevel} onChange={setAccessLevel} options={['workspace', 'restricted', 'confidential'].map((value) => ({ value, label: productFieldLabel(value) }))} /> }] : []),
                  ]}
                />
                <Select value={sort} onValueChange={setSort}><SelectTrigger aria-label="Sort Vault" className="ui-control-copy h-8 w-40 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="name">Name</SelectItem><SelectItem value="recently_added">Recently added</SelectItem><SelectItem value="recently_updated">Recently updated</SelectItem><SelectItem value="document_kind">Document type</SelectItem><SelectItem value="file_size">File size</SelectItem></SelectContent></Select>
                {view === 'browse' && (
                  <button type="button" onClick={() => setShowCreateFolder(true)} className="ui-control-copy secondary-action"><Plus className="h-3.5 w-3.5" />New folder</button>
                )}
                <DropdownMenu><DropdownMenuTrigger asChild><button type="button" disabled={isUploading} className="ui-control-copy primary-action"><CloudUpload className="h-3.5 w-3.5" />{isUploading ? 'Uploading…' : 'Add evidence'}<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>Upload files</DropdownMenuItem><DropdownMenuItem onSelect={() => folderInputRef.current?.click()}>Upload folder</DropdownMenuItem><DropdownMenuItem onSelect={() => navigateWorkspace('/settings/connections')}>Import from connected source</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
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
              setEvidenceState('');
              setAccessLevel('');
              setUsedInFilter('');
              setFileFormat('');
              setSourceParty('');
              setAddedFrom('');
              setAddedTo('');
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

      {detailFile && (
        <div className="fixed inset-0 z-50 flex justify-end bg-background/70" role="dialog" aria-modal="true" aria-label={`Evidence detail for ${detailFile.name}`}>
          <section className="h-full w-full max-w-3xl overflow-y-auto border-l border-border bg-background p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs text-muted-foreground">Vault evidence</p><h2 className="mt-1 text-lg text-foreground">{detailFile.name}</h2><p className="mt-1 text-xs text-muted-foreground">{detailFile.mime_type} · {formatSize(detailFile.size)}</p></div><button type="button" onClick={() => setDetailFile(null)} className="ui-control-copy p-2 text-muted-foreground hover:text-foreground" aria-label="Close evidence detail"><X className="h-4 w-4" /></button></div>
            <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => previewFile(detailFile)} className="ui-control-copy bg-foreground px-3 py-2 text-background">Open preview</button><button type="button" onClick={() => void downloadFile(detailFile)} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Download</button>{(detailFile.indexing_status === 'failed' || evidenceDetailQuery.data?.capabilities.can_reindex) && <button type="button" onClick={() => void retryEvidence()} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Retry processing</button>}</div>
            {evidenceDetailQuery.isLoading ? <p className="mt-8 text-sm text-muted-foreground">Loading evidence detail…</p> : evidenceDetailQuery.error ? <p role="alert" className="mt-8 text-sm text-destructive">Evidence detail could not be loaded.</p> : evidenceDetailQuery.data && <div className="mt-8 space-y-8">
              <section><h3 className="mb-3 text-sm text-foreground">File information</h3><dl className="grid gap-x-8 gap-y-4 border-y border-border py-4 sm:grid-cols-2"><VaultFact label="Filename" value={detailFile.name} /><VaultFact label="Document kind" value={documentKindLabel(vaultDocumentKind(detailFile))} /><VaultFact label="Format" value={detailFile.mime_type.split('/').pop()?.toUpperCase() || detailFile.mime_type} /><VaultFact label="Folder" value={evidenceDetailQuery.data.file.folder || 'Vault root'} /><VaultFact label="Owner" value={evidenceDetailQuery.data.file.owner_id} /><VaultFact label="Access" value={productFieldLabel(evidenceDetailQuery.data.file.access_level)} /><VaultFact label="Size" value={formatSize(detailFile.size)} /><VaultFact label="Created" value={formatProductDate(evidenceDetailQuery.data.file.created_at)} /><VaultFact label="Updated" value={formatProductDate(evidenceDetailQuery.data.file.updated_at)} /><VaultFact label="Current version" value={`v${evidenceDetailQuery.data.file.version}`} /></dl></section>
              <section><h3 className="mb-3 text-sm text-foreground">Processing</h3><RecordGrid record={evidenceDetailQuery.data.processing} />{evidenceDetailQuery.data.file.error_message && <p className="mt-3 text-sm text-destructive">{evidenceDetailQuery.data.file.error_message}</p>}</section>
              <EvidenceRecordSection title="Admitted evidence" records={evidenceDetailQuery.data.admitted_facts} empty="No admitted evidence is recorded." />
              <EvidenceRecordSection title="Unresolved evidence" records={evidenceDetailQuery.data.unresolved_evidence} empty="No unresolved evidence remains." />
              <EvidenceRecordSection title="Relationships" records={evidenceDetailQuery.data.document_relationships} empty="No document relationships are recorded." />
              <EvidenceRecordSection title="Deals" records={(detailFile.deal_links ?? []) as unknown as Record<string, unknown>[]} empty="This evidence is not linked to a Deal." />
              <EvidenceRecordSection title="Professional Work uses" records={evidenceDetailQuery.data.professional_work_uses} empty="This evidence is not used in current Work." />
              <EvidenceRecordSection title="Decision uses" records={evidenceDetailQuery.data.decision_uses} empty="This evidence is not used in a Decision." />
              <EvidenceRecordSection title="Versions" records={evidenceDetailQuery.data.versions as unknown as Record<string, unknown>[]} empty="No prior versions are recorded." />
              <section><h3 className="mb-3 text-sm text-foreground">Access</h3><dl className="grid gap-x-8 gap-y-4 border-y border-border py-4 sm:grid-cols-2"><VaultFact label="Workspace" value={currentWorkspace?.name || 'Current workspace'} /><VaultFact label="Restricted" value={detailFile.access_level === 'restricted' ? 'Yes' : 'No'} /><VaultFact label="Confidential" value={detailFile.access_level === 'confidential' ? 'Yes' : 'No'} /><VaultFact label="Permitted users" value={detailFile.allowed_users?.length ? detailFile.allowed_users.join(' · ') : detailFile.access_level === 'workspace' || !detailFile.access_level ? 'All workspace members' : 'Owner and administrators'} /></dl></section>
            </div>}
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

function VaultSearchResults({ query, results, isLoading, error, onOpen }: { query: string; results: VaultSearchResponse['results']; isLoading: boolean; error: Error | null; onOpen: (fileId: string) => void }) {
  if (isLoading) return <p className="mt-10 text-sm text-muted-foreground">Searching Vault evidence…</p>;
  if (error) return <div className="mt-10"><EmptyState title="Vault search could not be completed" description={error.message} /></div>;
  if (results.length === 0) return <div className="mt-10"><EmptyState title={`No evidence matches “${query}”`} description="Try a filename, subject, commercial term, date, or source phrase." /></div>;
  return <section className="mt-8"><div className="mb-4"><h2 className="text-sm text-foreground">Search results</h2><p className="mt-1 text-xs text-muted-foreground">Evidence matching “{query}”. Results open the underlying source.</p></div><div className="divide-y divide-border border-y border-border">{results.map((result) => <article key={result.file_id} className="grid gap-4 py-4 md:grid-cols-[minmax(0,1fr)_auto]"><div><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="text-sm text-foreground">{result.filename}</h3><span className="text-xs text-muted-foreground">{documentKindLabel(result.document_type)}</span></div><p className="mt-1 text-xs text-muted-foreground">{result.folder_path || 'Vault root'}{result.size_bytes ? ` · ${formatSize(result.size_bytes)}` : ''}</p>{result.snippet && <p className="mt-3 text-sm leading-relaxed text-foreground">{result.snippet}</p>}<p className="mt-2 text-xs text-muted-foreground">Why it matched: {result.why_matched}</p>{result.source_location && <p className="mt-1 text-xs text-muted-foreground">Exact source: {recordSummary(result.source_location)}</p>}</div><button type="button" onClick={() => onOpen(result.file_id)} className="ui-control-copy self-start bg-muted px-3 py-2 text-foreground">Open source</button></article>)}</div></section>;
}

function VaultFact({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm text-foreground">{value}</dd></div>; }

function RecordGrid({ record }: { record: Record<string, unknown> }) { return <dl className="divide-y divide-border border-y border-border">{Object.entries(record).map(([key, value]) => <div key={key} className="flex items-start justify-between gap-5 py-2.5"><dt className="text-xs text-muted-foreground">{productFieldLabel(key)}</dt><dd className="max-w-[70%] text-right text-xs text-foreground">{recordValue(value)}</dd></div>)}</dl>; }

function EvidenceRecordSection({ title, records, empty }: { title: string; records: Record<string, unknown>[]; empty: string }) { return <section><h3 className="mb-3 text-sm text-foreground">{title}</h3>{records.length === 0 ? <p className="border-y border-border py-4 text-sm text-muted-foreground">{empty}</p> : <Table><TableHeader><TableRow><TableHead className="h-auto px-3 py-2.5">Record</TableHead></TableRow></TableHeader><TableBody>{records.map((record, index) => <TableRow key={String(record.id ?? record.fact_id ?? record.version_id ?? index)}><TableCell className="px-3 py-3 text-xs text-foreground">{recordSummary(record)}</TableCell></TableRow>)}</TableBody></Table>}</section>; }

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
          className="mt-10 flex min-h-[320px] flex-col items-center justify-center border border-border/40 bg-card px-6 py-16 text-center transition-colors"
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
          <Table className="min-w-[1040px]"><TableHeader><TableRow>{['File', 'Document kind', 'Folder', 'Deal / Property', 'Evidence state', 'Version', 'Owner', 'Access', 'Updated', 'Actions'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>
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
          </TableBody></Table>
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
  const dealLinkCount = file.deal_links?.length ?? 0;
  const indexingStatus = file.indexing_status;
  const reviewIsResolved = !link || ['approved', 'corrected', 'system_validated', 'reviewed']
    .includes(link.review_status);
  const attentionLabel = link?.extraction_status === 'failed'
    ? 'Extraction failed'
    : indexingStatus === 'failed'
      ? 'Indexing failed'
      : indexingStatus === 'unsupported'
        ? 'Search unavailable'
        : link?.extraction_status === 'pending'
          || link?.extraction_status === 'processing'
          || indexingStatus === 'pending'
          || indexingStatus === 'processing'
          ? 'Processing evidence'
          : !reviewIsResolved
            ? 'Review required in Deal Room'
            : null;
  return (
    <TableRow className="group focus-within:bg-accent/40">
      <TableCell className="max-w-72 px-3 py-3"><button type="button" onClick={() => onPreview(file)} className="ui-control-copy flex min-w-0 items-start gap-2 text-left"><FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><span className="min-w-0"><span className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="truncate text-foreground">{file.name}</span>
          {attentionLabel && (
            <span className="uppercase text-amber-700 dark:text-amber-400" role="status">
              {attentionLabel}
            </span>
          )}
        </span><span className="mt-1 block truncate text-xs text-muted-foreground">{file.mime_type.split('/').pop()?.toUpperCase()} · {formatSize(file.size)}</span></span></button></TableCell>
      <TableCell className="px-3 py-3 text-xs">{documentKindLabel(vaultDocumentKind(file))}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{file.folder || metadataText(file, 'folder_path') || 'Vault root'}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{link ? [link.deal_name, link.property_name, dealLinkCount > 1 ? `+${dealLinkCount - 1} more` : null].filter(Boolean).join(' · ') : 'Unassigned'}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{productFieldLabel(vaultEvidenceState(file))}</TableCell>
      <TableCell className="px-3 py-3 text-xs">v{metadataText(file, 'version') || '1'}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{metadataText(file, 'owner_name') || metadataText(file, 'owner_id') || 'Workspace member'}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{productFieldLabel(file.access_level || 'workspace')}</TableCell>
      <TableCell className="px-3 py-3 text-xs">{formatProductDate(file.updated_at)}</TableCell>
      <TableCell className="px-3 py-3"><div className="flex items-center justify-end gap-1">
        <button type="button" onClick={() => onVersions(file)} className="ui-control-copy p-1 text-muted-foreground sm:opacity-0 hover:text-foreground focus:opacity-100 group-hover:opacity-100" aria-label={`Version history for ${file.name}`}><History className="h-3.5 w-3.5" /></button>
        {onAccess && <button type="button" onClick={() => onAccess(file)} className="ui-control-copy p-1 text-muted-foreground sm:opacity-0 hover:text-foreground focus:opacity-100 group-hover:opacity-100" aria-label={`Access settings for ${file.name}`}><Shield className="h-3.5 w-3.5" /></button>}
        <button type="button" onClick={() => onMove(file)} className="ui-control-copy p-1 text-muted-foreground sm:opacity-0 hover:text-foreground focus:opacity-100 group-hover:opacity-100" aria-label={`Move ${file.name}`}>Move</button>
        <button type="button" onClick={() => onDownload(file)} className="ui-control-copy p-1 text-muted-foreground sm:opacity-0 hover:text-foreground focus:opacity-100 group-hover:opacity-100" aria-label={`Download ${file.name}`}><Download className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={() => onDelete(file)} className="ui-control-copy p-1 text-muted-foreground sm:opacity-0 hover:text-destructive focus:opacity-100 group-hover:opacity-100" aria-label={`Move ${file.name} to Trash`}><Trash2 className="h-3.5 w-3.5" /></button>
      </div></TableCell>
    </TableRow>
  );
}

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
      {folders.length > 0 && <Table className="mt-5 min-w-[880px]"><TableHeader><TableRow>{['Folder', 'Retained contents', 'Deleted by', 'Deleted at', 'Scheduled purge', 'Restore'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{folders.map((folder) => <TableRow key={folder.folder_id}><TableCell className="px-3 py-3 text-sm text-foreground"><span className="flex items-center gap-2"><Folder className="h-4 w-4 text-muted-foreground" />{folder.path}</span></TableCell><TableCell className="px-3 py-3 text-xs">{folder.retained_folder_count} folder{folder.retained_folder_count === 1 ? '' : 's'} · {folder.retained_file_count} file{folder.retained_file_count === 1 ? '' : 's'}</TableCell><TableCell className="px-3 py-3 text-xs">{folder.deleted_by || 'Workspace member'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(folder.deleted_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(folder.purge_at)}</TableCell><TableCell className="px-3 py-3"><button type="button" onClick={() => onRestoreFolder(folder)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button></TableCell></TableRow>)}</TableBody></Table>}
      {files.length > 0 && <Table className="mt-5 min-w-[880px]"><TableHeader><TableRow>{['File', 'Original folder', 'Deleted by', 'Deleted at', 'Scheduled purge', 'Restore'].map((label) => <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{files.map((file) => <TableRow key={file.file_id}><TableCell className="px-3 py-3 text-sm text-foreground">{file.filename}</TableCell><TableCell className="px-3 py-3 text-xs">{file.folder || 'Vault root'}</TableCell><TableCell className="px-3 py-3 text-xs">{file.deleted_by || 'Workspace member'}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(file.deleted_at)}</TableCell><TableCell className="px-3 py-3 text-xs">{formatProductDate(file.purge_at)}</TableCell><TableCell className="px-3 py-3"><button type="button" onClick={() => onRestoreFile(file)} className="ui-control-copy secondary-action"><RotateCcw className="h-3.5 w-3.5" />Restore</button></TableCell></TableRow>)}</TableBody></Table>}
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

function metadataHasValues(file: VaultFile, key: string): boolean {
  const value = file.metadata?.[key];
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === 'string' && value.trim().length > 0;
}

function documentKindGroup(kind: typeof DOCUMENT_KINDS[number]): string {
  if (['rent_roll', 'operating_statement', 'operating_metrics', 'unit_mix', 'leasing_report', 'capital_plan'].includes(kind)) return 'Property operations';
  if (['lease', 'lease_amendment', 'lease_proposal', 'heads_of_terms'].includes(kind)) return 'Leasing';
  if (['loan_agreement', 'loan_statement', 'lender_term_sheet', 'borrower_financials', 'default_notice', 'covenant_compliance', 'modification_proposal'].includes(kind)) return 'Debt and credit';
  if (['environmental', 'property_condition', 'title', 'survey', 'zoning_report', 'tax_statement', 'insurance'].includes(kind)) return 'Diligence';
  if (['construction_budget', 'development_programme', 'draw_report'].includes(kind)) return 'Development';
  if (['offering_memorandum', 'purchase_sale_agreement', 'appraisal', 'sale_bids', 'broker_correspondence'].includes(kind)) return 'Transaction';
  return 'Other';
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
