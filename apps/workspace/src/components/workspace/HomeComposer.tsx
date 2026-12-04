import { AnimatedAIChat, type ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import { useState } from 'react';
import { CaretDown, FolderSimple } from '@phosphor-icons/react';
import { useCollections, useCollectionSelection } from '@/hooks/useCollections';
import { useChatStore } from '@/stores';
import { collectionPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay/dropdown-menu';

interface HomeComposerProps {
  collectionId?: string | null;
  collectionName?: string;
  onMessage: (message: string) => void;
  onMessageWithContext: (data: ChatMessageWithContext) => void;
  isStreaming: boolean;
  onStop: () => void;
  droppedFiles: File[];
  onDroppedFilesConsumed: () => void;
  disabled: boolean;
  creationIntent?: boolean;
  compact?: boolean;
}

/** The instruction, optional Deal context, and evidence controls share one composer. */
export function HomeComposer({
  collectionId,
  collectionName,
  onMessage,
  onMessageWithContext,
  isStreaming,
  onStop,
  droppedFiles,
  onDroppedFilesConsumed,
  disabled,
  creationIntent = false,
  compact = false,
}: HomeComposerProps) {
  const catalog = useCollections(false, !creationIntent && !compact);
  const selection = useCollectionSelection(false);
  const createConversation = useChatStore((state) => state.createConversation);
  const [selecting, setSelecting] = useState(false);
  const [selectionError, setSelectionError] = useState('');
  const selected = catalog.data?.find((item) => item.id === collectionId);
  const changeCollection = async (nextId: string | null) => {
    if (selecting || nextId === (collectionId ?? null)) return;
    setSelecting(true); setSelectionError('');
    try {
      const saved = await selection.select.mutateAsync(nextId);
      if (!saved.collection_id) createConversation();
      navigateWorkspace(saved.collection_id ? collectionPath(saved.collection_id) : '/home');
    } catch (cause) {
      setSelectionError(cause instanceof Error ? cause.message : 'The Collection could not be selected.');
    } finally { setSelecting(false); }
  };

  return (
    <div className="relative w-full">
      {selectionError && <p role="alert" className="mb-2 text-xs text-destructive">{selectionError}</p>}
      <AnimatedAIChat
        collectionId={collectionId}
        compact
        fullWidthCompact
        landing={!compact}
        showFileUpload
        onMessage={onMessage}
        onMessageWithContext={onMessageWithContext}
        isStreaming={isStreaming}
        onStop={onStop}
        droppedFiles={droppedFiles}
        onDroppedFilesConsumed={onDroppedFilesConsumed}
        disabled={disabled || selecting}
        toolbarLeading={!creationIntent && !compact && (catalog.data?.length || collectionId) ? (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild><button type="button" aria-label="Collection for new instruction" disabled={selecting}
              className="ui-control-copy inline-flex h-7 max-w-44 items-center gap-1.5 rounded-md px-1.5 text-foreground hover:bg-foreground/5">
              <FolderSimple aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><span className="truncate">{collectionName || selected?.name || (collectionId ? 'Collection' : 'No Collection')}</span><CaretDown aria-hidden="true" className="h-3 w-3 shrink-0 text-muted-foreground" />
            </button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="bottom" className="collection-context-menu w-48">
              <DropdownMenuItem onSelect={() => void changeCollection(null)}>No Collection</DropdownMenuItem>
              {catalog.data?.map((item) => <DropdownMenuItem key={item.id} onSelect={() => void changeCollection(item.id)}>{item.name}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        placeholder={creationIntent ? 'Bring the Deal context and tell the Assistant what you need…' : 'Give Cyrenza an instruction…'}
        roundSendButton
        className="border-border/70 bg-[hsl(var(--composer-bg))]"
      />
    </div>
  );
}
