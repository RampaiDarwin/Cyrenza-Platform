import React from 'react';
import { CaretRight as ChevronRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/primitives/button';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { resolveConversationTitle } from '@/lib/conversation/title';
import {
  productPath,
  type ProductRoute,
} from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useChatStore, useUIStore } from '@/stores';
import { ConversationDeliverablesButton } from './ConversationDeliverablesButton';
import {
  FIRM_INTELLIGENCE_VIEWS,
  type FirmIntelligenceHeaderState,
} from './firm-intelligence-navigation';
import {
  VAULT_PRIMARY_VIEWS,
  type VaultHeaderState,
} from './vault-navigation';

const ROUTE_LABELS: Record<string, string> = {
  session: 'New instruction',
  history: 'History',
  deals: 'Deals',
  vault: 'Vault',
  'firm-intelligence': 'Firm Intelligence',
  settings: 'Settings',
};

export const WorkspaceHeader: React.FC<{
  activeRoute: ProductRoute;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence' | 'people';
  firmIntelligenceState?: FirmIntelligenceHeaderState | null;
  vaultState?: VaultHeaderState | null;
}> = ({
  activeRoute,
  creatingDeal = false,
  settingsSection,
  firmIntelligenceState = null,
  vaultState = null,
}) => {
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
        if (currentConversationId.startsWith('temp-') && messages.length === 0) return '';
        return resolveConversationTitle({
          title: rawTitle,
          firstUserMessage: messages.find((message) => message.role === 'user')?.content,
          lastMessage: persisted?.last_message,
          isStreamingWithoutTitle: isStreaming && !rawTitle.trim(),
        });
      })()
    : '';

  const rootLabel = activeRoute === 'session'
    ? conversationTitle || 'New instruction'
    : activeRoute === 'settings' && settingsSection === 'people' ? 'Firm access'
    : activeRoute === 'settings' && settingsSection === 'firm-intelligence' ? 'Standards governance'
    : ROUTE_LABELS[activeRoute] || 'New instruction';
  const routeBreadcrumbTrail = activeRoute === 'history' ? [] : activeRoute === 'deals' && creatingDeal
    ? [{ label: 'Bring a Deal' }]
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
  // A Deal is one coherent context. Legacy deep routes remain parseable while
  // migration completes, but backend environments are not permanent UI tabs.
  const showVaultNavigation = activeRoute === 'vault' && Boolean(vaultState);
  const showFirmIntelligenceNavigation = activeRoute === 'firm-intelligence' && Boolean(firmIntelligenceState);
  const showSettingsNavigation = activeRoute === 'settings' && (!settingsSection || settingsSection === 'connectors');
  const centeredNavigation = showVaultNavigation && vaultState
      ? {
          label: 'Vault views',
          value: vaultState.activeView,
          items: VAULT_PRIMARY_VIEWS,
        onValueChange: (view: string) => vaultState.onViewChange(view as typeof vaultState.activeView),
      }
      : showFirmIntelligenceNavigation && firmIntelligenceState
        ? {
            label: 'Firm Intelligence views',
            value: firmIntelligenceState.activeView,
            items: FIRM_INTELLIGENCE_VIEWS,
            onValueChange: (view: string) => firmIntelligenceState.onViewChange(view as typeof firmIntelligenceState.activeView),
          }
        : showSettingsNavigation
          ? {
              label: 'Settings sections',
              value: settingsSection ?? 'account',
              items: [
                { id: 'account', label: 'Account' },
                { id: 'connectors', label: 'Connected sources' },
              ],
              onValueChange: (view: string) => {
                const path = view === 'account' ? '/settings' : `/settings/${view}`;
                navigateWorkspace(path);
              },
            }
          : null;

  return (
    <header className="relative h-[52px] flex-shrink-0 px-6">
      <div className="flex h-full w-full translate-y-px items-center">
        <div className={`min-w-0 max-w-[34%] items-center gap-1 ${centeredNavigation ? 'hidden md:flex' : 'flex'}`}>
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

        <div className="pointer-events-none absolute inset-y-0 left-16 right-6 flex items-center justify-center md:inset-x-0">
          {centeredNavigation && (
            <div
              role="tablist"
              aria-label={centeredNavigation.label}
              className="pointer-events-auto inline-flex h-8 items-center justify-center gap-0.5 rounded-md bg-muted/70 p-0.5 text-muted-foreground"
            >
              {centeredNavigation.items.map((item) => {
                const active = item.id === centeredNavigation.value;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      if (!active) centeredNavigation.onValueChange(item.id);
                    }}
                    className={`ui-control-copy h-7 min-h-0 transform-none rounded-sm px-2 py-0 shadow-none transition-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border focus-visible:ring-offset-0 active:transform-none ${active ? 'bg-background text-foreground' : 'text-muted-foreground'}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          className={(showVaultNavigation || showFirmIntelligenceNavigation)
            ? 'absolute flex max-w-[34%] items-center justify-end'
            : 'ml-auto flex min-w-0 max-w-[34%] items-center justify-end'}
          style={(showVaultNavigation || showFirmIntelligenceNavigation)
            ? { right: '1.5rem', top: '50%', transform: 'translateY(-50%)' }
            : undefined}
        >
          {showVaultNavigation && vaultState ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-pressed={vaultState.activeView === 'trash'}
              onClick={() => vaultState.onViewChange('trash')}
              className={`h-7 min-h-0 px-2 ${vaultState.activeView === 'trash' ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
            >
              Trash
            </Button>
          ) : activeRoute === 'session' ? (
            <div className="flex items-center gap-1">
              {currentConversationId && <ConversationDeliverablesButton conversationId={currentConversationId} />}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};
