import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { Button } from '@/components/ui/primitives/button';
import { useFlatConversations } from '@/hooks/useChatConversations';
import { resolveConversationTitle } from '@/lib/conversation/title';
import {
  productPath,
  type DealDestination,
  type ProductRoute,
} from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useChatStore, useUIStore } from '@/stores';
import { ConversationDeliverablesButton } from './ConversationDeliverablesButton';
import {
  DEAL_DESTINATIONS,
  DEAL_LIST_VIEWS,
  dealDestinationPath,
  type DealListHeaderState,
  type DealRoomHeaderState,
} from './deal-navigation';
import {
  FIRM_INTELLIGENCE_VIEWS,
  type FirmIntelligenceHeaderState,
} from './firm-intelligence-navigation';
import {
  VAULT_PRIMARY_VIEWS,
  type VaultHeaderState,
} from './vault-navigation';

const ROUTE_LABELS: Record<string, string> = {
  session: 'Home',
  deals: 'Deals',
  vault: 'Vault',
  'firm-intelligence': 'Firm Intelligence',
  settings: 'Settings',
};

export const WorkspaceHeader: React.FC<{
  activeRoute: ProductRoute;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
  dealId?: string;
  dealDestination?: DealDestination;
  dealListState?: DealListHeaderState | null;
  dealRoomState?: DealRoomHeaderState | null;
  firmIntelligenceState?: FirmIntelligenceHeaderState | null;
  vaultState?: VaultHeaderState | null;
}> = ({
  activeRoute,
  creatingDeal = false,
  settingsSection,
  dealId,
  dealDestination = 'position',
  dealListState = null,
  dealRoomState = null,
  firmIntelligenceState = null,
  vaultState = null,
}) => {
  const searchParams = useSearchParams();
  const requestedCreationMode = searchParams.get('mode');
  const dealCreationMode = requestedCreationMode === 'manual' ? 'manual' : 'assistant';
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
    : activeRoute === 'settings' && settingsSection === 'firm-intelligence'
      ? 'Standards governance'
      : ROUTE_LABELS[activeRoute] || 'Home';
  const routeBreadcrumbTrail = activeRoute === 'deals' && creatingDeal
    ? [{ label: dealCreationMode === 'assistant' ? 'Create with Cyrenza' : 'Create manually' }]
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
  const showDealNavigation = activeRoute === 'deals' && Boolean(dealId) && !creatingDeal;
  const showDealListNavigation = activeRoute === 'deals'
    && !dealId
    && !creatingDeal
    && Boolean(dealListState);
  const showVaultNavigation = activeRoute === 'vault' && Boolean(vaultState);
  const showFirmIntelligenceNavigation = activeRoute === 'firm-intelligence' && Boolean(firmIntelligenceState);
  const centeredNavigation = showDealNavigation
    ? {
        label: 'Deal environments',
        value: dealDestination,
        items: DEAL_DESTINATIONS,
        onValueChange: (destination: string) => {
          navigateWorkspace(
            dealDestinationPath(dealId!, destination as DealDestination),
          );
        },
      }
    : showDealListNavigation && dealListState
      ? {
          label: 'Deal views',
          value: dealListState.activeView,
          items: DEAL_LIST_VIEWS,
          onValueChange: (view: string) => dealListState.onViewChange(view as typeof DEAL_LIST_VIEWS[number]['id']),
        }
    : showVaultNavigation && vaultState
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
      : null;

  return (
    <header className="relative h-[52px] flex-shrink-0 px-6">
      <div className="flex h-full w-full items-center">
        <div className="flex min-w-0 max-w-[34%] items-center gap-1">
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

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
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
          className={(showDealNavigation || showDealListNavigation || showVaultNavigation || showFirmIntelligenceNavigation)
            ? 'absolute flex max-w-[34%] items-center justify-end'
            : 'ml-auto flex min-w-0 max-w-[34%] items-center justify-end'}
          style={(showDealNavigation || showDealListNavigation || showVaultNavigation || showFirmIntelligenceNavigation)
            ? { right: '1.5rem', top: '50%', transform: 'translateY(-50%)' }
            : undefined}
        >
          {showDealNavigation && dealDestination === 'room' && dealRoomState ? (
            <Select
              value={dealRoomState.activeWorkArea}
              onValueChange={dealRoomState.onWorkAreaChange}
            >
              <SelectTrigger
                aria-label="Deal Room work area"
                className="h-8 w-[168px] rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                align="end"
                collisionPadding={24}
                sideOffset={6}
                className="border-border"
              >
                {dealRoomState.workAreas.map((workArea) => (
                  <SelectItem key={workArea.id} value={workArea.id}>
                    {workArea.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : showVaultNavigation && vaultState ? (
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
          ) : activeRoute === 'session' && currentConversationId ? (
            <ConversationDeliverablesButton conversationId={currentConversationId} />
          ) : null}
        </div>
      </div>
    </header>
  );
};
