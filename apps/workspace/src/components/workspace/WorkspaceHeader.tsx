import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { resolveConversationTitle } from '@/lib/conversation/title';
import { productPath, type ProductRoute } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useChatStore, useUIStore } from '@/stores';
import { ConversationArtifactsButton } from './ConversationArtifactsButton';

const ROUTE_LABELS: Record<string, string> = {
  session: 'Home',
  deals: 'Deals',
  vault: 'Vault',
  'firm-knowledge': 'Firm Intelligence',
  settings: 'Settings',
};

export const WorkspaceHeader: React.FC<{
  activeRoute: ProductRoute;
  creatingDeal?: boolean;
}> = ({ activeRoute, creatingDeal = false }) => {
  const breadcrumbTrail = useUIStore((state) => state.navigation.breadcrumbTrail);
  const triggerBreadcrumbReset = useUIStore((state) => state.triggerBreadcrumbReset);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const conversations = useChatStore((state) => state.conversations);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const isStreaming = useChatStore((state) => state.streaming.isStreaming);
  const { conversations: persistedConversations } = useFlatConversations();

  const conversationTitle = currentConversationId
    ? (() => {
        const persisted = persistedConversations.find((conversation) => conversation.id === currentConversationId);
        const rawTitle = conversations.get(currentConversationId)?.title || persisted?.title || '';
        const messages = messagesByConversation.get(currentConversationId) || [];
        return resolveConversationTitle({
          title: rawTitle,
          firstUserMessage: messages.find((message) => message.role === 'user')?.content,
          lastMessage: persisted?.last_message,
          isStreamingWithoutTitle: isStreaming && !rawTitle.trim(),
        });
      })()
    : '';

  const rootLabel = activeRoute === 'session'
    ? conversationTitle || 'Home'
    : ROUTE_LABELS[activeRoute] || 'Home';
  const routeBreadcrumbTrail = activeRoute === 'deals' && creatingDeal
    ? [{ label: 'Create Deal' }]
    : breadcrumbTrail;
  const breadcrumbs: Array<{
    label: string;
    route?: string;
    onClick?: () => void;
  }> = [
    {
      label: rootLabel,
      onClick: routeBreadcrumbTrail.length > 0
        ? () => {
            triggerBreadcrumbReset();
            navigateWorkspace(productPath(activeRoute));
          }
        : undefined,
    },
    ...routeBreadcrumbTrail,
  ];

  return (
    <header className="h-[52px] flex-shrink-0 flex items-center px-6">
      <div className="flex items-center justify-between w-full gap-4">
        <div className="flex items-center gap-1 min-w-0">
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;
            const onClick = item.onClick
              ?? (item.route ? () => navigateWorkspace(item.route!) : undefined);
            return (
              <React.Fragment key={`${item.label}-${index}`}>
                {index > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />}
                <button
                  type="button"
                  disabled={isLast || !onClick}
                  onClick={onClick}
                  className={`ui-control-copy truncate ${isLast ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {item.label}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {activeRoute === 'session' && currentConversationId && (
          <ConversationArtifactsButton conversationId={currentConversationId} />
        )}
      </div>
    </header>
  );
};
