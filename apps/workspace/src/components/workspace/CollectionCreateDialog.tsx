import { useEffect, useState } from 'react';
import { useCollections, useCollectionSelection } from '@/hooks/useCollections';
import { useAuthStore } from '@/stores';
import { collectionPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { Input } from '@/components/ui/primitives/input';
import { Button } from '@/components/ui/primitives/button';

export function CollectionCreateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { create } = useCollections();
  const selection = useCollectionSelection(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  useEffect(() => { if (!open) { setName(''); setError(''); setCreatedId(null); } }, [open]);
  const submit = async () => {
    if (!name.trim() || create.isPending || selection.select.isPending) return;
    setError('');
    let id = createdId;
    try {
      if (!id) {
        const collection = await create.mutateAsync({ name: name.trim() });
        if (collection.workspace_id !== useAuthStore.getState().currentWorkspaceId) return;
        id = collection.id;
      }
      setCreatedId(id);
      if (!useAuthStore.getState().currentWorkspaceId) return;
      await selection.select.mutateAsync(id);
      onClose();
      navigateWorkspace(collectionPath(id));
    } catch (cause) { setError(`${id ? 'Collection created, but selection was not saved. ' : ''}${cause instanceof Error ? cause.message : id ? 'Retry selection.' : 'The Collection could not be created. Your name has been kept.'}`); }
  };
  return <EditMenuDialog open={open} onClose={onClose} title="New Collection" description="Group related instructions." busy={create.isPending || selection.select.isPending}>
    <form onSubmit={(event) => { event.preventDefault(); void submit(); }} className="space-y-3">
      <div><label htmlFor="new-collection-name" className="block text-sm text-muted-foreground">Name</label>
        <Input id="new-collection-name" value={name} maxLength={200} disabled={create.isPending} onChange={(event) => setName(event.target.value)} className="mt-1 h-9 border-0 bg-muted shadow-none" autoComplete="off" /></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {createdId && <p className="text-xs text-muted-foreground">Collection created. Save its selection to open it.</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" disabled={create.isPending} onClick={onClose}>Cancel</Button>
        <Button type="submit" size="sm" disabled={create.isPending || selection.select.isPending || !name.trim()}>{createdId ? 'Select Collection' : create.isPending ? 'Creating…' : 'Create Collection'}</Button>
      </div>
    </form>
  </EditMenuDialog>;
}
