import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import type {
  DealDestination,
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
import { DealCreate } from './DealCreate';
import { AIChatSidePeek } from './AIChatSidePeek';
import DocPanel from './DocPanel';
import { FirmIntelligence } from './FirmIntelligence';
import { FirmPolicyManager } from './FirmPolicyManager';
import { Session } from './Session';
import { Vault } from './Vault';
import { Deals } from './Deals';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import type { DealListHeaderState, DealRoomHeaderState } from './deal-navigation';
import type { FirmIntelligenceHeaderState } from './firm-intelligence-navigation';
import type { VaultHeaderState } from './vault-navigation';

interface WorkspaceLayoutProps {
  route: ProductRoute;
  dealId?: string;
  dealDestination?: DealDestination;
  professionalWorkId?: string;
  decisionPackageId?: string;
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
  dealDestination,
  professionalWorkId,
  decisionPackageId,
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
  const docPanelWidth = useUIStore((state) => state.workspaceUI.docPanelWidth);
  const isDocPanelDragging = useUIStore((state) => state.workspaceUI.docPanelDragging);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const sidebarCollapsed = useUIStore((state) => state.sidebar.isCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const startNewChat = useChatStore((state) => state.createConversation);
  const recoverActiveStream = useChatStore((state) => state.recoverActiveStream);
  const currentWorkspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const queryClient = useQueryClient();

  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [dealListHeaderState, setDealListHeaderState] = useState<DealListHeaderState | null>(null);
  const [dealRoomHeaderState, setDealRoomHeaderState] = useState<DealRoomHeaderState | null>(null);
  const [assistantContext, setAssistantContext] = useState<AssistantDealContext | null>(null);
  const [showCyrenzaSidePeek, setShowCyrenzaSidePeek] = useState(false);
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
  const handleDealRoomHeaderChange = useCallback((state: DealRoomHeaderState | null) => {
    setDealRoomHeaderState(state);
  }, []);
  const handleVaultHeaderChange = useCallback((state: VaultHeaderState | null) => {
    setVaultHeaderState(state);
  }, []);
  const handleFirmIntelligenceHeaderChange = useCallback((state: FirmIntelligenceHeaderState | null) => {
    setFirmIntelligenceHeaderState(state);
  }, []);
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
  }, [route]);

  const retainedDealId = React.useRef(dealId);
  const retainedFolderId = React.useRef(folderId);
  const retainedRecordId = React.useRef(recordId);
  if (activeScreen === 'deals') retainedDealId.current = dealId;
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
        startNewChat();
        navigateWorkspace('/home');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startNewChat, toggleSidebar]);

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
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const effectiveSidebarCollapsed = isPanelOpen || isMobile ? true : sidebarCollapsed;
  const sidebarWidth = effectiveSidebarCollapsed ? 48 : 280;
  const panelSidebarOffset = showSidebarWithPanels ? 56 : 0;
  const panelMarginRight = isMobile
    ? 0
    : showDocPanel && showCitationPanel
      ? `calc(37.5vw + min(480px, 100vw) - ${panelSidebarOffset * 1.5}px)`
      : showDocPanel
        ? `calc(${docPanelWidth}vw - ${panelSidebarOffset}px)`
        : showCitationPanel
          ? `calc(min(480px, 100vw) - ${panelSidebarOffset / 2}px)`
          : 0;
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
        />
      </motion.div>

      <div className="flex min-w-0 flex-1 overflow-hidden p-2.5">
        <div className="workspace-canvas flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
          <WorkspaceHeader
            activeRoute={route}
            creatingDeal={creatingDeal}
            settingsSection={settingsSection}
            dealId={dealId}
            dealDestination={dealDestination}
            dealListState={dealListHeaderState}
            dealRoomState={dealRoomHeaderState}
            firmIntelligenceState={firmIntelligenceHeaderState}
            vaultState={vaultHeaderState}
          />
          <div
            className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-background ${!isDocPanelDragging ? 'transition-[margin] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]' : ''}`}
            style={{ marginRight: panelMarginRight }}
          >
            <div className="flex flex-1 overflow-hidden relative">
              <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-background via-background/80 to-transparent z-10" />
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
                        dealDestination={dealDestination}
                        professionalWorkId={professionalWorkId}
                        decisionPackageId={decisionPackageId}
                        onDealListHeaderChange={handleDealListHeaderChange}
                        onDealRoomHeaderChange={handleDealRoomHeaderChange}
                        onAssistantContextChange={setAssistantContext}
                        onAssistantOpen={() => {
                          setShowDocPanel(false);
                          setShowCitationPanel(false);
                          setShowCyrenzaSidePeek(true);
                        }}
                      />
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
                      ) : settingsSection === 'firm-intelligence' ? (
                        <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-12 pb-6 md:px-6">
                          <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                            Govern the Standards applied across your firm.
                          </p>
                          <FirmPolicyManager />
                        </div>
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
          isOpen={showCyrenzaSidePeek}
          onClose={() => setShowCyrenzaSidePeek(false)}
          onTurnComplete={refreshAssistantDeal}
          assistantContext={assistantContext}
          docked={!isMobile}
        />
      </div>

      <DocPanel isOpen={showDocPanel} onClose={closeDocPanel} />
      <CitationPanel isOpen={showCitationPanel} onClose={closeCitationPanel} />
      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
    </div>
  );
};
