'use client';

import { useEffect, useState } from 'react';
import { useForm, type UseFormRegister } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
  ModalClose,
} from '@/components/ui/Modal';
import { FormField, Input, Select } from '@/components/ui/FormField';
import { connectorsService } from '@/services';
import type {
  Connector,
  ConnectorCredentials,
  ConnectorStatus,
  ConnectorType,
} from '@/types/connectors';
import { cn } from '@/lib/utils';

const CONNECTOR_LABEL: Record<ConnectorType, string> = {
  'runtime:capiq': 'S&P Capital IQ',
  'runtime:westlaw': 'Westlaw',
  'runtime:costar': 'CoStar',
};

const STATUS_VARIANT: Record<ConnectorStatus, 'success' | 'warning' | 'error'> = {
  active: 'success',
  error: 'error',
  disabled: 'warning',
};

function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface AddFormValues {
  type: ConnectorType;
  client_id: string;
  client_secret: string;
  api_key: string;
}

export function ConnectorsSection() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await connectorsService.list();
      setConnectors(res.items ?? []);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to load connectors',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(credentials: ConnectorCredentials) {
    setErrorBanner(null);
    try {
      const created = await connectorsService.add({ credentials });
      setConnectors((prev) => [created, ...prev]);
      setAdding(false);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to add connector',
      );
    }
  }

  async function handleRemove(connector: Connector) {
    setRemoving(connector.connector_id);
    try {
      await connectorsService.remove(connector.connector_id);
      setConnectors((prev) =>
        prev.filter((c) => c.connector_id !== connector.connector_id),
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to remove connector',
      );
    } finally {
      setRemoving(null);
    }
  }

  return (
    <SectionShell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-normal tracking-tighter text-foreground">
            Runtime Connectors
          </h1>
          <p className="text-sm text-muted-foreground tracking-tighter mt-0.5">
            S&amp;P Capital IQ, Westlaw, and CoStar integrations. Secrets are
            masked — never stored or returned in plaintext.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3 text-sm tracking-tighter rounded-md bg-foreground text-background hover:opacity-90"
        >
          <Plus className="w-3.5 h-3.5" />
          Add connector
        </button>
      </div>

      {errorBanner && (
        <div className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs tracking-tighter text-destructive">
          {errorBanner}
        </div>
      )}

      <DataTable
        loading={loading}
        emptyMessage="No connectors configured yet"
        columns={[
          {
            key: 'type',
            label: 'Source',
            render: (c: Connector) => (
              <span className="text-sm tracking-tighter text-foreground">
                {CONNECTOR_LABEL[c.type] ?? c.type}
              </span>
            ),
          },
          {
            key: 'masked_secret',
            label: 'Credential',
            render: (c: Connector) => (
              <span className="font-mono text-xs tracking-tighter text-muted-foreground">
                {c.masked_secret}
              </span>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (c: Connector) => (
              <StatusBadge
                label={c.status}
                variant={STATUS_VARIANT[c.status]}
              />
            ),
          },
          {
            key: 'last_sync_at',
            label: 'Last sync',
            className: 'hidden md:table-cell',
            render: (c: Connector) => (
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatDate(c.last_sync_at)}
              </span>
            ),
          },
          {
            key: 'created_at',
            label: 'Created',
            className: 'hidden lg:table-cell',
            render: (c: Connector) => (
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatDate(c.created_at)}
              </span>
            ),
          },
          {
            key: '_actions',
            label: '',
            className: 'w-10',
            render: (c: Connector) => (
              <button
                type="button"
                title="Remove connector"
                disabled={removing === c.connector_id}
                onClick={() => handleRemove(c)}
                className={cn(
                  'inline-flex items-center justify-center w-7 h-7 rounded-md border border-border text-muted-foreground transition-colors',
                  'hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40',
                  removing === c.connector_id && 'opacity-50 cursor-not-allowed',
                )}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            ),
          },
        ]}
        data={connectors}
      />

      <AddConnectorDialog
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={handleAdd}
      />
    </SectionShell>
  );
}

// ─── Add Connector Dialog ───────────────────────────────────────────

function AddConnectorDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (credentials: ConnectorCredentials) => void | Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddFormValues>({
    defaultValues: {
      type: 'runtime:capiq',
      client_id: '',
      client_secret: '',
      api_key: '',
    },
  });

  const type = watch('type');

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  const submit = handleSubmit(async (v) => {
    let credentials: ConnectorCredentials;
    switch (v.type) {
      case 'runtime:capiq':
        credentials = {
          type: 'runtime:capiq',
          client_id: v.client_id,
          client_secret: v.client_secret,
        };
        break;
      case 'runtime:westlaw':
        credentials = {
          type: 'runtime:westlaw',
          api_key: v.api_key,
          client_id: v.client_id || undefined,
        };
        break;
      case 'runtime:costar':
        credentials = { type: 'runtime:costar', api_key: v.api_key };
        break;
    }
    await onSubmit(credentials);
  });

  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()}>
      <ModalContent size="md">
        <ModalHeader>
          <ModalTitle>Add runtime connector</ModalTitle>
          <ModalDescription>
            Credentials are stored encrypted server-side. Only a short masked
            preview (last 4 chars) is ever returned.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <form
            id="connector-form"
            onSubmit={submit}
            className="flex flex-col gap-4"
          >
            <FormField label="Source" htmlFor="type" required>
              <Select id="type" {...register('type', { required: true })}>
                <option value="runtime:capiq">S&amp;P Capital IQ</option>
                <option value="runtime:westlaw">Westlaw</option>
                <option value="runtime:costar">CoStar</option>
              </Select>
            </FormField>

            {type === 'runtime:capiq' && (
              <CapIQFields register={register} errors={errors} />
            )}
            {type === 'runtime:westlaw' && (
              <WestlawFields register={register} errors={errors} />
            )}
            {type === 'runtime:costar' && (
              <CoStarFields register={register} errors={errors} />
            )}
          </form>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              disabled={isSubmitting}
              className="h-9 px-4 text-sm tracking-tighter rounded-md border border-border hover:bg-accent"
            >
              Cancel
            </button>
          </ModalClose>
          <button
            type="submit"
            form="connector-form"
            disabled={isSubmitting}
            className={cn(
              'h-9 px-4 text-sm tracking-tighter rounded-md bg-foreground text-background hover:opacity-90',
              isSubmitting && 'opacity-50 cursor-not-allowed',
            )}
          >
            {isSubmitting ? 'Adding…' : 'Add connector'}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// ─── Per-type credential fields ─────────────────────────────────────

type FieldProps = {
  register: UseFormRegister<AddFormValues>;
  errors: ReturnType<typeof useForm<AddFormValues>>['formState']['errors'];
};

function CapIQFields({ register, errors }: FieldProps) {
  return (
    <>
      <FormField
        label="Client ID"
        htmlFor="capiq-client-id"
        required
        error={errors.client_id?.message}
      >
        <Input
          id="capiq-client-id"
          autoComplete="off"
          invalid={!!errors.client_id}
          {...register('client_id', { required: 'Client ID is required' })}
        />
      </FormField>
      <FormField
        label="Client Secret"
        htmlFor="capiq-client-secret"
        required
        error={errors.client_secret?.message}
      >
        <Input
          id="capiq-client-secret"
          type="password"
          autoComplete="new-password"
          invalid={!!errors.client_secret}
          {...register('client_secret', {
            required: 'Client Secret is required',
          })}
        />
      </FormField>
    </>
  );
}

function WestlawFields({ register, errors }: FieldProps) {
  return (
    <>
      <FormField
        label="API Key"
        htmlFor="westlaw-api-key"
        required
        error={errors.api_key?.message}
      >
        <Input
          id="westlaw-api-key"
          type="password"
          autoComplete="new-password"
          invalid={!!errors.api_key}
          {...register('api_key', { required: 'API Key is required' })}
        />
      </FormField>
      <FormField
        label="Client ID"
        htmlFor="westlaw-client-id"
        hint="Optional — only required for enterprise Westlaw accounts"
      >
        <Input
          id="westlaw-client-id"
          autoComplete="off"
          {...register('client_id')}
        />
      </FormField>
    </>
  );
}

function CoStarFields({ register, errors }: FieldProps) {
  return (
    <FormField
      label="API Key"
      htmlFor="costar-api-key"
      required
      error={errors.api_key?.message}
    >
      <Input
        id="costar-api-key"
        type="password"
        autoComplete="new-password"
        invalid={!!errors.api_key}
        {...register('api_key', { required: 'API Key is required' })}
      />
    </FormField>
  );
}
