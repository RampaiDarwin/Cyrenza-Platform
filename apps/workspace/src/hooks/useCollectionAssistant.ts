import { useEffect, useRef, useState } from 'react';
import { useAuthStore, useChatStore } from '@/stores';
import { useCollectionExperience } from './useCollections';
import { resolveAssistantConversation } from '@/lib/experience/conversation-resolution';
import { collectionAssistantContext } from '@/lib/experience/assistant-context';
import { collectionPath } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';

/** Route/controller only: the existing Assistant owns conversation and results. */
export function useCollectionAssistant(collectionId?: string) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentId = useChatStore((state) => state.currentConversationId);
  const experience = useCollectionExperience(collectionId);
  const [readyKey, setReadyKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preferredId, setPreferredId] = useState<string | null>(null);
  const resolved = useRef<{ key: string; id: string | null } | null>(null);
  useEffect(() => useChatStore.subscribe((state, previous) => {
    const id = state.currentConversationId;
    if (!collectionId || !id || id.startsWith('temp-') || !state.streaming.conversationMigrated
      || !previous.currentConversationId?.startsWith('temp-')
      || resolved.current?.id !== previous.currentConversationId
      || state.conversations.get(id)?.collection_id !== collectionId
      || useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
    // Save the identity handoff before a terminal frame clears streaming state.
    resolved.current = { ...resolved.current, id };
  }), [collectionId, workspaceId]);
  useEffect(() => {
    const update = () => setPreferredId(new URLSearchParams(window.location.search).get('conversation'));
    update();
    window.addEventListener('popstate', update);
    window.addEventListener('cyrenza:navigate', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('cyrenza:navigate', update); };
  }, [collectionId]);
  const key = JSON.stringify([workspaceId, collectionId, preferredId]);
  useEffect(() => {
    if (!collectionId || !workspaceId || !experience.collection.data || experience.collection.isFetching) return;
    const state = useChatStore.getState();
    const current = currentId ? state.conversations.get(currentId) : null;
    if (current?.collection_id === collectionId && resolved.current?.id && (
      (resolved.current.id.startsWith('temp-') && state.streaming.conversationMigrated)
      || (preferredId === currentId && resolved.current.id === currentId)
    )) {
      resolved.current = { key, id: currentId };
      setReadyKey(key);
      return;
    }
    if (resolved.current?.key === key && resolved.current.id === currentId && (!preferredId || currentId === preferredId)) {
      setReadyKey(key);
      return;
    }
    if (!preferredId && currentId?.startsWith('temp-') && current?.collection_id === collectionId) {
      resolved.current = { key, id: currentId };
      setReadyKey(key);
      return;
    }
    let cancelled = false;
    setError(null);
    setReadyKey('');
    const collection = experience.collection.data;
    if (!preferredId) {
      if (collection.archived_at) {
        setError('This Collection is archived. Restore it to start another instruction.');
        return;
      }
      const id = state.createConversation(undefined, {
        collection_id: collectionId, deal_id: collection.deal_id,
      });
      resolved.current = { key, id };
      setReadyKey(key);
      return;
    }
    void resolveAssistantConversation(workspaceId, collectionAssistantContext(collectionId), preferredId)
      .then((found) => {
        if (cancelled || useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
        // New instruction can clear the durable selection before React cleans
        // up this read. A late restore must not replace its fresh draft.
        if (window.location.pathname !== collectionPath(collectionId)
          || new URLSearchParams(window.location.search).get('conversation') !== preferredId) return;
        if (!found) throw new Error('This conversation is not available.');
        const store = useChatStore.getState();
        const conversations = new Map(store.conversations);
        const local = conversations.get(found.id);
        conversations.set(found.id, { ...found, messages: local?.messages ?? [], is_pinned: found.is_pinned ?? false,
          metadata: { ...local?.metadata, total_messages: found.message_count } });
        useChatStore.setState({ conversations });
        resolved.current = { key, id: found.id };
        if (store.currentConversationId !== found.id) store.selectConversation(found.id);
        else void store.fetchMessages(found.id);
        setReadyKey(key);
      }).catch((failure) => {
        if (!cancelled && window.location.pathname === collectionPath(collectionId)
          && new URLSearchParams(window.location.search).get('conversation') === preferredId)
          setError(failure instanceof Error ? failure.message : 'Could not restore this conversation.');
      });
    return () => { cancelled = true; };
  }, [collectionId, workspaceId, experience.collection.data, experience.collection.isFetching, key, preferredId, currentId]);
  return {
    ...experience,
    ready: !collectionId || (readyKey === key && !experience.collection.isError && Boolean(experience.collection.data)),
    error: experience.collection.error?.message || error,
    context: collectionId ? { ...collectionAssistantContext(collectionId), deal_id: experience.collection.data?.deal_id } : null,
    startInstruction: () => {
      if (!collectionId || !experience.collection.data || experience.collection.isError || experience.collection.data.archived_at) throw new Error('This Collection is not available for new instructions.');
      const draftId = useChatStore.getState().createConversation(undefined, {
        collection_id: collectionId, deal_id: experience.collection.data.deal_id,
      });
      navigateWorkspace(collectionPath(collectionId));
      return draftId;
    },
  };
}
