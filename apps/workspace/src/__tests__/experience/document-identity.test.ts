import { beforeEach, expect, it } from 'vitest';
import { useUIStore } from '@/stores/ui/uiStore';
import { eventBus } from '@/lib/eventBus';

const old = { artifact_id: 'earlier-document', type: 'document', title: 'Earlier saved note', content: 'Original bytes', format: 'txt', sourceConversationId: 'origin' };
beforeEach(() => {
  useUIStore.getState().openDocPanel(old);
});

it('keeps an inspected earlier document when a revision returns a separate saved output', () => {
  eventBus.emit('chat:open_doc_panel', { ...old, artifact_id: 'revised-document', content: 'New bytes' });
  eventBus.emit('chat:artifact_content', { artifact_id: 'revised-document', content: 'Other output' });
  expect(useUIStore.getState().workspaceUI.selectedDocument?.artifact_id).toBe(old.artifact_id);
  expect(useUIStore.getState().workspaceUI.docPanelContent).toBe('Original bytes');
});

it('clears only the related open document when its conversation access is revoked', () => {
  eventBus.emit('chat:conversation_unavailable', { conversationId: 'unrelated', artifactIds: ['other-document'] });
  expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(true);
  eventBus.emit('chat:conversation_unavailable', { conversationId: 'origin', wasActive: true, artifactIds: [old.artifact_id] });
  expect(useUIStore.getState().workspaceUI.selectedDocument).toBeNull();
  expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
  expect(useUIStore.getState().workspaceUI.docPanelContent).toBe('');
});
