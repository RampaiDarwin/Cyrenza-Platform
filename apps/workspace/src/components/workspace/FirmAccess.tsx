import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orgApi, type OrgUser, type Invitation } from '@/lib/api/org';
import { useAuthStore } from '@/stores';
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { EditListButton, SettingsFieldRow, WorkspaceListCard, WorkspaceListRow, WorkspacePersonRow } from '@/components/ui/primitives/workspace-list';
import { Button } from '@/components/ui/primitives/button';
import { Input } from '@/components/ui/primitives/input';

type Change = { user: OrgUser; kind: 'suspend' | 'restore' | 'admin' | 'member' | 'owner' };
type Editor = { kind: 'invite' } | { kind: 'person'; user: OrgUser } | { kind: 'invitation'; invitation: Invitation };

function personName(person: OrgUser) {
  return [person.profile.first_name, person.profile.last_name].filter((value) => typeof value === 'string').join(' ') || person.email;
}

function roleLabel(role: string) {
  return role === 'owner' ? 'Firm owner' : role === 'admin' ? 'Administrator' : 'Member';
}

/** Firm membership only. No shared-account or workspace administration. */
export function FirmAccess() {
  const actor = useAuthStore((state) => state.user);
  const owner = Boolean(actor?.roles?.includes('owner'));
  const allowed = owner || Boolean(actor?.roles?.includes('admin'));
  const key = ['firm-access', actor?.tenant_id, actor?.user_id];
  const client = useQueryClient();
  const people = useQuery({ queryKey: [...key, 'people'], queryFn: () => orgApi.listUsers(), enabled: allowed, retry: false });
  const invitations = useQuery({ queryKey: [...key, 'invitations'], queryFn: () => orgApi.listInvitations('pending'), enabled: allowed, retry: false });
  const [email, setEmail] = useState('');
  const [change, setChange] = useState<Change | null>(null);
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const mutation = useMutation({
    retry: false,
    mutationFn: async (action: { invite: string } | { cancel: string } | Change) => {
      if ('invite' in action) return orgApi.createInvitation({ email: action.invite, role: 'member' });
      if ('cancel' in action) return orgApi.cancelInvitation(action.cancel);
      if (action.kind === 'owner') return orgApi.transferOwnership(action.user.user_id);
      if (action.kind === 'admin' || action.kind === 'member') return orgApi.updateUserRole(action.user.user_id, action.kind);
      return orgApi.updateUserStatus(action.user.user_id, action.kind === 'suspend' ? 'suspended' : 'active');
    },
    onSuccess: async (_, action) => {
      setNotice('invite' in action ? `Invitation sent to ${action.invite}.` : 'cancel' in action ? 'Invitation cancelled.' : 'Firm access updated.');
      setEmail(''); setChange(null); setEditor(null);
      if ('kind' in action && action.kind === 'owner' && actor) useAuthStore.getState().setUser({ ...actor, roles: actor.roles.map((role) => role === 'owner' ? 'admin' : role) });
      await client.invalidateQueries({ queryKey: key });
    },
  });
  if (!allowed) return <div className="w-full"><WorkspaceListCard label="Firm access"><WorkspaceListRow title={<p role="alert">Only your firm’s administrators can manage firm access.</p>} /></WorkspaceListCard></div>;
  const openEditor = (next: Editor) => { mutation.reset(); setNotice(''); setEmail(''); setEditor(next); };
  const stageChange = (user: OrgUser, kind: Change['kind']) => { mutation.reset(); setEditor(null); setChange({ user, kind }); };
  const closeEditor = () => { if (!mutation.isPending) { setEditor(null); mutation.reset(); } };
  const error = mutation.isError ? (mutation.error instanceof Error ? mutation.error.message : 'Access could not be changed.') : '';
  return <div className="w-full min-h-[320px]">
    <WorkspaceListCard label="Firm access" className="min-h-[320px]">
      <WorkspaceListRow section title="People" detail="Firm membership does not grant access to private conversations or Deals."
        action={<Button type="button" variant="ghost" size="sm" className="rounded-md" onClick={() => openEditor({ kind: 'invite' })}>Invite colleague</Button>} />
      {people.isError ? <WorkspaceListRow title={<p role="alert">People could not be loaded. <button type="button" className="underline" onClick={() => void people.refetch()}>Try again</button></p>} />
        : people.isLoading ? <WorkspaceListRow title={<p role="status" className="text-muted-foreground">Loading people…</p>} />
        : <ul className="workspace-list-divided workspace-list-divider border-t">{people.data?.map((person) => {
          const mutable = person.user_id !== actor?.user_id && person.role !== 'owner' && ['active', 'suspended'].includes(person.status);
          return <li key={person.user_id}><WorkspacePersonRow name={personName(person)} email={person.email}
            role={roleLabel(person.role)} status={person.status === 'active' ? 'Active' : person.status === 'suspended' ? 'Suspended' : person.status === 'deletion_pending' ? 'Account deletion requested' : person.status}
            action={mutable ? <EditListButton label={`Edit access for ${personName(person)}`} disabled={mutation.isPending} onClick={() => openEditor({ kind: 'person', user: person })} /> : undefined} /></li>;
        })}</ul>}
      {invitations.isLoading && <WorkspaceListRow title={<p role="status" className="text-muted-foreground">Loading invitations…</p>} />}
      {invitations.isError && <WorkspaceListRow title={<p role="alert">Pending invitations could not be loaded. <button type="button" className="underline" onClick={() => void invitations.refetch()}>Try again</button></p>} />}
      {Boolean(invitations.data?.length) && <>
        <div className="workspace-list-divider border-t"><WorkspaceListRow section title="Pending invitations" /></div>
        <ul className="workspace-list-divided workspace-list-divider border-t">{invitations.data?.map((invitation) => <li key={invitation.invitation_id}>
          <WorkspacePersonRow name={invitation.email} role={roleLabel(invitation.role)} status="Pending" action={<EditListButton label={`Edit invitation for ${invitation.email}`} disabled={mutation.isPending} onClick={() => openEditor({ kind: 'invitation', invitation })} />} />
        </li>)}</ul>
      </>}
      {notice && <WorkspaceListRow title={<p role="status">{notice}</p>} />}
    </WorkspaceListCard>

    <EditMenuDialog open={editor !== null} onClose={closeEditor} busy={mutation.isPending}
      title={editor?.kind === 'invite' ? 'Invite colleague' : editor?.kind === 'invitation' ? 'Edit invitation' : 'Edit firm access'}
      description={editor?.kind === 'person' ? 'Manage this colleague’s role and access.' : 'Firm membership does not share private work or Deal access.'}>
      {editor?.kind === 'invite' && <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); mutation.mutate({ invite: email.trim() }); }}>
        <SettingsFieldRow label="Work email" htmlFor="firm-invite-email">
          <Input id="firm-invite-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={mutation.isPending}
            className="h-9 border-0 bg-muted shadow-none" /></SettingsFieldRow>
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={closeEditor} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" size="sm" disabled={!email.trim() || mutation.isPending}>{mutation.isPending ? 'Sending…' : 'Send invitation'}</Button></div>
      </form>}
      {editor?.kind === 'person' && <>
        <WorkspaceListCard label="Access options" className="workspace-edit-access">
          <WorkspaceListRow title="Name" detail={personName(editor.user)} />
          <WorkspaceListRow title="Email" detail={editor.user.email} />
          <WorkspaceListRow title="Access" detail={editor.user.status === 'active' ? 'Active' : 'Suspended'}
            action={<Button type="button" variant="ghost" size="sm" disabled={mutation.isPending} onClick={() => stageChange(editor.user, editor.user.status === 'active' ? 'suspend' : 'restore')}>{editor.user.status === 'active' ? 'Suspend access' : 'Restore access'}</Button>} />
          <WorkspaceListRow title="Role" detail={roleLabel(editor.user.role)} action={owner ? <Button type="button" variant="ghost" size="sm" disabled={mutation.isPending} onClick={() => stageChange(editor.user, editor.user.role === 'admin' ? 'member' : 'admin')}>{editor.user.role === 'admin' ? 'Remove administrator role' : 'Make administrator'}</Button> : undefined} />
          {owner && editor.user.status === 'active' && <WorkspaceListRow title="Firm ownership" detail="Transferring ownership makes you an administrator."
            action={<Button type="button" variant="ghost" size="sm" disabled={mutation.isPending} onClick={() => stageChange(editor.user, 'owner')}>Transfer ownership</Button>} />}
        </WorkspaceListCard>
        <div className="flex justify-end"><Button type="button" variant="ghost" size="sm" onClick={closeEditor}>Close</Button></div>
      </>}
      {editor?.kind === 'invitation' && <>
        <WorkspaceListCard label="Invitation details"><WorkspaceListRow title="Email" detail={editor.invitation.email} /><WorkspaceListRow title="Status" detail="Pending" /></WorkspaceListCard>
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={closeEditor} disabled={mutation.isPending}>Close</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => mutation.mutate({ cancel: editor.invitation.invitation_id })} disabled={mutation.isPending}>Cancel invitation</Button></div>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </EditMenuDialog>
    <EditMenuDialog open={Boolean(change)} onClose={() => { setChange(null); mutation.reset(); }} busy={mutation.isPending}
      title={change?.kind === 'owner' ? 'Transfer firm ownership?' : 'Change firm access?'}
      description={change ? `${change.user.email}: ${change.kind === 'owner' ? 'becomes the firm owner; you become an administrator' : change.kind === 'suspend' ? 'loses access to Cyrenza; retained work is not deleted' : change.kind === 'restore' ? 'regains firm access under existing permissions' : change.kind === 'admin' ? 'can administer firm access' : 'will no longer administer firm access'}.` : ''}
      >
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" disabled={mutation.isPending} onClick={() => { setChange(null); mutation.reset(); }}>Cancel</Button>
        <Button type="button" size="sm" disabled={mutation.isPending} onClick={() => { if (change) mutation.mutate(change); }}>{mutation.isPending ? 'Saving…' : 'Confirm change'}</Button>
      </div>
    </EditMenuDialog>
  </div>;
}
