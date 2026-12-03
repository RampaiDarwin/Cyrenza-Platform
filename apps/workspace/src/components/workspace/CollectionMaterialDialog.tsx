import { FileText, Table as TableIcon } from '@phosphor-icons/react';
import { useCollectionExperience } from '@/hooks/useCollections';
import { useUIStore } from '@/stores';
import type { CollectionResult } from '@/lib/api/collections';
import { collectionPath, tabularPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/overlay/dotted-dialog';
import { ApiError } from '@/lib/api/errors';

function fileState(status: string) {
  if (status === 'ready') return null;
  if (['pending', 'processing', 'indexing', 'uploaded'].includes(status)) return 'Processing';
  if (status === 'quarantined') return 'Being checked';
  if (status === 'unsupported') return 'Unsupported file';
  if (status === 'failed') return 'Could not process';
  return 'Unavailable';
}

/** Inspect supplied evidence and canonical results together. Intake belongs in the composer. */
export function CollectionMaterialDialog({ collectionId, open, onClose }: { collectionId: string; open: boolean; onClose: () => void }) {
  const experience = useCollectionExperience(collectionId, open);
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const readable = Boolean(experience.collection.data && !experience.collection.isError);
  const resultStatus = experience.results.error instanceof ApiError ? experience.results.error.status : undefined;
  const resultFailure = resultStatus === 403 || resultStatus === 404
    ? 'This saved work is no longer available to you.'
    : resultStatus === 409 || resultStatus === 422
      ? 'Saved work has changed. Refresh the list to continue.'
      : 'Saved work could not be loaded.';
  // A table returned in several turns is one current table. Documents retain
  // their individual saved identities, including earlier, outdated outputs.
  const seen = new Set<string>();
  const results = (experience.results.data ?? []).filter(({ result }) => {
    const key = result.document?.artifact_id || result.presentation?.reference?.id || result.result_id;
    const identity = `${result.kind}:${key}`;
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
  const openResult = (entry: CollectionResult) => {
    if (!readable) return;
    onClose();
    const origin = collectionPath(collectionId, entry.conversation_id);
    if (entry.result.kind === 'document' && entry.result.document) {
      const document = entry.result.document;
      navigateWorkspace(origin);
      openDocPanel({ artifact_id: document.artifact_id, source: 'artifact', type: document.format.toUpperCase(),
        title: document.title, content: '', format: document.format, sourceConversationId: entry.conversation_id });
    } else if (entry.result.presentation?.reference?.kind === 'tabular') {
      const query = new URLSearchParams({ conversation: entry.conversation_id, collection: collectionId, return_to: origin });
      navigateWorkspace(`${tabularPath(entry.result.presentation.reference.id)}?${query}`);
    } else navigateWorkspace(origin);
  };
  const rowClass = 'ui-control-copy flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none';
  return <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <DialogContent overlayClassName="bg-black/15 dark:bg-black/35" className="w-[calc(100%_-_2rem)] max-w-3xl max-h-[85vh] gap-4 overflow-y-auto rounded-xl border-0 bg-popover p-5 shadow-md">
      <DialogHeader className="space-y-1 text-left">
        <DialogTitle className="text-base font-medium leading-5 tracking-[-0.015em]">Files and results</DialogTitle>
        <DialogDescription className="text-[13px] leading-5">{experience.collection.data?.name || 'Supplied files and saved Assistant work.'}</DialogDescription>
      </DialogHeader>
      {experience.collection.isError ? <p role="alert" className="py-4 text-sm">This Collection could not be loaded. <button type="button" className="underline" onClick={() => void experience.refresh()}>Try again</button></p>
        : !readable ? <p role="status" className="py-4 text-sm text-muted-foreground">Loading Collection…</p> : <div className="space-y-4">
          <section aria-label="Collection files">
            <h3 className="mb-1 px-2 text-xs font-medium text-muted-foreground">Files</h3>
            {experience.files.isError ? <p role="alert" className="px-2 py-2 text-sm">Files could not be loaded. <button type="button" className="underline" onClick={() => void experience.files.refetch()}>Try again</button></p>
              : experience.files.isLoading ? <p role="status" className="px-2 py-2 text-sm text-muted-foreground">Loading files…</p>
                : <>
                  {experience.files.data?.unavailable_material && <p role="status" className="px-2 py-2 text-sm text-muted-foreground">Some linked files are no longer available.</p>}
                  {!experience.files.data?.files.length ? <p className="px-2 py-2 text-sm text-muted-foreground">No files have been added yet.</p>
                    : <ul>{experience.files.data.files.map((file) => <li key={`${file.file_id}:${file.version}`}>
                      <button type="button" aria-label={file.filename} className={rowClass} onClick={() => {
                        onClose();
                        openDocPanel({ artifact_id: file.file_id, fileId: file.file_id, source: 'vault', type: 'FILE', title: file.filename,
                          content: '', format: '', view: file.status === 'ready' ? 'preview' : 'details', sourceLocation: file.status === 'ready' ? { version: file.version } : undefined });
                      }}>
                        <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1"><span className="block break-words">{file.filename}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">Version {file.version}{!file.is_latest ? ' · Earlier version' : ''}</span></span>
                        {fileState(file.status) && <span className="shrink-0 text-xs text-muted-foreground">{fileState(file.status)}</span>}
                      </button>
                    </li>)}</ul>}
                </>}
          </section>
          <section aria-label="Collection results" className="border-t border-border/70 pt-3">
            <h3 className="mb-1 px-2 text-xs font-medium text-muted-foreground">Saved work</h3>
            {experience.results.isError ? <p role="alert" className="px-2 py-2 text-sm">{resultFailure}{' '}<button type="button" className="underline" onClick={() => void experience.results.restart()}>{resultStatus === 409 || resultStatus === 422 ? 'Refresh list' : 'Try again'}</button></p>
              : experience.results.isLoading ? <p role="status" className="px-2 py-2 text-sm text-muted-foreground">Loading saved work…</p>
                : !results.length ? <p className="px-2 py-2 text-sm text-muted-foreground">Saved Assistant results will appear here.</p>
                  : <ul>{results.map((entry) => {
                    const title = entry.result.document?.title || entry.result.presentation?.title || 'Assistant result';
                    const Icon = entry.result.presentation?.reference?.kind === 'tabular' ? TableIcon : FileText;
                    return <li key={`${entry.message_id}:${entry.result.result_id}`}><button type="button" className={rowClass} aria-label={`Open ${title}`} onClick={() => openResult(entry)}>
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1"><span className="block break-words">{title}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{entry.conversation_title || 'Original instruction'}</span></span>
                    </button></li>;
                  })}</ul>}
            {!experience.results.isError && experience.results.hasNextPage && <div className="px-2 pt-2">
              <button type="button" disabled={experience.results.isFetchingNextPage} aria-busy={experience.results.isFetchingNextPage}
                className="ui-control-copy rounded-md px-2 py-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 disabled:opacity-50"
                onClick={() => { void experience.results.fetchNextPage(); }}>
                {experience.results.isFetchingNextPage ? 'Loading older work…' : 'Load older work'}
              </button>
            </div>}
          </section>
        </div>}
    </DialogContent>
  </Dialog>;
}
