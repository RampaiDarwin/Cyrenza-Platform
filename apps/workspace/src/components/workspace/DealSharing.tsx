import { useDeferredValue, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/overlay/dotted-dialog';
import { dealSharingApi, type DealSharing as SharingState } from '@/lib/api/deal-sharing';
import { useAuthStore } from '@/stores';

export function DealSharing({ dealId, name }: { dealId: string; name: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => setOpen(true)} className="ui-control-copy px-2 py-1 text-muted-foreground hover:text-foreground">Share Deal</button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share {name}</DialogTitle>
          <DialogDescription>Invite a firm colleague to read this Deal and discuss the selected files with the Assistant. Your conversations and other files stay private. This does not grant editing or approval.</DialogDescription>
        </DialogHeader>
        {open && <ShareForm dealId={dealId} />}
      </DialogContent>
    </Dialog>
  </>;
}

function ShareForm({ dealId }: { dealId: string }) {
  const tenant = useAuthStore((state) => state.user?.tenant_id);
  const actor = useAuthStore((state) => state.user?.user_id);
  const client = useQueryClient();
  const [search, setSearch] = useState('');
  const [colleague, setColleague] = useState<SharingState['colleagues'][number] | null>(null);
  const [fileIds, setFileIds] = useState<string[]>([]);
  const [availableFiles, setAvailableFiles] = useState<SharingState['files']>([]);
  const [expectedVersion, setExpectedVersion] = useState(0);
  const [notice, setNotice] = useState('');
  const deferredSearch = useDeferredValue(search.trim());
  const key = ['deal-sharing', tenant, actor, dealId];
  const query = useQuery({ queryKey: [...key, deferredSearch], queryFn: () => dealSharingApi.get(dealId, deferredSearch.length >= 2 ? deferredSearch : undefined), retry: false });
  const mutation = useMutation({
    retry: false,
    mutationFn: async (input: { revoke: string } | { share: string }): Promise<void> => {
      if ('revoke' in input) {
        await dealSharingApi.revoke(dealId, input.revoke);
      } else {
        await dealSharingApi.share(dealId, { user_id: input.share,
          files: availableFiles.filter((file) => fileIds.includes(file.file_id)).map(({ file_id, basis }) => ({ file_id, basis })),
          expected_version: expectedVersion });
      }
    },
    onSuccess: async (_, input) => {
      setNotice('revoke' in input ? 'Access removed.' : 'Deal shared. Conversations remain private.');
      setColleague(null); setFileIds([]); setSearch('');
      await client.invalidateQueries({ queryKey: key });
    },
  });
  return <div className="space-y-4">
    {query.isError ? <p role="alert">Sharing could not be loaded. <button type="button" className="underline" onClick={() => void query.refetch()}>Try again</button></p> : <>
      {colleague ? <div className="text-sm">{colleague.name} <button type="button" disabled={mutation.isPending} className="ml-2 underline text-muted-foreground" onClick={() => { setColleague(null); setNotice(''); }}>Change</button></div>
        : <div>
          <label className="block text-sm" htmlFor="share-colleague">Firm colleague</label>
          <input id="share-colleague" value={search} disabled={mutation.isPending} onChange={(event) => setSearch(event.target.value)} placeholder="Find by name or email" className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm" />
          <ul className="mt-1 max-h-36 overflow-auto">
            {query.data?.colleagues.map((user) => <li key={user.user_id}><button type="button" disabled={mutation.isPending} className="w-full px-2 py-1 text-left text-sm hover:bg-muted" onClick={() => {
              setColleague(user); setNotice(''); mutation.reset();
              const existing = query.data?.shares.find((share) => share.user_id === user.user_id);
              setExpectedVersion(existing?.version ?? 0);
              setAvailableFiles(query.data?.files ?? []);
              setFileIds(existing?.active ? existing.file_ids.filter((id) => query.data?.files.some((file) => file.file_id === id)) : []);
            }}>{user.name}<span className="ml-2 text-xs text-muted-foreground">{user.email}</span></button></li>)}
          </ul>
          {query.isLoading && <p role="status" className="text-sm">Loading colleagues…</p>}
          {query.data?.colleagues.length === 0 && <p className="text-sm text-muted-foreground">No matching active firm colleague.</p>}
          {query.data?.more_colleagues && <p className="text-xs text-muted-foreground">Search to find more colleagues.</p>}
        </div>}
      {colleague && <>
        <fieldset className="space-y-2"><legend className="mb-2 text-sm">Files to include</legend>
          <div className="max-h-52 space-y-2 overflow-auto">{availableFiles.map((file) => <label key={file.file_id} className="flex items-start gap-2 text-sm">
            <input type="checkbox" disabled={mutation.isPending} checked={fileIds.includes(file.file_id)} onChange={(event) => setFileIds((ids) => event.target.checked ? [...ids, file.file_id] : ids.filter((id) => id !== file.file_id))} />
            <span>{file.name}<span className="ml-2 text-xs text-muted-foreground">Version {file.version}</span></span>
          </label>)}</div>
          <p className="text-xs text-muted-foreground">Only these exact file versions are shared. Later files and revisions are not added automatically.</p>
        </fieldset>
        <button type="button" disabled={mutation.isPending || !query.data || query.isFetching} className="ui-control-copy rounded bg-foreground px-3 py-2 text-background disabled:opacity-50" onClick={() => mutation.mutate({ share: colleague.user_id })}>{mutation.isPending ? 'Saving…' : 'Share Deal and selected files'}</button>
      </>}
      {query.data?.shares.some((share) => share.active) && <section><h3 className="mb-2 text-sm">People with read access</h3>
        {query.data.shares.filter((share) => share.active).map((share) => <div className="flex items-center justify-between gap-3 py-1 text-sm" key={share.user_id}><span>{share.name}</span>
          <button type="button" disabled={mutation.isPending} className="text-muted-foreground underline" aria-label={`Remove access for ${share.name}`} onClick={() => mutation.mutate({ revoke: share.user_id })}>Remove</button></div>)}
      </section>}
    </>}
    {mutation.isError && <p role="alert" className="text-sm">{mutation.error instanceof Error ? mutation.error.message : 'Access could not be changed.'} <button type="button" className="underline" onClick={() => { setColleague(null); mutation.reset(); void query.refetch(); }}>Refresh sharing</button></p>}
    {notice && <p role="status" className="text-sm">{notice}</p>}
  </div>;
}
