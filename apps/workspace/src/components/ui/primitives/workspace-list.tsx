import type { ReactNode } from 'react';
import { PencilSimple } from '@phosphor-icons/react';
import { Button } from './button';
import { WorkspaceCard } from '@/components/ui/data-display/card';
import { cn } from '@/lib/utils';

export function WorkspaceListCard({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <WorkspaceCard role="region" aria-label={label} className={cn('workspace-list-card w-full', className)}>{children}</WorkspaceCard>;
}

export function WorkspaceListRow({ title, detail, action, section = false }: { title: ReactNode; detail?: ReactNode; action?: ReactNode; section?: boolean }) {
  return <div className={cn('workspace-list-row', (section || !detail) && 'workspace-list-row--section')}>
    <div className="workspace-list-label min-w-0 text-sm">{title}</div>
    {detail && <div className="workspace-list-value min-w-0 text-sm leading-6 break-words">{detail}</div>}
    {action && <div className="workspace-list-action">{action}</div>}
  </div>;
}

export function WorkspacePersonRow({ name, email, role, status, action }: {
  name: string; email?: string; role: string; status: string; action?: ReactNode;
}) {
  return <div className="workspace-person-row">
    <div className="workspace-person-identity min-w-0">
      <p className="text-sm text-foreground break-words">{name}</p>
      {email && <p className="mt-2 text-sm text-muted-foreground break-words">{email}</p>}
    </div>
    <dl className="workspace-person-details">
      <div><dt className="text-xs text-muted-foreground">Role</dt><dd className="mt-1.5 text-sm text-foreground">{role}</dd></div>
      <div><dt className="text-xs text-muted-foreground">Access</dt><dd className="mt-1.5 text-sm text-foreground">{status}</dd></div>
    </dl>
    {action && <div className="workspace-person-action">{action}</div>}
  </div>;
}

export function SettingsFieldRow({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return <div className="workspace-edit-field">
    {htmlFor ? <label htmlFor={htmlFor} className="text-sm text-muted-foreground">{label}</label>
      : <span className="text-sm text-muted-foreground">{label}</span>}
    <div className="min-w-0">{children}</div>
  </div>;
}

export function EditListButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return <Button type="button" variant="ghost" size="sm" aria-label={label} onClick={onClick} disabled={disabled} className="gap-1.5 rounded-md">
    <PencilSimple aria-hidden="true" className="h-3.5 w-3.5" />Edit
  </Button>;
}
