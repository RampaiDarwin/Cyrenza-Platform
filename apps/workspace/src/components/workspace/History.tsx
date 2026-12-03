import { useState } from 'react';
import { DotsThree as MoreHorizontal, Plus } from '@phosphor-icons/react';
import { useConversationHistory } from '@/hooks/useConversationHistory';
import { SearchField } from '@/components/ui/forms/search-field';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display/table';
import { Button } from '@/components/ui/primitives/button';
import { Input } from '@/components/ui/primitives/input';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { resolveConversationTitle, resolveTitleForEditing } from '@/lib/conversation/title';
import { formatProductDate, formatProductDateTime } from '@/lib/product-language';
import { notify } from '@/lib/notify';
import { useChatStore } from '@/stores';
import { chatApi } from '@/lib/api/chat';
import { queryClient } from '@/lib/react-query';
import { conversationPath } from '@/lib/product-routes';

export function History() {
  const {
    conversations, isLoading, isError, hasNextPage,
    fetchNextPage, isFetchingNextPage, refetch,
  } = useConversationHistory(true);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);
  const updateConversationTitle = useChatStore((state) => state.updateConversationTitle);
  const createConversation = useChatStore((state) => state.createConversation);
  const streamingConversationId = useChatStore((state) =>
    state.streaming.isStreaming ? state.currentConversationId : null,
  );
  const [search, setSearch] = useState('');
  const [renameTarget, setRenameTarget] = useState<{ id: string; title: string } | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const query = search.trim().toLowerCase();
  const rows = conversations.map((conversation) => ({
    ...conversation,
    displayTitle: resolveConversationTitle({
      title: conversation.title,
      lastMessage: conversation.last_message,
      isStreamingWithoutTitle: conversation.id === streamingConversationId,
    }),
  })).filter((conversation) => conversation.displayTitle.toLowerCase().includes(query));

  const openConversation = (id: string) => {
    selectConversation(id);
    const conversation = conversations.find((item) => item.id === id);
    navigateWorkspace(conversationPath(conversation || { id }));
  };

  const startInstruction = () => {
    createConversation();
    navigateWorkspace('/home');
  };

  const renameConversation = async () => {
    if (!renameTarget || !name.trim()) return;
    setBusy(true);
    try {
      await updateConversationTitle(renameTarget.id, name.trim());
      await refetch();
      setRenameTarget(null);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The conversation could not be renamed.');
    } finally {
      setBusy(false);
    }
  };

  const removeConversation = async (id: string) => {
    setBusy(true);
    try {
      await deleteConversation(id);
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The conversation could not be deleted.');
    } finally {
      // Refresh the shared history after success or rollback, including rows
      // that were loaded only in the server list.
      await refetch();
      setBusy(false);
    }
  };

  const restoreConversation = async (id: string) => {
    setBusy(true);
    try { await chatApi.restoreConversation(id); await queryClient.invalidateQueries({ queryKey: ['conversations'] }); await refetch(); }
    catch (error) { notify.error(error instanceof Error ? error.message : 'The conversation could not be restored.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <div className="mb-6 flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
          <SearchField
            containerClassName="min-w-[14rem] max-w-sm flex-1"
            placeholder="Find in history"
            aria-label="Find in history"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button type="button" size="sm" className="ml-auto h-8 shrink-0 gap-1.5" onClick={startInstruction}>
            <Plus className="h-3.5 w-3.5" />
            New instruction
          </Button>
        </div>

        {isError && conversations.length > 0 && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-border/40 bg-card px-4 py-3 text-sm">
            <span>History could not be refreshed. Showing previously loaded conversations.</span>
            <Button type="button" size="sm" variant="ghost" onClick={() => void refetch()}>Try again</Button>
          </div>
        )}

        {isLoading && conversations.length === 0 ? (
          <div role="status" aria-label="Loading history" className="space-y-3">
            {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-[38px] w-full" />)}
          </div>
        ) : isError && conversations.length === 0 ? (
          <EmptyState
            title="History unavailable"
            description="Your previous conversations could not be loaded."
            action={<Button size="sm" onClick={() => void refetch()}>Try again</Button>}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            title={query ? (hasNextPage ? 'No matches in loaded history' : 'No matching conversations') : 'No previous instructions'}
            description={query
              ? (hasNextPage ? 'Try another title or load more history to search older conversations.' : 'Try another title or clear your search.')
              : 'Start a new instruction to work with the Assistant.'}
            action={query
              ? <Button size="sm" variant="secondary" onClick={() => setSearch('')}>Clear search</Button>
              : undefined}
          />
        ) : (
          <Table variant="register" aria-label="History" className="min-w-[480px] table-fixed text-left text-foreground">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-8 px-3 py-0 text-foreground">Conversation</TableHead>
                <TableHead className="h-8 w-36 px-3 py-0 text-foreground">Updated</TableHead>
                <TableHead className="h-8 w-10 p-0 text-foreground"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((conversation) => (
                <TableRow key={conversation.id} className="group text-sm">
                  <TableCell className="h-[38px] px-3 py-0">
                    <button
                      type="button"
                      title={conversation.displayTitle}
                      onClick={() => openConversation(conversation.id)}
                      className="block max-w-full truncate text-left hover:underline"
                    >
                      {conversation.displayTitle}
                    </button>
                    {conversation.is_archived && <span className="text-xs text-muted-foreground">Archived</span>}
                  </TableCell>
                  <TableCell className="h-[38px] px-3 py-0 text-xs" title={formatProductDateTime(conversation.updated_at)}>
                    {formatProductDate(conversation.updated_at)}
                  </TableCell>
                  <TableCell className="h-[38px] p-0 pr-1">
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Actions for ${conversation.displayTitle}`}
                          className="ui-control-copy no-min-height ml-auto flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground group-hover:opacity-100 group-focus-within:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onSelect={() => openConversation(conversation.id)}>Open conversation</DropdownMenuItem>
                        <DropdownMenuItem disabled={busy || conversation.id === streamingConversationId} onSelect={() => {
                          setRenameTarget({ id: conversation.id, title: conversation.displayTitle });
                          setName(resolveTitleForEditing({ title: conversation.title, lastMessage: conversation.last_message }));
                        }}>Rename</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {conversation.is_archived ? <DropdownMenuItem disabled={busy} onSelect={() => void restoreConversation(conversation.id)}>Restore conversation</DropdownMenuItem> : <DropdownMenuItem
                          disabled={busy || conversation.id === streamingConversationId}
                          className="text-destructive focus:text-destructive"
                          onSelect={() => void removeConversation(conversation.id)}
                        >Archive</DropdownMenuItem>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {conversations.length > 0 && (
          <div className="flex items-center justify-between gap-3 py-3 text-xs text-muted-foreground">
            <span>{rows.length} conversation{rows.length === 1 ? '' : 's'}{hasNextPage ? ' shown · more available' : ''}</span>
            {hasNextPage && (
              <Button type="button" variant="ghost" size="sm" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                {isFetchingNextPage ? 'Loading…' : 'Load more'}
              </Button>
            )}
          </div>
        )}
      </div>

      <Dialog open={Boolean(renameTarget)} onOpenChange={(open) => { if (!open && !busy) setRenameTarget(null); }}>
        <DialogContent className="workspace-edit-menu max-w-md border-0 bg-popover shadow-md">
          <form onSubmit={(event) => { event.preventDefault(); void renameConversation(); }}>
            <DialogHeader>
              <DialogTitle className="text-base font-medium leading-5 text-foreground">Rename conversation</DialogTitle>
              <DialogDescription className="truncate text-[13px] leading-5">{renameTarget?.title}</DialogDescription>
            </DialogHeader>
            <Input aria-label="Conversation title" className="my-4 h-9 border-0 bg-muted shadow-none" value={name} onChange={(event) => setName(event.target.value)} disabled={busy} autoFocus />
            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setRenameTarget(null)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={busy || !name.trim()}>{busy ? 'Saving…' : 'Save'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
