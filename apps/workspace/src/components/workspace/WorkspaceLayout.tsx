import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { SidebarSimple } from '@phosphor-icons/react';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import type {
  FirmIntelligenceFamilyRoute,
  FirmIntelligenceRecordKind,
  ProductRoute,
} from '@/lib/product-routes';
import { collectionPath, workspaceRouteState } from '@/lib/product-routes';
import type { AssistantDealContext } from '@/lib/experience';
import { invalidateDealExperience } from '@/lib/experience/invalidation';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { notify } from '@/lib/notify';
import { useAuthStore, useChatStore, useUIStore } from '@/stores';
import { useUIHasHydrated } from '@/stores/ui/uiStore';
import AccountSettingsSection from '@/components/admin/sections/AccountSettingsSection';
import { FirmAccess } from './FirmAccess';
import { StandardsGovernance } from './StandardsGovernance';
import { CommandPalette } from '../ui/command/command-palette';
import CitationPanel from './CitationPanel';
import { Connections } from './Connections';
import { History } from './History';
import { DealCreate } from './DealCreate';
import { AIChatSidePeek } from './AIChatSidePeek';
import DocPanel from './DocPanel';
import { FirmIntelligence } from './FirmIntelligence';
import { TabularWorkspace } from './TabularWorkspace';
import { Session } from './Session';
import { Deals } from './Deals';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import type { FirmIntelligenceHeaderState } from './firm-intelligence-navigation';
import { useCollectionAssistant } from '@/hooks/useCollectionAssistant';
import { useCollectionExperience, useCollectionSelection } from '@/hooks/useCollections';
import { CollectionHeader } from './CollectionHeader';
import { EmptyState } from '@/components/ui/feedback/empty-state';

interface WorkspaceLayoutProps {
  route: ProductRoute;
  collectionId?: string;
  dealId?: string;
  tabularId?: string;
  folderId?: string;
  recordId?: string;
  firmIntelligenceFamily?: FirmIntelligenceFamilyRoute;
  firmIntelligenceRecordKind?: FirmIntelligenceRecordKind;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence' | 'people';
}

type WorkspaceScreen = ProductRoute | 'deal-create';
const TOP_LEVEL_SCREENS: WorkspaceScreen[] = [
  'session',
  'firm-intelligence',
];

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  route,
  collectionId,
  dealId,
  tabularId,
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
  const collectionAssistant = useCollectionAssistant(collectionId);
  const collectionSelection = useCollectionSelection(route === 'session' && !dealId);
  const selectedCollection = useCollectionExperience(!collectionId ? collectionSelection.data?.collection_id : null);
  const homeConversationRequested = route === 'session' && !collectionId && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).has('conversation');
  const [preparedHome, setPreparedHome] = useState<{ workspaceId: string; collectionId: string | null; draftId: string } | null>(null);
  React.useEffect(() => useChatStore.subscribe((state, previous) => {
    const id = state.currentConversationId;
    if (!preparedHome || !id || id.startsWith('temp-') || !state.streaming.conversationMigrated
      || previous.currentConversationId !== preparedHome.draftId
      || useAuthStore.getState().currentWorkspaceId !== preparedHome.workspaceId) return;
    // Capture promotion synchronously. A complete SSE batch can reset transient
    // streaming flags before React renders; it must not cause another draft.
    setPreparedHome((current) => current?.draftId === previous.currentConversationId ? { ...current, draftId: id } : current);
  }), [preparedHome]);
  const homeDraftReady = Boolean(collectionSelection.data && (!collectionSelection.data.collection_id || selectedCollection.collection.data)
    && preparedHome?.workspaceId === currentWorkspaceId && preparedHome.collectionId === collectionSelection.data.collection_id
    && preparedHome.draftId === currentConversationId);
  React.useEffect(() => {
    if (route !== 'session' || collectionId || dealId || homeConversationRequested) {
      setPreparedHome(null);
      return;
    }
    if (!currentWorkspaceId || !collectionSelection.data) return;
    if (collectionSelection.data.collection_id && !selectedCollection.collection.data) return;
    if (homeDraftReady) return;
    const current = currentConversationId ? useChatStore.getState().conversations.get(currentConversationId) : null;
    const existingDraftMatches = currentConversationId?.startsWith('temp-')
      && (current?.collection_id ?? null) === collectionSelection.data.collection_id;
    const draftId = existingDraftMatches ? currentConversationId! : startNewChat(undefined, collectionSelection.data.collection_id ? {
      collection_id: collectionSelection.data.collection_id,
      deal_id: selectedCollection.collection.data?.deal_id ?? null,
    } : undefined);
    setPreparedHome({ workspaceId: currentWorkspaceId, collectionId: collectionSelection.data.collection_id, draftId });
  }, [route, collectionId, dealId, currentWorkspaceId, currentConversationId, collectionSelection.data, selectedCollection.collection.data, homeConversationRequested, homeDraftReady, startNewChat]);
  React.useEffect(() => {
    const path = window.location.pathname;
    if (path === '/collections' || path === '/vault' || path.startsWith('/vault/') || path === '/deals') {
      navigateWorkspace('/home', { replace: true });
    }
  }, [route]);

  // The URL is the durable pointer to the conversation shown in Home. History
  // already writes it when a saved conversation is opened, but a newly streamed
  // conversation is assigned its authoritative id by the backend after the first
  // event. Keep that transition in the address bar as well so refresh, copied
  // links, and stream recovery reopen the same conversation.
  React.useEffect(() => {
    // On a cold link the workspace is resolved after this shell mounts. A
    // pre-hydration read is correctly discarded by the store's scope guard;
    // do not erase the URL or consider that read the completed restoration.
    if (route !== 'session' || !currentWorkspaceId || collectionId) return;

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
    window.addEventListener('cyrenza:navigate', selectFromLocation);
    return () => { window.removeEventListener('popstate', selectFromLocation); window.removeEventListener('cyrenza:navigate', selectFromLocation); };
  }, [route, selectConversation, currentWorkspaceId, collectionId]);

  React.useEffect(() => {
    if (route !== 'session' || (collectionId ? !collectionAssistant.ready : !conversationRouteReady)) return;
    if (useChatStore.getState().currentConversationId !== currentConversationId
        || workspaceRouteState(window.location.pathname).route !== 'session') return;
    if (!collectionId && !homeConversationRequested && !homeDraftReady) return;

    const destination = new URL(window.location.href);
    const requestedConversationId = destination.searchParams.get('conversation');
    // A sidebar selection can update the URL before Collection Assistant has
    // resolved the saved conversation. Keep that durable selection intact while
    // the store still contains the previous (often local draft) conversation.
    if (requestedConversationId && requestedConversationId !== currentConversationId) return;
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
  }, [conversationRouteReady, currentConversationId, route, collectionId, collectionAssistant.ready, homeConversationRequested, homeDraftReady]);

  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [assistantContext, setAssistantContext] = useState<AssistantDealContext | null>(null);
  const [showCyrenzaSidePeek, setShowCyrenzaSidePeek] = useState(false);
  React.useEffect(() => {
    // New instruction and Deals already show the full Assistant. A panel left
    // open from Tabular or Vault must not add a second composer beside it.
    if (route === 'deals' || route === 'session') setShowCyrenzaSidePeek(false);
  }, [route, dealId]);
  const [firmIntelligenceHeaderState, setFirmIntelligenceHeaderState] = useState<FirmIntelligenceHeaderState | null>(null);
  const assistantDealId = assistantContext?.deal_id;
  const refreshAssistantDeal = useCallback(() => {
    if (!currentWorkspaceId || !assistantDealId) return;
    void invalidateDealExperience(
      queryClient,
      currentWorkspaceId,
      assistantDealId,
    );
  }, [assistantDealId, currentWorkspaceId, queryClient]);
  const handleFirmIntelligenceHeaderChange = useCallback((state: FirmIntelligenceHeaderState | null) => {
    setFirmIntelligenceHeaderState(state);
  }, []);
  const handleNewInstruction = useCallback(async () => {
    setAssistantContext(null);
    setShowCyrenzaSidePeek(false);
    setShowDocPanel(false);
    setShowCitationPanel(false);
    const account = currentWorkspaceId;
    const startingLocation = window.location.pathname + window.location.search;
    try {
      const state = useChatStore.getState();
      const local = state.currentConversationId ? state.conversations.get(state.currentConversationId) : undefined;
      const outsideDraft = state.currentConversationId?.startsWith('temp-')
        && state.messagesByConversation.has(state.currentConversationId);
      const visibleCollection = workspaceRouteState(window.location.pathname).collectionId;
      let id: string | null;
      if (visibleCollection || local || outsideDraft) {
        // Revalidate this tab's context through the canonical write boundary.
        // Another client's saved preference is not a command to switch work.
        const selected = await collectionSelection.select.mutateAsync(visibleCollection ?? local?.collection_id ?? null);
        id = selected.collection_id;
      } else {
        const selected = await collectionSelection.refetch();
        if (selected.isError || !selected.data) { notify.error('Your selected Collection could not be checked. Try again.'); return; }
        id = selected.data.collection_id;
      }
      if (useAuthStore.getState().currentWorkspaceId !== account
          || window.location.pathname + window.location.search !== startingLocation) return;
      if (id) {
        startNewChat(undefined, { collection_id: id });
        navigateWorkspace(collectionPath(id));
      } else {
        startNewChat();
        navigateWorkspace('/home');
      }
    } catch { notify.error('Your selected Collection could not be checked. Try again.'); }
  }, [collectionSelection, currentWorkspaceId, setShowCitationPanel, setShowDocPanel, startNewChat]);
  const activeScreen: WorkspaceScreen = route === 'deals' && creatingDeal ? 'deal-create' : route;

  const [mountedScreens, setMountedScreens] = useState<Set<WorkspaceScreen>>(
    () => new Set([activeScreen]),
  );

  // Prepare the top-level work surfaces immediately after the first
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
    setShowCyrenzaSidePeek(route === 'tabular');
    if (route === 'history') {
      setShowDocPanel(false);
      setShowCitationPanel(false);
    }
  }, [route, setShowCitationPanel, setShowDocPanel]);

  const retainedDealId = React.useRef(dealId);
  const retainedTabularId = React.useRef(tabularId);
  const retainedRecordId = React.useRef(recordId);
  if (activeScreen === 'deals') retainedDealId.current = dealId;
  if (activeScreen === 'tabular') retainedTabularId.current = tabularId;
  if (activeScreen === 'firm-intelligence') retainedRecordId.current = recordId;

  const recoveredWorkspaceRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (route !== 'session') return;
    if (!currentWorkspaceId || recoveredWorkspaceRef.current === currentWorkspaceId) return;
    recoveredWorkspaceRef.current = currentWorkspaceId;
    recoverActiveStream().catch((error) => {
      console.warn('[WorkspaceLayout] Stream recovery failed:', error);
    });
  }, [currentWorkspaceId, recoverActiveStream, route]);

  const isPanelOpen = showDocPanel || showCitationPanel || showCyrenzaSidePeek;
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => { setMobileSidebarOpen(false); }, [route, collectionId, dealId, tabularId]);

  const effectiveSidebarCollapsed = isMobile
    ? !mobileSidebarOpen
    : isPanelOpen ? !showSidebarWithPanels : sidebarCollapsed;
  const sidebarWidth = effectiveSidebarCollapsed || isMobile ? 0 : 280;
  const usesTabularContextLine = route === 'tabular';
  const handleSidebarToggle = useCallback(() => {
    if (isMobile) {
      setMobileSidebarOpen((open) => !open);
      return;
    }
    if (isPanelOpen) {
      setShowSidebarWithPanels(!showSidebarWithPanels);
      return;
    }
    toggleSidebar();
  }, [isMobile, isPanelOpen, setShowSidebarWithPanels, showSidebarWithPanels, toggleSidebar]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
        event.preventDefault();
        handleSidebarToggle();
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
  }, [handleNewInstruction, handleSidebarToggle]);

  const uiHydrated = useUIHasHydrated();
  if (!uiHydrated) {
    return <div className="h-screen bg-[hsl(var(--desk-bg))]" />;
  }

  return (
    <div className="h-screen flex overflow-hidden overscroll-none bg-[hsl(var(--desk-bg))]">
      <div className="workspace-sidebar-toggle">
        <button type="button" aria-label={effectiveSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!effectiveSidebarCollapsed} aria-controls="workspace-sidebar" onClick={handleSidebarToggle}
          className="ui-control-copy flex h-8 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30">
          <SidebarSimple aria-hidden="true" className="workspace-control-icon h-4 w-4" />
        </button>
      </div>
      {isMobile && !effectiveSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/30 z-30"
          onClick={handleSidebarToggle}
        />
      )}

      <motion.div
        id="workspace-sidebar"
        data-workspace-sidebar=""
        aria-hidden={effectiveSidebarCollapsed}
        inert={effectiveSidebarCollapsed}
        className={`h-full z-40 flex-shrink-0 overflow-hidden bg-[hsl(var(--sidebar-bg))] ${isMobile ? 'absolute inset-y-0 left-0' : 'relative'}`}
        style={isMobile ? { maxWidth: 'calc(100vw - 64px)' } : undefined}
        initial={false}
        animate={{ width: isMobile && !effectiveSidebarCollapsed ? 280 : sidebarWidth }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={`h-full pt-2 ${isMobile ? 'w-[min(280px,calc(100vw_-_64px))]' : 'w-[280px]'}`}>
          <WorkspaceSidebar
            activeRoute={route}
            collapsed={false}
            onToggle={handleSidebarToggle}
            onNewInstruction={handleNewInstruction}
          />
        </div>
      </motion.div>

      <div className={`relative flex min-w-0 flex-1 overflow-hidden p-1.5 ${isMobile ? 'transition-transform duration-[220ms] ease-out' : ''}`}
        style={isMobile && !effectiveSidebarCollapsed ? { transform: 'translateX(min(280px, calc(100vw - 64px)))', zIndex: 50 } : undefined}>
        <div className={`workspace-canvas relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background ${effectiveSidebarCollapsed ? 'workspace-canvas-toggle-inset' : ''}`} style={isPanelOpen && !isMobile ? { minWidth: 'min(24rem, 45%)' } : undefined}>
          {!usesTabularContextLine && collectionId && collectionAssistant.collection.data && !collectionAssistant.collection.isError ? (
            <CollectionHeader key={collectionId} collection={collectionAssistant.collection.data} />
          ) : !usesTabularContextLine && (
            <WorkspaceHeader
              activeRoute={route}
              creatingDeal={creatingDeal}
              settingsSection={settingsSection}
              firmIntelligenceState={firmIntelligenceHeaderState}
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
                      {collectionId && !collectionAssistant.ready ? (
                        <div className="px-6 py-10 md:px-8"><EmptyState title={collectionAssistant.error ? 'Collection unavailable' : 'Opening Collection'} description={collectionAssistant.error || 'Restoring the current instruction.'} /></div>
                      ) : activeScreen === 'session' && !collectionId && !homeConversationRequested && !homeDraftReady ? (
                        <div className="px-6 py-10 md:px-8"><EmptyState title={collectionSelection.isError || selectedCollection.collection.isError ? 'Collection selection unavailable' : 'Opening New instruction'}
                          description={collectionSelection.isError || selectedCollection.collection.isError ? 'Your selected Collection could not be checked. Retry before starting work.' : 'Checking your selected Collection.'}
                          action={collectionSelection.isError || selectedCollection.collection.isError ? <button type="button" className="ui-control-copy underline" onClick={() => {
                            void collectionSelection.refetch();
                            if (collectionSelection.data?.collection_id) void selectedCollection.collection.refetch();
                          }}>Try again</button> : undefined} /></div>
                      ) : <Session isActive={activeScreen === 'session'} initialAssistantContext={collectionId ? collectionAssistant.context : assistantContext}
                        initialCollectionName={collectionId ? collectionAssistant.collection.data?.name : selectedCollection.collection.data?.name} />}
                    </div>
                  )}
                  {shouldMountScreen('history') && (
                    <div
                      data-workspace-screen="history"
                      className={screenClassName('history')}
                      aria-hidden={activeScreen !== 'history'}
                      inert={activeScreen !== 'history'}
                    >
                      <History key={currentWorkspaceId} />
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
                        isActive={activeScreen === 'deals'}
                        dealId={retainedDealId.current}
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
                          canvasSidebarSlot={effectiveSidebarCollapsed}
                          isActive={activeScreen === 'tabular'}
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
                        <div className="w-full px-6 py-10 md:px-8">
                          {settingsSection === 'people' ? <FirmAccess /> : settingsSection === 'firm-intelligence' ? <StandardsGovernance key={currentWorkspaceId} /> : <AccountSettingsSection />}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ErrorBoundary>
            </div>
          </div>
        </div>

        <AIChatSidePeek
          isOpen={showCyrenzaSidePeek && (route !== 'tabular' || assistantContext?.tabular_context?.tabular_id === tabularId) && (!isMobile || (!showDocPanel && !showCitationPanel))}
          onClose={() => setShowCyrenzaSidePeek(false)}
          onTurnComplete={refreshAssistantDeal}
          assistantContext={assistantContext}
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
