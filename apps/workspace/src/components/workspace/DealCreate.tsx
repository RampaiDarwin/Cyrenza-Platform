import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  Mail,
  Search,
} from 'lucide-react';
import {
  connectionsApi,
  dealIntakeApi,
  vaultApi,
  type ConfiguredConnector,
  type ConnectedSourceItem,
  type ConnectedSourcePage,
  type DealIntakeDetail,
  type DealIntakeFile,
} from '@/lib/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import type { AssetClass, DealType } from '@/lib/api/cre';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  assetClassLabel,
  dealPreparationActivity,
  dealTypeLabel,
  documentKindLabel,
  formatFinancialValue,
  transactionValueLabel,
} from '@/lib/product-language';
import { useAuthStore } from '@/stores';

const DEAL_TYPES: Array<{ value: DealType; label: string }> = [
  { value: 'acquisition', label: 'Acquisition' },
  { value: 'refinance', label: 'Refinance' },
  { value: 'debt_placement', label: 'Debt placement' },
  { value: 'development', label: 'Development' },
  { value: 'lease_transaction', label: 'Lease transaction' },
  { value: 'disposition', label: 'Disposition' },
  { value: 'workout', label: 'Workout' },
  { value: 'asset_review', label: 'Asset review' },
];

const ASSET_CLASSES: Array<{ value: AssetClass; label: string }> = [
  { value: 'office', label: 'Office' },
  { value: 'retail', label: 'Retail' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'logistics', label: 'Logistics' },
  { value: 'multifamily', label: 'Multifamily' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'self_storage', label: 'Self-storage' },
  { value: 'data_center', label: 'Data centre' },
  { value: 'mixed_use', label: 'Mixed-use' },
  { value: 'land', label: 'Land' },
  { value: 'other', label: 'Other' },
];

const DOCUMENT_KINDS = [
  ['offering_memorandum', 'Offering memorandum'],
  ['rent_roll', 'Rent roll'],
  ['operating_statement', 'Operating statement'],
  ['lease', 'Lease'],
  ['lease_amendment', 'Lease amendment'],
  ['tax_statement', 'Tax statement'],
  ['insurance', 'Insurance'],
  ['appraisal', 'Valuation / appraisal'],
  ['environmental', 'Environmental report'],
  ['property_condition', 'Property condition report'],
  ['title', 'Title'],
  ['survey', 'Survey'],
  ['construction_budget', 'Construction budget'],
  ['other', 'Other Deal evidence'],
] as const;

const INTAKE_EVENT_TYPES = [
  'intake_created',
  'file_received',
  'document_classified',
  'attention_required',
  'extraction_started',
  'proposal_ready',
  'attention_resolved',
  'connected_import_started',
  'connected_item_imported',
  'connected_import_completed',
  'connected_import_failed',
  'confirmation_completed',
  'intake_cancelled',
] as const;

const DEAL_SOURCE_PROVIDERS = [
  'google_drive',
  'onedrive',
  'gmail',
  'outlook',
] as const;

const DEAL_SOURCE_LOGOS: Record<typeof DEAL_SOURCE_PROVIDERS[number], string> = {
  google_drive: '/Logos/drive.svg',
  onedrive: '/Logos/microsoft-onedrive.svg',
  gmail: '/Logos/gmail.svg',
  outlook: '/Logos/microsoft-outlook.svg',
};

type Stage = 'source' | 'connected' | 'processing' | 'review' | 'proposal';

type ConnectedRetry = {
  connectorId: string;
  resourceIds: string[];
  idempotencyKey: string;
};

type DealDetails = {
  name: string;
  dealType: DealType;
  propertyName: string;
  assetClass: AssetClass;
  city: string;
  currency: string;
  targetPrice: string;
};

const EMPTY_DETAILS: DealDetails = {
  name: '',
  dealType: 'acquisition',
  propertyName: '',
  assetClass: 'office',
  city: '',
  currency: 'ZAR',
  targetPrice: '',
};

export function DealCreate() {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const intakeKeyRef = useRef<string | null>(null);
  const intakeEventSequenceRef = useRef(0);
  const [stage, setStage] = useState<Stage>('source');
  const [detail, setDetail] = useState<DealIntakeDetail | null>(null);
  const [details, setDetails] = useState<DealDetails>(EMPTY_DETAILS);
  const [activity, setActivity] = useState('');
  const [uploadProgress, setUploadProgress] = useState({ complete: 0, total: 0 });
  const [packageFiles, setPackageFiles] = useState<File[]>([]);
  const [resumeUpload, setResumeUpload] = useState<{ index: number; vaultFileId?: string }>({ index: 0 });
  const [isWorking, setIsWorking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configuredSources, setConfiguredSources] = useState<ConfiguredConnector[]>([]);
  const [selectedConnector, setSelectedConnector] = useState<ConfiguredConnector | null>(null);
  const [sourcePage, setSourcePage] = useState<ConnectedSourcePage | null>(null);
  const [sourceStack, setSourceStack] = useState<Array<{ id: string | null; name: string }>>([]);
  const [selectedResources, setSelectedResources] = useState<Set<string>>(new Set());
  const [sourceQuery, setSourceQuery] = useState('');
  const [sourceLoading, setSourceLoading] = useState(false);
  const [connectedRetry, setConnectedRetry] = useState<ConnectedRetry | null>(null);

  useEffect(() => {
    const input = folderInputRef.current;
    if (input) input.setAttribute('webkitdirectory', '');
  }, []);

  useEffect(() => {
    if (!workspaceId) {
      setConfiguredSources([]);
      return;
    }
    let active = true;
    connectionsApi.listConfigured(workspaceId)
      .then((rows) => {
        if (!active) return;
        setConfiguredSources(rows.filter((row) => (
          row.is_active
          && ['google_drive', 'onedrive', 'gmail', 'outlook'].includes(row.connector_type)
        )));
      })
      .catch(() => {
        if (active) setConfiguredSources([]);
      });
    return () => { active = false; };
  }, [workspaceId]);

  useEffect(() => {
    const intakeId = detail?.intake.intake_id;
    if (!intakeId || typeof window === 'undefined') return;

    const source = new EventSource(
      dealIntakeApi.getEventsUrl(intakeId, intakeEventSequenceRef.current),
    );
    const listeners = INTAKE_EVENT_TYPES.map((eventType) => {
      const listener = (event: MessageEvent<string>) => {
        let payload: Record<string, unknown> = {};
        try {
          payload = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          // The durable intake record remains authoritative if an event payload is malformed.
        }
        const sequence = Number(payload.sequence ?? event.lastEventId);
        if (Number.isFinite(sequence)) {
          if (sequence <= intakeEventSequenceRef.current) return;
          intakeEventSequenceRef.current = sequence;
        }
        setActivity(describeEvent(eventType, payload));
        if (eventType === 'connected_item_imported') {
          setUploadProgress((current) => ({
            ...current,
            complete: current.total
              ? Math.min(current.total, current.complete + 1)
              : current.complete + 1,
          }));
        }
        if (eventType === 'connected_import_completed') {
          setUploadProgress((current) => ({ ...current, complete: current.total }));
          setConnectedRetry(null);
          setIsWorking(false);
          dealIntakeApi.get(intakeId)
            .then((next) => {
              setDetail(next);
              setStage('review');
            })
            .catch((requestError) => {
              setError(errorMessage(requestError, 'The imported Deal evidence could not be refreshed.'));
            });
        }
        if (eventType === 'connected_import_failed') {
          setIsWorking(false);
          setError(
            typeof payload.message === 'string'
              ? payload.message
              : 'The connected evidence could not be imported.',
          );
        }
        if (eventType === 'proposal_ready' || eventType === 'attention_resolved') {
          dealIntakeApi.get(intakeId).then(setDetail).catch(() => undefined);
        }
      };
      source.addEventListener(eventType, listener as EventListener);
      return [eventType, listener] as const;
    });
    source.onerror = () => {
      // Mutations return authoritative state and EventSource reconnects automatically.
    };
    return () => {
      listeners.forEach(([eventType, listener]) => {
        source.removeEventListener(eventType, listener as EventListener);
      });
      source.close();
    };
  }, [detail?.intake.intake_id]);

  const attentionFiles = useMemo(() => (
    detail?.files.filter((file) => file.requires_confirmation) ?? []
  ), [detail?.files]);

  const loadConnectedSource = async (
    connector: ConfiguredConnector,
    options: {
      parentId?: string | null;
      query?: string;
      cursor?: string;
      append?: boolean;
    } = {},
  ) => {
    setSourceLoading(true);
    setError(null);
    try {
      const page = await connectionsApi.browse(connector.id, {
        ...(options.parentId ? { parent_id: options.parentId } : {}),
        ...(options.query?.trim() ? { query: options.query.trim() } : {}),
        ...(options.cursor ? { cursor: options.cursor } : {}),
        limit: 50,
      });
      setSourcePage((current) => (
        options.append && current
          ? { ...page, items: [...current.items, ...page.items] }
          : page
      ));
    } catch (requestError) {
      setError(errorMessage(requestError, 'The connected source could not be opened.'));
    } finally {
      setSourceLoading(false);
    }
  };

  const openConnectedSource = (connector: ConfiguredConnector) => {
    setSelectedConnector(connector);
    setSelectedResources(new Set());
    setSourceQuery('');
    setSourceStack([{ id: null, name: connector.display_name }]);
    setSourcePage(null);
    setStage('connected');
    void loadConnectedSource(connector);
  };

  const openConnectedFolder = (item: ConnectedSourceItem) => {
    if (!selectedConnector) return;
    setSourceQuery('');
    setSourceStack((current) => [...current, { id: item.resource_id, name: item.name }]);
    void loadConnectedSource(selectedConnector, { parentId: item.resource_id });
  };

  const openConnectedBreadcrumb = (index: number) => {
    if (!selectedConnector) return;
    const nextStack = sourceStack.slice(0, index + 1);
    const target = nextStack[nextStack.length - 1];
    setSourceStack(nextStack);
    setSourceQuery('');
    void loadConnectedSource(selectedConnector, { parentId: target?.id });
  };

  const searchConnectedSource = () => {
    if (!selectedConnector) return;
    void loadConnectedSource(selectedConnector, { query: sourceQuery });
  };

  const toggleConnectedResource = (resourceId: string) => {
    setSelectedResources((current) => {
      const next = new Set(current);
      if (next.has(resourceId)) next.delete(resourceId);
      else next.add(resourceId);
      return next;
    });
  };

  const startConnectedImport = async (
    connectorId: string,
    resourceIds: string[],
    idempotencyKey = crypto.randomUUID(),
    existingDetail: DealIntakeDetail | null = detail,
  ) => {
    if (!workspaceId) {
      setError('No workspace is available for this Deal.');
      return;
    }
    if (!resourceIds.length) return;

    setStage('processing');
    setIsWorking(true);
    setError(null);
    setActivity('Importing the selected Deal evidence');
    setUploadProgress({ complete: 0, total: 0 });
    let scheduled = false;
    try {
      if (!intakeKeyRef.current) intakeKeyRef.current = crypto.randomUUID();
      const intake = existingDetail ?? await dealIntakeApi.create({
        workspace_id: workspaceId,
        idempotency_key: intakeKeyRef.current,
        source_type: 'connected_source',
      });
      setDetail(intake);
      const retry = { connectorId, resourceIds, idempotencyKey };
      setConnectedRetry(retry);
      const next = await dealIntakeApi.importConnected(intake.intake.intake_id, {
        connector_id: connectorId,
        resource_ids: resourceIds,
        idempotency_key: idempotencyKey,
      });
      setDetail(next);
      scheduled = true;
    } catch (requestError) {
      setError(errorMessage(requestError, 'The connected evidence could not be imported.'));
    } finally {
      if (!scheduled) setIsWorking(false);
    }
  };

  const importConnectedSelection = () => {
    if (!selectedConnector || selectedResources.size === 0) return;
    void startConnectedImport(selectedConnector.id, Array.from(selectedResources));
  };

  const retryConnectedImport = () => {
    if (!connectedRetry) return;
    void startConnectedImport(
      connectedRetry.connectorId,
      connectedRetry.resourceIds,
      connectedRetry.idempotencyKey,
      detail,
    );
  };

  const processPackage = async (
    files: File[],
    existingDetail?: DealIntakeDetail | null,
    startAt = 0,
    pendingVaultFileId?: string,
  ) => {
    if (!workspaceId) {
      setError('No workspace is available for this Deal.');
      return;
    }
    if (files.length === 0) return;

    setStage('processing');
    setIsWorking(true);
    setError(null);
    setActivity('Receiving the selected Deal evidence');
    setUploadProgress({ complete: startAt, total: files.length });
    let currentIndex = startAt;
    let unattachedVaultFileId = pendingVaultFileId;
    try {
      if (!intakeKeyRef.current) intakeKeyRef.current = crypto.randomUUID();
      let next = existingDetail ?? await dealIntakeApi.create({
        workspace_id: workspaceId,
        idempotency_key: intakeKeyRef.current,
        source_type: 'local',
      });
      setDetail(next);

      for (currentIndex = startAt; currentIndex < files.length; currentIndex += 1) {
        const file = files[currentIndex];
        setActivity(`Receiving ${file.name}`);
        const vaultFileId = unattachedVaultFileId ?? (await vaultApi.uploadFile(file)).file_id;
        unattachedVaultFileId = vaultFileId;
        next = await dealIntakeApi.attachFile(next.intake.intake_id, {
          vault_file_id: vaultFileId,
          source_provider: 'local',
          source_path: file.webkitRelativePath || undefined,
        });
        unattachedVaultFileId = undefined;
        setDetail(next);
        setResumeUpload({ index: currentIndex + 1 });
        setUploadProgress({ complete: currentIndex + 1, total: files.length });
      }

      next = await dealIntakeApi.prepare(next.intake.intake_id, {});
      setDetail(next);
      setStage('review');
    } catch (requestError) {
      setResumeUpload({ index: currentIndex, vaultFileId: unattachedVaultFileId });
      setError(errorMessage(requestError, 'The Deal package could not be prepared.'));
    } finally {
      setIsWorking(false);
    }
  };

  const beginPackage = async (files: File[]) => {
    setPackageFiles(files);
    setConnectedRetry(null);
    setResumeUpload({ index: 0 });
    intakeKeyRef.current = crypto.randomUUID();
    await processPackage(files);
  };

  const retryPackage = () => {
    void processPackage(
      packageFiles,
      detail,
      resumeUpload.index,
      resumeUpload.vaultFileId,
    );
  };

  const cancelPackage = async () => {
    try {
      if (detail && !['completed', 'cancelled'].includes(detail.intake.status)) {
        await dealIntakeApi.cancel(detail.intake.intake_id);
      }
    } catch {
      // The package can still be left safely as a server-side draft.
    }
    setDetail(null);
    setPackageFiles([]);
    setConnectedRetry(null);
    setSelectedConnector(null);
    setSourcePage(null);
    setSourceStack([]);
    setSelectedResources(new Set());
    setResumeUpload({ index: 0 });
    setDetails(EMPTY_DETAILS);
    setActivity('');
    setUploadProgress({ complete: 0, total: 0 });
    intakeKeyRef.current = null;
    setError(null);
    setStage('source');
  };

  const beginManual = async () => {
    if (!workspaceId) {
      setError('No workspace is available for this Deal.');
      return;
    }
    setIsWorking(true);
    setConnectedRetry(null);
    setError(null);
    try {
      const next = await dealIntakeApi.create({
        workspace_id: workspaceId,
        idempotency_key: crypto.randomUUID(),
        source_type: 'manual',
      });
      setDetail(next);
      setStage('review');
    } catch (requestError) {
      setError(errorMessage(requestError, 'Manual Deal creation could not be started.'));
    } finally {
      setIsWorking(false);
    }
  };

  const reviewProposal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detail) return;
    if (attentionFiles.length > 0) {
      setError('Resolve the evidence requiring confirmation before reviewing the Deal.');
      return;
    }
    setIsWorking(true);
    setError(null);
    try {
      const next = await dealIntakeApi.prepare(detail.intake.intake_id, {
        name: details.name.trim(),
        deal_type: details.dealType,
        currency: details.currency.toUpperCase(),
        ...(details.targetPrice ? { target_price: details.targetPrice } : {}),
        property: {
          name: details.propertyName.trim(),
          asset_class: details.assetClass,
          city: details.city.trim() || undefined,
          currency: details.currency.toUpperCase(),
        },
      });
      setDetail(next);
      if (next.intake.status === 'ready') setStage('proposal');
    } catch (requestError) {
      setError(errorMessage(requestError, 'The Deal details could not be prepared.'));
    } finally {
      setIsWorking(false);
    }
  };

  const resolveFile = async (
    file: DealIntakeFile,
    resolution: { document_kind?: string; is_duplicate?: boolean },
  ) => {
    if (!detail) return;
    setIsWorking(true);
    setError(null);
    try {
      const next = await dealIntakeApi.updateFile(
        detail.intake.intake_id,
        file.intake_file_id,
        {
          ...resolution,
          requires_confirmation: false,
          attention_reason: '',
        },
      );
      setDetail(next);
    } catch (requestError) {
      setError(errorMessage(requestError, 'The evidence classification could not be saved.'));
    } finally {
      setIsWorking(false);
    }
  };

  const confirmDeal = async () => {
    if (!detail) return;
    setIsWorking(true);
    setError(null);
    try {
      const result = await dealIntakeApi.confirm(detail.intake.intake_id);
      navigateWorkspace(`/deals/${result.deal_id}?view=brief`);
    } catch (requestError) {
      setError(errorMessage(requestError, 'The Deal could not be created.'));
    } finally {
      setIsWorking(false);
    }
  };

  const acceptFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    void beginPackage(files);
  };

  const acceptDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void beginPackage(Array.from(event.dataTransfer.files));
  };

  return (
    <div className="deal-intake h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        {stage === 'source' && (
          <SourceStep
            isDragging={isDragging}
            isWorking={isWorking}
            onDragEnter={() => setIsDragging(true)}
            onDragLeave={() => setIsDragging(false)}
            onDrop={acceptDrop}
            onBrowseFiles={() => fileInputRef.current?.click()}
            connectedSources={configuredSources}
            onConnectedSource={openConnectedSource}
            onConnectSource={() => navigateWorkspace('/settings/connectors')}
            onManual={() => void beginManual()}
          />
        )}

        {stage === 'connected' && selectedConnector && (
          <ConnectedSourceStep
            connector={selectedConnector}
            page={sourcePage}
            stack={sourceStack}
            query={sourceQuery}
            selected={selectedResources}
            isLoading={sourceLoading}
            onBack={() => setStage('source')}
            onBreadcrumb={openConnectedBreadcrumb}
            onFolder={openConnectedFolder}
            onQuery={setSourceQuery}
            onSearch={searchConnectedSource}
            onToggle={toggleConnectedResource}
            onMore={() => {
              if (sourcePage?.next_cursor) {
                void loadConnectedSource(selectedConnector, {
                  parentId: sourcePage.parent_id,
                  query: sourcePage.query ?? undefined,
                  cursor: sourcePage.next_cursor,
                  append: true,
                });
              }
            }}
            onImport={importConnectedSelection}
          />
        )}

        {stage === 'processing' && (
          <ProcessingStep
            activity={activity}
            complete={uploadProgress.complete}
            total={uploadProgress.total}
            error={error}
            isWorking={isWorking}
            onRetry={connectedRetry ? retryConnectedImport : retryPackage}
            onCancel={() => void cancelPackage()}
          />
        )}

        {stage === 'review' && detail && (
          <ReviewStep
            detail={detail}
            details={details}
            attentionFiles={attentionFiles}
            isWorking={isWorking}
            onDetails={setDetails}
            onResolveFile={resolveFile}
            onBack={() => void cancelPackage()}
            onSubmit={reviewProposal}
          />
        )}

        {stage === 'proposal' && detail && (
          <ProposalStep
            detail={detail}
            isWorking={isWorking}
            onEdit={() => setStage('review')}
            onConfirm={() => void confirmDeal()}
          />
        )}

        {error && stage !== 'processing' && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}

        <input ref={fileInputRef} hidden multiple type="file" onChange={acceptFiles} />
        <input ref={folderInputRef} hidden multiple type="file" onChange={acceptFiles} />
      </div>
      <style jsx global>{`
        .deal-intake .field {
          width: 100%;
          height: 2.25rem;
          border: 1px solid transparent;
          border-radius: 0.375rem;
          background: hsl(var(--muted));
          padding: 0 0.75rem;
          color: hsl(var(--foreground));
          font-family: var(--font-sans);
          font-size: var(--workspace-ui-font-size);
          line-height: var(--workspace-ui-line-height);
          font-weight: var(--workspace-ui-font-weight);
          letter-spacing: var(--workspace-ui-letter-spacing);
          outline: none;
        }
        .deal-intake .field:focus { border-color: hsl(var(--border)); }
        .deal-intake .primary-button,
        .deal-intake .secondary-button {
          display: inline-flex;
          min-height: 2rem;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          border-radius: 0.375rem;
          padding: 0 0.75rem;
          font-family: var(--font-sans);
          font-size: var(--workspace-control-font-size);
          line-height: var(--workspace-control-line-height);
          font-weight: var(--workspace-control-font-weight);
          letter-spacing: var(--workspace-control-letter-spacing);
          transition: background-color 150ms ease, color 150ms ease, opacity 150ms ease;
        }
        .deal-intake .primary-button {
          background: hsl(var(--foreground));
          color: hsl(var(--background));
        }
        .deal-intake .primary-button:hover { opacity: 0.9; }
        .deal-intake .secondary-button {
          background: hsl(var(--muted));
          color: hsl(var(--foreground));
        }
        .deal-intake .secondary-button:hover { background: hsl(var(--accent)); }
        .deal-intake .primary-button:disabled,
        .deal-intake .secondary-button:disabled { opacity: 0.4; }
      `}</style>
    </div>
  );
}

function SourceStep({
  isDragging,
  isWorking,
  onDragEnter,
  onDragLeave,
  onDrop,
  onBrowseFiles,
  connectedSources,
  onConnectedSource,
  onConnectSource,
  onManual,
}: {
  isDragging: boolean;
  isWorking: boolean;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onBrowseFiles: () => void;
  connectedSources: ConfiguredConnector[];
  onConnectedSource: (connector: ConfiguredConnector) => void;
  onConnectSource: (provider: typeof DEAL_SOURCE_PROVIDERS[number]) => void;
  onManual: () => void;
}) {
  return (
    <div>
      <div
        className={`flex min-h-[320px] w-full flex-col items-center justify-center border-2 border-dashed px-6 py-12 text-center transition-[border-color,background-color] duration-150 ${isDragging ? 'border-foreground bg-muted/60' : 'border-muted-foreground/45 bg-muted/20 hover:border-muted-foreground/70 hover:bg-muted/30'}`}
        onDragEnter={(event) => { event.preventDefault(); onDragEnter(); }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) onDragLeave();
        }}
        onDrop={onDrop}
      >
        <h1 className="text-sm font-normal tracking-[-0.025em] text-foreground">
          {isDragging ? 'Release to add the Deal package' : 'Start with a Deal package'}
        </h1>
        <p className="mt-2 max-w-md text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          {isDragging ? 'The selected files will be prepared for review.' : 'Drop an OM, rent roll, email, folder, or complete data room here.'}
        </p>
        <button type="button" onClick={onBrowseFiles} className="ui-control-copy primary-button mt-5">Browse computer</button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={isWorking}
              className="ui-control-copy secondary-button focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              Add from…
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" collisionPadding={24} className="w-52">
            {DEAL_SOURCE_PROVIDERS.map((provider) => {
              const connector = connectedSources.find((item) => item.connector_type === provider);
              return (
                <DropdownMenuItem
                  key={provider}
                  onSelect={() => connector ? onConnectedSource(connector) : onConnectSource(provider)}
                  className="justify-between"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={DEAL_SOURCE_LOGOS[provider]}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span>{sourceProviderLabel(provider)}</span>
                  </span>
                  {!connector && <span className="text-muted-foreground">Connect</span>}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          type="button"
          disabled={isWorking}
          onClick={onManual}
          className="ui-control-copy text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
        >
          Enter manually
        </button>
      </div>
    </div>
  );
}

function ConnectedSourceStep({
  connector,
  page,
  stack,
  query,
  selected,
  isLoading,
  onBack,
  onBreadcrumb,
  onFolder,
  onQuery,
  onSearch,
  onToggle,
  onMore,
  onImport,
}: {
  connector: ConfiguredConnector;
  page: ConnectedSourcePage | null;
  stack: Array<{ id: string | null; name: string }>;
  query: string;
  selected: Set<string>;
  isLoading: boolean;
  onBack: () => void;
  onBreadcrumb: (index: number) => void;
  onFolder: (item: ConnectedSourceItem) => void;
  onQuery: (query: string) => void;
  onSearch: () => void;
  onToggle: (resourceId: string) => void;
  onMore: () => void;
  onImport: () => void;
}) {
  const isMail = ['gmail', 'outlook'].includes(connector.connector_type);
  return (
    <div>
      <button type="button" onClick={onBack} className="ui-control-copy flex items-center gap-1.5  text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Choose another source
      </button>
      <h1 className="mt-6 text-lg font-normal tracking-[-0.025em] text-foreground">
        {sourceProviderLabel(connector.connector_type)}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isMail ? 'Select the email threads that belong to this transaction.' : 'Select files or a complete Deal folder.'}
      </p>

      <form
        className="mt-6 flex gap-2"
        onSubmit={(event) => { event.preventDefault(); onSearch(); }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input
            aria-label={`Search ${sourceProviderLabel(connector.connector_type)}`}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={isMail ? 'Search subject, sender, or Deal name' : 'Search files and folders'}
            className="field pl-9"
          />
        </div>
        <button type="submit" disabled={isLoading || query.trim().length === 1} className="ui-control-copy secondary-button">Search</button>
      </form>

      {!isMail && stack.length > 0 && (
        <nav aria-label="Connected source folder" className="mt-5 flex min-w-0 items-center gap-1 overflow-hidden text-xs text-muted-foreground">
          {stack.map((entry, index) => (
            <span key={`${entry.id ?? 'root'}-${index}`} className="flex min-w-0 items-center gap-1">
              {index > 0 && <ChevronRight className="h-3 w-3 shrink-0" />}
              <button type="button" onClick={() => onBreadcrumb(index)} className="ui-control-copy max-w-40 truncate hover:text-foreground">
                {entry.name}
              </button>
            </span>
          ))}
        </nav>
      )}

      <section className="mt-4 border border-border">
        {isLoading && !page ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">Opening source…</p>
        ) : page?.items.length ? (
          <div className="divide-y divide-border">
            {page.items.map((item) => (
              <div key={item.resource_id} className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${item.name}`}
                  checked={selected.has(item.resource_id)}
                  onChange={() => onToggle(item.resource_id)}
                  className="h-4 w-4 shrink-0 accent-foreground"
                />
                {item.item_type === 'folder'
                  ? <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
                  : item.item_type === 'thread'
                    ? <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                    : <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />}
                <div className="min-w-0 flex-1">
                  {item.is_container ? (
                    <button type="button" onClick={() => onFolder(item)} className="ui-control-copy block max-w-full truncate text-left  text-foreground hover:underline">
                      {item.name}
                    </button>
                  ) : (
                    <p className="truncate text-sm text-foreground">{item.name}</p>
                  )}
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {connectedItemDescription(item)}
                  </p>
                </div>
                {item.is_container && (
                  <button type="button" onClick={() => onFolder(item)} aria-label={`Open ${item.name}`} className="ui-control-copy text-muted-foreground hover:text-foreground">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {page?.query ? 'No matching evidence found.' : 'This location is empty.'}
          </p>
        )}
        {page?.next_cursor && (
          <button type="button" disabled={isLoading} onClick={onMore} className="ui-control-copy w-full border-t border-border px-4 py-3  text-muted-foreground hover:text-foreground">
            {isLoading ? 'Loading…' : 'Load more'}
          </button>
        )}
      </section>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-6">
        <p className="text-sm text-muted-foreground">
          {selected.size} selected
        </p>
        <button type="button" disabled={selected.size === 0 || isLoading} onClick={onImport} className="ui-control-copy primary-button">
          Import Deal evidence
        </button>
      </div>
    </div>
  );
}

function ProcessingStep({
  activity,
  complete,
  total,
  error,
  isWorking,
  onRetry,
  onCancel,
}: {
  activity: string;
  complete: number;
  total: number;
  error: string | null;
  isWorking: boolean;
  onRetry: () => void;
  onCancel: () => void;
}) {
  const progress = total ? Math.round((complete / total) * 100) : 0;
  return (
    <div className="py-16">
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Preparing Deal</p>
      <h1 className="mt-3 text-lg font-normal tracking-[-0.025em] text-foreground">{dealPreparationActivity(activity)}</h1>
      <div className="mt-8 h-1 overflow-hidden bg-muted">
        <div
          className={`h-full bg-foreground transition-[width] duration-300 ${total ? '' : 'animate-pulse'}`}
          style={{ width: total ? `${progress}%` : '38%' }}
        />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {total
          ? `${complete} of ${total} files received`
          : complete
            ? `${complete} file${complete === 1 ? '' : 's'} received`
            : 'Reading the selected source'}
      </p>
      {error && !isWorking && (
        <div className="mt-8 border border-destructive/30 bg-destructive/5 px-4 py-4">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={onRetry} className="ui-control-copy primary-button">Resume preparation</button>
            <button type="button" onClick={onCancel} className="ui-control-copy  text-muted-foreground hover:text-foreground">Cancel Deal creation</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewStep({
  detail,
  details,
  attentionFiles,
  isWorking,
  onDetails,
  onResolveFile,
  onBack,
  onSubmit,
}: {
  detail: DealIntakeDetail;
  details: DealDetails;
  attentionFiles: DealIntakeFile[];
  isWorking: boolean;
  onDetails: (details: DealDetails) => void;
  onResolveFile: (file: DealIntakeFile, resolution: { document_kind?: string; is_duplicate?: boolean }) => void;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const fileCount = detail.intake.document_summary.file_count ?? detail.files.length;
  const isManual = detail.intake.source_type === 'manual';
  return (
    <>
      {isManual && (
        <button
          type="button"
          disabled={isWorking}
          onClick={onBack}
          className="ui-control-copy mb-6 flex items-center gap-1.5 text-muted-foreground hover:text-foreground disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Choose another source
        </button>
      )}
      {!isManual && (
        <>
          <h1 className="text-lg font-normal tracking-[-0.025em] text-foreground">
            Review Deal details
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {`${fileCount ? `${fileCount} document${fileCount === 1 ? '' : 's'} received. ` : ''}Confirm the transaction record Cyrenza will create.`}
          </p>
        </>
      )}

      {attentionFiles.length > 0 && (
        <section className="mt-8 border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm text-foreground">{attentionFiles.length} item{attentionFiles.length === 1 ? '' : 's'} need confirmation</h2>
          </div>
          <div className="divide-y divide-border">
            {attentionFiles.map((file) => (
              <EvidenceAttention key={file.intake_file_id} file={file} disabled={isWorking} onResolve={onResolveFile} />
            ))}
          </div>
        </section>
      )}

      <form onSubmit={onSubmit} className={isManual ? 'space-y-1' : 'mt-8 space-y-1'}>
        <section aria-labelledby="transaction-details-heading" className="space-y-4 border border-border bg-card p-6">
          <h2 id="transaction-details-heading" className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Transaction
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SettingsField label="Deal name" htmlFor="deal-name" className="sm:col-span-2">
            <input
              id="deal-name"
              required
              autoComplete="off"
              value={details.name}
              onChange={(event) => onDetails({ ...details, name: event.target.value })}
              className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-0"
              placeholder="Name this Deal"
            />
            </SettingsField>
            <SettingsField label="Deal type" htmlFor="deal-type">
            <Select value={details.dealType} onValueChange={(value) => onDetails({ ...details, dealType: value as DealType })}>
              <SelectTrigger id="deal-type" className="h-auto w-full rounded-none border-0 border-b border-border bg-transparent px-0 py-2 shadow-none focus:border-foreground focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                {DEAL_TYPES.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
              </SelectContent>
            </Select>
            </SettingsField>
            <SettingsField label="Currency" htmlFor="deal-currency">
            <input
              id="deal-currency"
              required
              minLength={3}
              maxLength={3}
              value={details.currency}
              onChange={(event) => onDetails({ ...details, currency: event.target.value.toUpperCase() })}
              className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal uppercase tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-0"
              placeholder="ZAR"
            />
            </SettingsField>
            <SettingsField label="Target amount" htmlFor="deal-target" className="sm:col-span-2">
            <input
              id="deal-target"
              min="0"
              step="any"
              inputMode="decimal"
              type="number"
              value={details.targetPrice}
              onChange={(event) => onDetails({ ...details, targetPrice: event.target.value })}
              className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-0"
              placeholder="Amount"
            />
            </SettingsField>
          </div>
        </section>

        <section aria-labelledby="property-details-heading" className="space-y-4 border border-border bg-card p-6">
          <h2 id="property-details-heading" className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Property
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SettingsField label="Property name" htmlFor="property-name" className="sm:col-span-2">
            <input
              id="property-name"
              required
              autoComplete="off"
              value={details.propertyName}
              onChange={(event) => onDetails({ ...details, propertyName: event.target.value })}
              className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-0"
              placeholder="Property name"
            />
            </SettingsField>
            <SettingsField label="Asset class" htmlFor="asset-class">
            <Select value={details.assetClass} onValueChange={(value) => onDetails({ ...details, assetClass: value as AssetClass })}>
              <SelectTrigger id="asset-class" className="h-auto w-full rounded-none border-0 border-b border-border bg-transparent px-0 py-2 shadow-none focus:border-foreground focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                {ASSET_CLASSES.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
              </SelectContent>
            </Select>
            </SettingsField>
            <SettingsField label="City or market" htmlFor="property-market">
            <input
              id="property-market"
              autoComplete="address-level2"
              value={details.city}
              onChange={(event) => onDetails({ ...details, city: event.target.value })}
              className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-0"
              placeholder="City or market"
            />
            </SettingsField>
          </div>
          <div className="flex justify-end pt-2">
            <button disabled={isWorking || attentionFiles.length > 0} type="submit" className="ui-control-copy rounded-md bg-foreground px-4 py-2 text-background hover:bg-foreground/90 disabled:opacity-40">
              {isWorking ? 'Preparing…' : isManual ? 'Continue' : 'Review Deal'}
            </button>
          </div>
        </section>
      </form>
    </>
  );
}

function EvidenceAttention({
  file,
  disabled,
  onResolve,
}: {
  file: DealIntakeFile;
  disabled: boolean;
  onResolve: (file: DealIntakeFile, resolution: { document_kind?: string; is_duplicate?: boolean }) => void;
}) {
  const [kind, setKind] = useState(file.document_kind ?? 'other');
  return (
    <div className="px-4 py-4">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-foreground">{file.filename}</p>
          <p className="mt-1 text-xs text-muted-foreground">{file.attention_reason}</p>
          {file.is_duplicate ? (
            <div className="mt-3 flex gap-3">
              <button disabled={disabled} type="button" onClick={() => onResolve(file, { is_duplicate: true })} className="ui-control-copy secondary-button">Ignore duplicate</button>
              <button disabled={disabled} type="button" onClick={() => onResolve(file, { is_duplicate: false })} className="ui-control-copy  text-muted-foreground hover:text-foreground">Keep both</button>
            </div>
          ) : (
            <div className="mt-3 flex gap-2">
              <select value={kind} onChange={(event) => setKind(event.target.value)} className="field max-w-xs">
                {DOCUMENT_KINDS.map(([value]) => <option key={value} value={value}>{documentKindLabel(value)}</option>)}
              </select>
              <button disabled={disabled} type="button" onClick={() => onResolve(file, { document_kind: kind })} className="ui-control-copy secondary-button">Confirm</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProposalStep({
  detail,
  isWorking,
  onEdit,
  onConfirm,
}: {
  detail: DealIntakeDetail;
  isWorking: boolean;
  onEdit: () => void;
  onConfirm: () => void;
}) {
  const proposal = detail.intake.proposal;
  const property = proposal.property;
  const fileCount = detail.intake.document_summary.file_count ?? detail.files.length;
  return (
    <div className="py-8">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-4 w-4" /></div>
      <h1 className="mt-5 text-lg font-normal tracking-[-0.025em] text-foreground">{proposal.name ?? 'New Deal'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {assetClassLabel(property?.asset_class ?? '')}{property?.city ? ` · ${property.city}` : ''}
      </p>

      <dl className="mt-8 grid gap-5 border-y border-border py-6 sm:grid-cols-3">
        <SummaryFact label="Deal type" value={dealTypeLabel(proposal.deal_type ?? '')} />
        <SummaryFact label={transactionValueLabel(proposal.deal_type ?? '')} value={formatFinancialValue(proposal.target_price, proposal.currency ?? 'ZAR')} />
        <SummaryFact label="Evidence" value={`${fileCount} document${fileCount === 1 ? '' : 's'}`} />
      </dl>

      <div className="mt-8 flex justify-end gap-3">
        <button disabled={isWorking} type="button" onClick={onEdit} className="ui-control-copy secondary-button">Edit details</button>
        <button disabled={isWorking} type="button" onClick={onConfirm} className="ui-control-copy primary-button disabled:opacity-40">{isWorking ? 'Creating…' : 'Create Deal'}</button>
      </div>
    </div>
  );
}

function SettingsField({
  label,
  htmlFor,
  className = '',
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

function SummaryFact({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm text-foreground">{value}</dd></div>;
}

function sourceProviderLabel(provider: string): string {
  return {
    google_drive: 'Google Drive',
    onedrive: 'OneDrive',
    gmail: 'Gmail',
    outlook: 'Outlook',
  }[provider] ?? provider.replaceAll('_', ' ');
}

function connectedItemDescription(item: ConnectedSourceItem): string {
  const sender = typeof item.metadata?.from === 'string' ? item.metadata.from : '';
  const parts = [
    sender,
    item.item_type === 'folder' ? 'Folder' : '',
    item.size_bytes ? formatFileSize(item.size_bytes) : '',
    item.modified_at || '',
  ].filter(Boolean);
  return parts.join(' · ') || (item.item_type === 'thread' ? 'Email thread' : 'Deal evidence');
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function describeEvent(eventType: typeof INTAKE_EVENT_TYPES[number], payload: Record<string, unknown>): string {
  const filename = typeof payload.filename === 'string' ? payload.filename : '';
  switch (eventType) {
    case 'intake_created': return 'Preparing Deal';
    case 'file_received': return filename ? `${filename} received` : 'File received';
    case 'document_classified': return filename ? `${filename} classified` : 'Document classified';
    case 'attention_required': return filename ? `${filename} needs confirmation` : 'Evidence needs confirmation';
    case 'extraction_started': return 'Preparing Deal details';
    case 'proposal_ready': return 'Deal details are ready to review';
    case 'attention_resolved': return 'Evidence confirmation saved';
    case 'connected_import_started': return 'Importing selected Deal evidence';
    case 'connected_item_imported': return filename ? `${filename} imported` : 'Connected evidence imported';
    case 'connected_import_completed': return 'Connected Deal evidence is ready';
    case 'connected_import_failed': return 'Connected evidence import needs attention';
    case 'confirmation_completed': return 'Deal created';
    case 'intake_cancelled': return 'Deal creation cancelled';
  }
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
