import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import type {
  FirmIntelligenceFamilyRoute,
  FirmIntelligenceRecordKind,
  ProductRoute,
} from '@/lib/product-routes';
import type { AssistantDealContext } from '@/lib/experience';
import { invalidateDealExperience } from '@/lib/experience/invalidation';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useAuthStore, useChatStore, useUIStore } from '@/stores';
import { useUIHasHydrated } from '@/stores/ui/uiStore';
import AccountSettingsSection from '@/components/admin/sections/AccountSettingsSection';
import { CommandPalette } from '../ui/command/command-palette';
import CitationPanel from './CitationPanel';
import { Connections } from './Connections';
import { ConversationHistoryPanel } from './ConversationHistoryPanel';
import { DealCreate } from './DealCreate';
import { AIChatSidePeek } from './AIChatSidePeek';
import DocPanel from './DocPanel';
import { FirmIntelligence } from './FirmIntelligence';
import { TabularWorkspace } from './TabularWorkspace';
import { Session } from './Session';
import { Vault } from './Vault';
import { Deals } from './Deals';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import type { DealListHeaderState } from './deal-navigation';
import type { FirmIntelligenceHeaderState } from './firm-intelligence-navigation';
import type { VaultHeaderState } from './vault-navigation';

interface WorkspaceLayoutProps {
  route: ProductRoute;
  dealId?: string;
  tabularId?: string;
  folderId?: string;
  recordId?: string;
  firmIntelligenceFamily?: FirmIntelligenceFamilyRoute;
  firmIntelligenceRecordKind?: FirmIntelligenceRecordKind;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
}

type WorkspaceScreen = ProductRoute | 'deal-create';
const TOP_LEVEL_SCREENS: WorkspaceScreen[] = [
  'session',
  'deals',
  'vault',
  'firm-intelligence',
];

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  route,
  dealId,
  tabularId,
  folderId,
  recordId,
  firmIntelligenceFamily,
  firmIntelligenceRecordKind,
  creatingDeal = false,
  settingsSection,
}) => {
  const setCurrentRoute = useUIStore((state) => state.setCurrentRoute);

  React.useEffect(() => {
    setCurrentRoute(route);
  }, [route, setCurrentRoute]);

  const showSidebarWithPanels = useUIStore((state) => state.workspaceUI.showSidebarWithPanels);
  const setShowSidebarWithPanels = useUIStore((state) => state.setShowSidebarWithPanels);
  const showDocPanel = useUIStore((state) => state.workspaceUI.showDocPanel);
  const showCitationPanel = useUIStore((state) => state.workspaceUI.showCitationPanel);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const sidebarCollapsed = useUIStore((state) => state.sidebar.isCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const startNewChat = useChatStore((state) => state.createConversation);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const recoverActiveStream = useChatStore((state) => state.recoverActiveStream);
  const currentWorkspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const queryClient = useQueryClient();
  const [conversationRouteReady, setConversationRouteReady] = useState(false);

  // The URL is the durable pointer to the conversation shown in Home. History
  // already writes it when a saved conversation is opened, but a newly streamed
  // conversation is assigned its authoritative id by the backend after the first
  // event. Keep that transition in the address bar as well so refresh, copied
  // links, and stream recovery reopen the same conversation.
  React.useEffect(() => {
    if (route !== 'session') return;

    const selectFromLocation = () => {
      const requestedConversationId = new URLSearchParams(window.location.search)
        .get('conversation');
      if (requestedConversationId) {
        selectConversation(requestedConversationId);
      }
    };

    selectFromLocation();
    setConversationRouteReady(true);
    window.addEventListener('popstate', selectFromLocation);
    return () => window.removeEventListener('popstate', selectFromLocation);
  }, [route, selectConversation]);

  React.useEffect(() => {
    if (route !== 'session' || !conversationRouteReady) return;

    const destination = new URL(window.location.href);
    const authoritativeConversationId = currentConversationId
      && !currentConversationId.startsWith('temp-')
      ? currentConversationId
      : null;
    if (authoritativeConversationId) {
      destination.searchParams.set('conversation', authoritativeConversationId);
    } else {
      destination.searchParams.delete('conversation');
    }
    navigateWorkspace(
      `${destination.pathname}${destination.search}${destination.hash}`,
      { replace: true },
    );
  }, [conversationRouteReady, currentConversationId, route]);

  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [dealListHeaderState, setDealListHeaderState] = useState<DealListHeaderState | null>(null);
  const [assistantContext, setAssistantContext] = useState<AssistantDealContext | null>(null);
  const [showCyrenzaSidePeek, setShowCyrenzaSidePeek] = useState(false);
  const [showConversationHistory, setShowConversationHistory] = useState(false);
  const [firmIntelligenceHeaderState, setFirmIntelligenceHeaderState] = useState<FirmIntelligenceHeaderState | null>(null);
  const [vaultHeaderState, setVaultHeaderState] = useState<VaultHeaderState | null>(null);
  const assistantDealId = assistantContext?.deal_id;
  const refreshAssistantDeal = useCallback(() => {
    if (!currentWorkspaceId || !assistantDealId) return;
    void invalidateDealExperience(
      queryClient,
      currentWorkspaceId,
      assistantDealId,
    );
  }, [assistantDealId, currentWorkspaceId, queryClient]);
  const handleDealListHeaderChange = useCallback((state: DealListHeaderState | null) => {
    setDealListHeaderState(state);
  }, []);
  const handleVaultHeaderChange = useCallback((state: VaultHeaderState | null) => {
    setVaultHeaderState(state);
  }, []);
  const handleFirmIntelligenceHeaderChange = useCallback((state: FirmIntelligenceHeaderState | null) => {
    setFirmIntelligenceHeaderState(state);
  }, []);
  const handleNewInstruction = useCallback(() => {
    startNewChat();
    setAssistantContext(null);
    setShowCyrenzaSidePeek(false);
    setShowConversationHistory(false);
    setShowDocPanel(false);
    setShowCitationPanel(false);
    navigateWorkspace('/home');
  }, [setShowCitationPanel, setShowDocPanel, startNewChat]);
  const activeScreen: WorkspaceScreen = route === 'deals' && creatingDeal ? 'deal-create' : route;

  const [mountedScreens, setMountedScreens] = useState<Set<WorkspaceScreen>>(
    () => new Set([activeScreen]),
  );

  // Prepare the four top-level work surfaces immediately after the first
  // visible screen commits. They remain mounted thereafter, so navigation is
  // a compositor-only crossfade instead of a mount/loading/unmount flash.
  React.useEffect(() => {
    React.startTransition(() => {
      setMountedScreens((current) => {
        const screens = [...TOP_LEVEL_SCREENS, activeScreen];
        if (screens.every((screen) => current.has(screen))) return current;
        return new Set([...current, ...screens]);
      });
    });
  }, [activeScreen]);

  const shouldMountScreen = (screen: WorkspaceScreen) => (
    screen === activeScreen || mountedScreens.has(screen)
  );
  const screenClassName = (screen: WorkspaceScreen, scrollable = false) => (
    `absolute inset-0 h-full w-full bg-background transition-opacity duration-[140ms] ease-out will-change-[opacity] ${
      screen === activeScreen
        ? `z-10 opacity-100 pointer-events-auto ${scrollable ? 'overflow-y-auto overscroll-none' : 'overflow-hidden'}`
        : 'z-0 opacity-0 pointer-events-none overflow-hidden'
    }`
  );

  React.useEffect(() => {
    if (route !== 'deals') setShowCyrenzaSidePeek(false);
    if (route !== 'session') setShowConversationHistory(false);
  }, [route]);

  const retainedDealId = React.useRef(dealId);
  const retainedTabularId = React.useRef(tabularId);
  const retainedFolderId = React.useRef(folderId);
  const retainedRecordId = React.useRef(recordId);
  if (activeScreen === 'deals') retainedDealId.current = dealId;
  if (activeScreen === 'tabular') retainedTabularId.current = tabularId;
  if (activeScreen === 'vault') retainedFolderId.current = folderId;
  if (activeScreen === 'firm-intelligence') retainedRecordId.current = recordId;

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
        event.preventDefault();
        toggleSidebar();
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setShowCommandPalette(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'n' && !isTyping) {
        event.preventDefault();
        handleNewInstruction();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNewInstruction, toggleSidebar]);

  const recoveredWorkspaceRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (route !== 'session') return;
    if (!currentWorkspaceId || recoveredWorkspaceRef.current === currentWorkspaceId) return;
    recoveredWorkspaceRef.current = currentWorkspaceId;
    recoverActiveStream().catch((error) => {
      console.warn('[WorkspaceLayout] Stream recovery failed:', error);
    });
  }, [currentWorkspaceId, recoverActiveStream, route]);

  const isPanelOpen = showDocPanel || showCitationPanel || showCyrenzaSidePeek || showConversationHistory;
  const previousPanelState = React.useRef(isPanelOpen);
  React.useEffect(() => {
    if (previousPanelState.current && !isPanelOpen && showSidebarWithPanels) {
      setShowSidebarWithPanels(false);
    }
    previousPanelState.current = isPanelOpen;
  }, [isPanelOpen, setShowSidebarWithPanels, showSidebarWithPanels]);

  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  ));
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const effectiveSidebarCollapsed = isPanelOpen || isMobile ? true : sidebarCollapsed;
  const sidebarWidth = effectiveSidebarCollapsed ? 48 : 280;
  const usesTabularContextLine = route === 'tabular';
  const handleSidebarToggle = () => {
    if (isPanelOpen) {
      setShowSidebarWithPanels(!showSidebarWithPanels);
      return;
    }
    toggleSidebar();
  };

  const uiHydrated = useUIHasHydrated();
  if (!uiHydrated) {
    return <div className="h-screen bg-[hsl(var(--desk-bg))]" />;
  }

  return (
    <div className="h-screen flex overflow-hidden overscroll-none bg-[hsl(var(--desk-bg))]">
      {!effectiveSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={handleSidebarToggle}
        />
      )}

      <motion.div
        className={`h-full z-50 relative flex-shrink-0 bg-[hsl(var(--sidebar-bg))] pt-2.5 ${effectiveSidebarCollapsed ? 'overflow-visible' : 'overflow-hidden'}`}
        initial={false}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <WorkspaceSidebar
          activeRoute={route}
          collapsed={effectiveSidebarCollapsed}
          onToggle={handleSidebarToggle}
          onNewInstruction={handleNewInstruction}
        />
      </motion.div>

      <div className="flex min-w-0 flex-1 overflow-hidden p-2.5">
        <div className="workspace-canvas flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background" style={isPanelOpen && !isMobile ? { minWidth: 'min(24rem, 45%)' } : undefined}>
          {!usesTabularContextLine && (
            <WorkspaceHeader
              activeRoute={route}
              creatingDeal={creatingDeal}
              settingsSection={settingsSection}
              dealId={dealId}
              dealListState={dealListHeaderState}
              firmIntelligenceState={firmIntelligenceHeaderState}
              vaultState={vaultHeaderState}
              onHistoryOpen={route === 'session' ? () => {
                setShowDocPanel(false);
                setShowCitationPanel(false);
                setShowCyrenzaSidePeek(false);
                setShowConversationHistory(true);
              } : undefined}
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
            <div className="flex flex-1 overflow-hidden relative">
              {!usesTabularContextLine && <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-background via-background/80 to-transparent z-10" />}
              <ErrorBoundary>
                <div className="relative h-full min-w-0 flex-1 overflow-hidden bg-background">
                  {shouldMountScreen('session') && (
                    <div
                      data-workspace-screen="session"
                      className={screenClassName('session')}
                      aria-hidden={activeScreen !== 'session'}
                      inert={activeScreen !== 'session'}
                    >
                      <Session initialAssistantContext={assistantContext} />
                    </div>
                  )}
                  {shouldMountScreen('deals') && (
                    <div
                      data-workspace-screen="deals"
                      className={screenClassName('deals')}
                      aria-hidden={activeScreen !== 'deals'}
                      inert={activeScreen !== 'deals'}
                    >
                      <Deals
                        dealId={retainedDealId.current}
                        onDealListHeaderChange={handleDealListHeaderChange}
                        onAssistantContextChange={setAssistantContext}
                      />
                    </div>
                  )}
                  {shouldMountScreen('tabular') && (
                    <div
                      data-workspace-screen="tabular"
                      className={screenClassName('tabular')}
                      aria-hidden={activeScreen !== 'tabular'}
                      inert={activeScreen !== 'tabular'}
                    >
                      {retainedTabularId.current ? (
                        <TabularWorkspace
                          tabularId={retainedTabularId.current}
                          onAssistantContextChange={setAssistantContext}
                          onAssistantOpen={() => {
                            setShowDocPanel(false);
                            setShowCitationPanel(false);
                            setShowCyrenzaSidePeek(true);
                          }}
                        />
                      ) : null}
                    </div>
                  )}
                  {shouldMountScreen('deal-create') && (
                    <div
                      data-workspace-screen="deal-create"
                      className={screenClassName('deal-create')}
                      aria-hidden={activeScreen !== 'deal-create'}
                      inert={activeScreen !== 'deal-create'}
                    >
                      <DealCreate />
                    </div>
                  )}
                  {shouldMountScreen('vault') && (
                    <div
                      data-workspace-screen="vault"
                      className={screenClassName('vault')}
                      aria-hidden={activeScreen !== 'vault'}
                      inert={activeScreen !== 'vault'}
                    >
                      <Vault
                        folderId={retainedFolderId.current}
                        isActive={activeScreen === 'vault'}
                        onVaultHeaderChange={handleVaultHeaderChange}
                      />
                    </div>
                  )}
                  {shouldMountScreen('firm-intelligence') && (
                    <div
                      data-workspace-screen="firm-intelligence"
                      className={screenClassName('firm-intelligence')}
                      aria-hidden={activeScreen !== 'firm-intelligence'}
                      inert={activeScreen !== 'firm-intelligence'}
                    >
                      <FirmIntelligence
                        recordId={retainedRecordId.current}
                        family={firmIntelligenceFamily ?? 'standards'}
                        recordKind={firmIntelligenceRecordKind}
                        onFirmIntelligenceHeaderChange={handleFirmIntelligenceHeaderChange}
                      />
                    </div>
                  )}
                  {shouldMountScreen('settings') && (
                    <div
                      data-workspace-screen="settings"
                      className={screenClassName('settings', true)}
                      aria-hidden={activeScreen !== 'settings'}
                      inert={activeScreen !== 'settings'}
                    >
                      {settingsSection === 'connectors' ? (
                        <Connections />
                      ) : (
                        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
                          <AccountSettingsSection />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ErrorBoundary>
              <div aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />
            </div>
          </div>
        </div>

        <AIChatSidePeek
          isOpen={showCyrenzaSidePeek && (!isMobile || (!showDocPanel && !showCitationPanel))}
          onClose={() => setShowCyrenzaSidePeek(false)}
          onTurnComplete={refreshAssistantDeal}
          assistantContext={assistantContext}
          docked={!isMobile}
        />
        <ConversationHistoryPanel
          isOpen={showConversationHistory && (!isMobile || (!showDocPanel && !showCitationPanel))}
          onClose={() => setShowConversationHistory(false)}
          docked={!isMobile}
        />
        <DocPanel
          isOpen={showDocPanel && (!isMobile || !showCitationPanel)}
          onClose={closeDocPanel}
          docked={!isMobile}
        />
        <CitationPanel isOpen={showCitationPanel} onClose={closeCitationPanel} docked={!isMobile} />
      </div>

      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
    </div>
  );
};
