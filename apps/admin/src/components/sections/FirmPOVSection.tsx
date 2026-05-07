'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Check, X, Pencil, RefreshCw } from 'lucide-react';
import { SectionShell } from '@/components/ui/SectionShell';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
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
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { firmPovService } from '@/services';
import type { FirmPOV, POVStatus } from '@/types/pov';
import { cn } from '@/lib/utils';

type TabValue = POVStatus;

interface RejectFormValues {
  reason: string;
}

interface EditFormValues {
  title: string;
  category: string;
  summary: string;
  rationale: string;
  tags: string;
}

interface SupersedeFormValues {
  replacement_pov_id: string;
  reason: string;
}

const STATUS_VARIANT: Record<POVStatus, 'success' | 'warning' | 'muted'> = {
  draft: 'warning',
  live: 'success',
  superseded: 'muted',
};

function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function FirmPOVSection() {
  const [povs, setPovs] = useState<FirmPOV[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabValue>('draft');
  const [acting, setActing] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<FirmPOV | null>(null);
  const [rejectTarget, setRejectTarget] = useState<FirmPOV | null>(null);
  const [supersedeTarget, setSupersedeTarget] = useState<FirmPOV | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await firmPovService.list();
      setPovs(res.povs ?? []);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleApprove(pov: FirmPOV) {
    setActing(pov.pov_id);
    try {
      const updated = await firmPovService.approve(pov.pov_id);
      setPovs((prev) => prev.map((p) => (p.pov_id === pov.pov_id ? updated : p)));
    } catch {
      // handle
    } finally {
      setActing(null);
    }
  }

  async function handleReject(pov: FirmPOV, reason: string) {
    setActing(pov.pov_id);
    try {
      const updated = await firmPovService.reject(pov.pov_id, { reason });
      setPovs((prev) => prev.map((p) => (p.pov_id === pov.pov_id ? updated : p)));
      setRejectTarget(null);
    } catch {
      // handle
    } finally {
      setActing(null);
    }
  }

  async function handleEdit(pov: FirmPOV, values: EditFormValues) {
    setActing(pov.pov_id);
    try {
      const updated = await firmPovService.update(pov.pov_id, {
        title: values.title,
        category: values.category,
        summary: values.summary,
        rationale: values.rationale,
        tags: values.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setPovs((prev) => prev.map((p) => (p.pov_id === pov.pov_id ? updated : p)));
      setEditTarget(null);
    } catch {
      // handle
    } finally {
      setActing(null);
    }
  }

  async function handleSupersede(pov: FirmPOV, values: SupersedeFormValues) {
    setActing(pov.pov_id);
    try {
      const updated = await firmPovService.supersede(pov.pov_id, {
        replacement_pov_id: values.replacement_pov_id,
        reason: values.reason || undefined,
      });
      setPovs((prev) => prev.map((p) => (p.pov_id === pov.pov_id ? updated : p)));
      setSupersedeTarget(null);
    } catch {
      // handle
    } finally {
      setActing(null);
    }
  }

  const rows = povs.filter((p) => p.status === activeTab);
  const counts: Record<POVStatus, number> = {
    draft: povs.filter((p) => p.status === 'draft').length,
    live: povs.filter((p) => p.status === 'live').length,
    superseded: povs.filter((p) => p.status === 'superseded').length,
  };

  return (
    <SectionShell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-normal tracking-tighter text-foreground">
            Firm POV Review
          </h1>
          <p className="text-sm text-muted-foreground tracking-tighter mt-0.5">
            Review, approve, and supersede firm points of view
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
        <TabsList>
          <TabsTrigger value="draft">
            Draft
            <span className="ml-2 text-xs text-muted-foreground tabular-nums">
              {counts.draft}
            </span>
          </TabsTrigger>
          <TabsTrigger value="live">
            Live
            <span className="ml-2 text-xs text-muted-foreground tabular-nums">
              {counts.live}
            </span>
          </TabsTrigger>
          <TabsTrigger value="superseded">
            Superseded
            <span className="ml-2 text-xs text-muted-foreground tabular-nums">
              {counts.superseded}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="draft">
          <POVTable
            loading={loading}
            rows={rows}
            acting={acting}
            emptyMessage="No drafts awaiting review"
            renderActions={(pov) => (
              <div className="flex items-center gap-1">
                <IconButton
                  title="Approve"
                  disabled={acting === pov.pov_id}
                  onClick={() => handleApprove(pov)}
                >
                  <Check className="w-3.5 h-3.5" />
                </IconButton>
                <IconButton
                  title="Reject with reason"
                  disabled={acting === pov.pov_id}
                  onClick={() => setRejectTarget(pov)}
                >
                  <X className="w-3.5 h-3.5" />
                </IconButton>
                <IconButton
                  title="Edit"
                  disabled={acting === pov.pov_id}
                  onClick={() => setEditTarget(pov)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </IconButton>
              </div>
            )}
          />
        </TabsContent>

        <TabsContent value="live">
          <POVTable
            loading={loading}
            rows={rows}
            acting={acting}
            emptyMessage="No live POVs"
            renderActions={(pov) => (
              <div className="flex items-center gap-1">
                <IconButton
                  title="Supersede"
                  disabled={acting === pov.pov_id}
                  onClick={() => setSupersedeTarget(pov)}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </IconButton>
              </div>
            )}
          />
        </TabsContent>

        <TabsContent value="superseded">
          <POVTable
            loading={loading}
            rows={rows}
            acting={acting}
            emptyMessage="No superseded POVs"
          />
        </TabsContent>
      </Tabs>

      <RejectDialog
        pov={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onSubmit={handleReject}
        submitting={!!rejectTarget && acting === rejectTarget.pov_id}
      />
      <EditDialog
        pov={editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEdit}
        submitting={!!editTarget && acting === editTarget.pov_id}
      />
      <SupersedeDialog
        pov={supersedeTarget}
        onClose={() => setSupersedeTarget(null)}
        onSubmit={handleSupersede}
        submitting={!!supersedeTarget && acting === supersedeTarget.pov_id}
      />
    </SectionShell>
  );
}

// ─── Table ──────────────────────────────────────────────────────────

function POVTable({
  loading,
  rows,
  acting: _acting,
  emptyMessage,
  renderActions,
}: {
  loading: boolean;
  rows: FirmPOV[];
  acting: string | null;
  emptyMessage: string;
  renderActions?: (pov: FirmPOV) => React.ReactNode;
}) {
  return (
    <DataTable
      loading={loading}
      emptyMessage={emptyMessage}
      columns={[
        { key: 'title', label: 'Title' },
        {
          key: 'category',
          label: 'Category',
          className: 'hidden md:table-cell',
          render: (p: FirmPOV) => (
            <span className="text-xs text-muted-foreground tracking-tighter">
              {p.category}
            </span>
          ),
        },
        {
          key: 'author_name',
          label: 'Author',
          className: 'hidden lg:table-cell',
          render: (p: FirmPOV) => (
            <span className="text-xs text-muted-foreground tracking-tighter">
              {p.author_name}
            </span>
          ),
        },
        {
          key: 'version',
          label: 'Ver.',
          className: 'hidden lg:table-cell w-16',
          render: (p: FirmPOV) => (
            <span className="text-xs tabular-nums text-muted-foreground">
              v{p.version}
            </span>
          ),
        },
        {
          key: 'updated_at',
          label: 'Updated',
          className: 'hidden xl:table-cell',
          render: (p: FirmPOV) => (
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatDate(p.updated_at)}
            </span>
          ),
        },
        {
          key: 'status',
          label: 'Status',
          render: (p: FirmPOV) => (
            <StatusBadge
              label={p.status}
              variant={STATUS_VARIANT[p.status]}
            />
          ),
        },
        ...(renderActions
          ? [
              {
                key: '_actions',
                label: '',
                className: 'w-32',
                render: renderActions,
              },
            ]
          : []),
      ]}
      data={rows}
    />
  );
}

// ─── IconButton helper ──────────────────────────────────────────────

function IconButton({
  children,
  title,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center w-7 h-7 rounded-md border border-border text-muted-foreground transition-colors',
        'hover:bg-accent hover:text-foreground',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
    >
      {children}
    </button>
  );
}

// ─── Reject Dialog ──────────────────────────────────────────────────

function RejectDialog({
  pov,
  onClose,
  onSubmit,
  submitting,
}: {
  pov: FirmPOV | null;
  onClose: () => void;
  onSubmit: (pov: FirmPOV, reason: string) => void | Promise<void>;
  submitting: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectFormValues>({
    defaultValues: { reason: '' },
  });

  useEffect(() => {
    if (pov) reset({ reason: '' });
  }, [pov, reset]);

  if (!pov) return null;

  return (
    <Modal open={!!pov} onOpenChange={(o) => !o && onClose()}>
      <ModalContent size="md">
        <ModalHeader>
          <ModalTitle>Reject draft POV</ModalTitle>
          <ModalDescription>
            Provide a reason — the author will see this when revising.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <form
            id="reject-form"
            onSubmit={handleSubmit((v) => onSubmit(pov, v.reason))}
            className="flex flex-col gap-4"
          >
            <FormField
              label={pov.title}
              hint="Reviewing for rejection"
            >
              <div className="rounded-md border border-border bg-muted/30 p-3 text-xs tracking-tighter text-muted-foreground">
                {pov.summary}
              </div>
            </FormField>
            <FormField
              label="Rejection reason"
              htmlFor="reason"
              required
              error={errors.reason?.message}
            >
              <Textarea
                id="reason"
                placeholder="Why is this POV being rejected?"
                invalid={!!errors.reason}
                {...register('reason', {
                  required: 'Reason is required',
                  minLength: { value: 6, message: 'At least 6 characters' },
                })}
              />
            </FormField>
          </form>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              className="h-9 px-4 text-sm tracking-tighter rounded-md border border-border hover:bg-accent"
              disabled={submitting}
            >
              Cancel
            </button>
          </ModalClose>
          <button
            type="submit"
            form="reject-form"
            disabled={submitting}
            className={cn(
              'h-9 px-4 text-sm tracking-tighter rounded-md bg-destructive text-destructive-foreground hover:opacity-90',
              submitting && 'opacity-50 cursor-not-allowed',
            )}
          >
            {submitting ? 'Rejecting…' : 'Reject'}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// ─── Edit Dialog ────────────────────────────────────────────────────

function EditDialog({
  pov,
  onClose,
  onSubmit,
  submitting,
}: {
  pov: FirmPOV | null;
  onClose: () => void;
  onSubmit: (pov: FirmPOV, values: EditFormValues) => void | Promise<void>;
  submitting: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditFormValues>();

  useEffect(() => {
    if (pov) {
      reset({
        title: pov.title,
        category: pov.category,
        summary: pov.summary,
        rationale: pov.rationale,
        tags: (pov.tags ?? []).join(', '),
      });
    }
  }, [pov, reset]);

  if (!pov) return null;

  return (
    <Modal open={!!pov} onOpenChange={(o) => !o && onClose()}>
      <ModalContent size="lg">
        <ModalHeader>
          <ModalTitle>Edit draft POV</ModalTitle>
          <ModalDescription>
            Inline edits to title, category, summary, rationale, and tags.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <form
            id="edit-form"
            onSubmit={handleSubmit((v) => onSubmit(pov, v))}
            className="flex flex-col gap-4"
          >
            <FormField label="Title" htmlFor="title" required error={errors.title?.message}>
              <Input
                id="title"
                invalid={!!errors.title}
                {...register('title', { required: 'Title is required' })}
              />
            </FormField>
            <FormField label="Category" htmlFor="category" required error={errors.category?.message}>
              <Input
                id="category"
                invalid={!!errors.category}
                {...register('category', { required: 'Category is required' })}
              />
            </FormField>
            <FormField label="Summary" htmlFor="summary" required error={errors.summary?.message}>
              <Textarea
                id="summary"
                invalid={!!errors.summary}
                {...register('summary', { required: 'Summary is required' })}
              />
            </FormField>
            <FormField label="Rationale" htmlFor="rationale" error={errors.rationale?.message}>
              <Textarea id="rationale" {...register('rationale')} />
            </FormField>
            <FormField
              label="Tags"
              htmlFor="tags"
              hint="Comma-separated (e.g. credit, macro, rates)"
            >
              <Input id="tags" {...register('tags')} />
            </FormField>
          </form>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              className="h-9 px-4 text-sm tracking-tighter rounded-md border border-border hover:bg-accent"
              disabled={submitting}
            >
              Cancel
            </button>
          </ModalClose>
          <button
            type="submit"
            form="edit-form"
            disabled={submitting}
            className={cn(
              'h-9 px-4 text-sm tracking-tighter rounded-md bg-foreground text-background hover:opacity-90',
              submitting && 'opacity-50 cursor-not-allowed',
            )}
          >
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// ─── Supersede Dialog ───────────────────────────────────────────────

function SupersedeDialog({
  pov,
  onClose,
  onSubmit,
  submitting,
}: {
  pov: FirmPOV | null;
  onClose: () => void;
  onSubmit: (pov: FirmPOV, values: SupersedeFormValues) => void | Promise<void>;
  submitting: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupersedeFormValues>({
    defaultValues: { replacement_pov_id: '', reason: '' },
  });

  useEffect(() => {
    if (pov) reset({ replacement_pov_id: '', reason: '' });
  }, [pov, reset]);

  if (!pov) return null;

  return (
    <Modal open={!!pov} onOpenChange={(o) => !o && onClose()}>
      <ModalContent size="md">
        <ModalHeader>
          <ModalTitle>Supersede live POV</ModalTitle>
          <ModalDescription>
            Mark this POV as superseded by a newer revision.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <form
            id="supersede-form"
            onSubmit={handleSubmit((v) => onSubmit(pov, v))}
            className="flex flex-col gap-4"
          >
            <FormField label={pov.title}>
              <div className="rounded-md border border-border bg-muted/30 p-3 text-xs tracking-tighter text-muted-foreground">
                {pov.summary}
              </div>
            </FormField>
            <FormField
              label="Replacement POV ID"
              htmlFor="replacement_pov_id"
              required
              hint="The pov_id of the new approved POV"
              error={errors.replacement_pov_id?.message}
            >
              <Input
                id="replacement_pov_id"
                placeholder="pov_…"
                invalid={!!errors.replacement_pov_id}
                {...register('replacement_pov_id', {
                  required: 'Replacement ID is required',
                })}
              />
            </FormField>
            <FormField label="Reason (optional)" htmlFor="reason">
              <Textarea id="reason" {...register('reason')} />
            </FormField>
          </form>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              className="h-9 px-4 text-sm tracking-tighter rounded-md border border-border hover:bg-accent"
              disabled={submitting}
            >
              Cancel
            </button>
          </ModalClose>
          <button
            type="submit"
            form="supersede-form"
            disabled={submitting}
            className={cn(
              'h-9 px-4 text-sm tracking-tighter rounded-md bg-foreground text-background hover:opacity-90',
              submitting && 'opacity-50 cursor-not-allowed',
            )}
          >
            {submitting ? 'Superseding…' : 'Supersede'}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

