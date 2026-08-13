import React, { useCallback, useState } from 'react';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';
import type { ProductRoute } from '@/lib/product-routes';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { useChatStore, useUIStore } from '@/stores';
import { useUIHasHydrated } from '@/stores/ui/uiStore';
import AccountSettingsSection from '@/components/admin/sections/AccountSettingsSection';
import { CommandPalette } from '../ui/command/command-palette';
import CitationPanel from './CitationPanel';
import { Connections } from './Connections';
import { DealCreate } from './DealCreate';
import DocPanel from './DocPanel';
import { FirmKnowledge } from './FirmKnowledge';
import { Session } from './Session';
import { Vault } from './Vault';
import { Workflows } from './Workflows';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceSidebar } from './WorkspaceSidebar';

interface WorkspaceLayoutProps {
  route: ProductRoute;
  dealId?: string;
  folderId?: string;
  recordId?: string;
  creatingDeal?: boolean;
  settingsSection?: 'connectors';
}

type WorkspaceScreen = ProductRoute | 'deal-create';

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  route,
  dealId,
  folderId,
  recordId,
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

  const closeDocPanel = useCallback(() => setShowDocPanel(false), [setShowDocPanel]);
  const closeCitationPanel = useCallback(() => setShowCitationPanel(false), [setShowCitationPanel]);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const activeScreen: WorkspaceScreen = route === 'deals' && creatingDeal ? 'deal-create' : route;
  const mountedScreens = React.useRef<Set<WorkspaceScreen>>(new Set());
  mountedScreens.current.add(activeScreen);

  const retainedDealId = React.useRef(dealId);
  const retainedFolderId = React.useRef(folderId);
  const retainedRecordId = React.useRef(recordId);
  if (activeScreen === 'deals') retainedDealId.current = dealId;
  if (activeScreen === 'vault') retainedFolderId.current = folderId;
  if (activeScreen === 'firm-knowledge') retainedRecordId.current = recordId;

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

  const streamRecoveryRanRef = React.useRef(false);
  React.useEffect(() => {
    if (route !== 'session') return;
    if (streamRecoveryRanRef.current) return;
    streamRecoveryRanRef.current = true;
    recoverActiveStream().catch((error) => {
      console.warn('[WorkspaceLayout] Stream recovery failed:', error);
    });
  }, [recoverActiveStream, route]);

  const isPanelOpen = showDocPanel || showCitationPanel;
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
  const sidebarWidth = effectiveSidebarCollapsed ? 52 : 280;
  const panelSidebarOffset = showSidebarWithPanels ? 56 : 0;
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

      <div
        className="h-full z-50 relative flex-shrink-0 bg-[hsl(var(--sidebar-bg))] pt-2.5 transition-all duration-300 ease-out"
        style={{ width: sidebarWidth, minWidth: sidebarWidth }}
      >
        <WorkspaceSidebar
          activeRoute={route}
          collapsed={effectiveSidebarCollapsed}
          onToggle={handleSidebarToggle}
        />
      </div>

      <div className="flex min-w-0 flex-1 overflow-hidden gap-2.5 p-2.5">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
          <WorkspaceHeader activeRoute={route} creatingDeal={creatingDeal} />
          <div
            className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-background ${!isDocPanelDragging ? 'transition-[margin] duration-500 ease-out' : ''}`}
            style={{
              marginRight: showDocPanel && showCitationPanel
                ? `calc(75vw - ${panelSidebarOffset * 1.5}px)`
                : showDocPanel
                  ? `calc(${docPanelWidth}vw - ${panelSidebarOffset}px)`
                  : showCitationPanel
                    ? `calc(50vw - ${panelSidebarOffset / 2}px)`
                    : 0,
            }}
          >
            <div className="flex-1 overflow-hidden relative">
              <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-background via-background/80 to-transparent z-10" />
              <ErrorBoundary>
                <div className="h-full w-full overflow-hidden">
                  {mountedScreens.current.has('session') && (
                    <div className={activeScreen === 'session' ? 'h-full w-full' : 'hidden'} aria-hidden={activeScreen !== 'session'}>
                      <Session />
                    </div>
                  )}
                  {mountedScreens.current.has('deals') && (
                    <div className={activeScreen === 'deals' ? 'h-full w-full' : 'hidden'} aria-hidden={activeScreen !== 'deals'}>
                      <Workflows dealId={retainedDealId.current} />
                    </div>
                  )}
                  {mountedScreens.current.has('deal-create') && (
                    <div className={activeScreen === 'deal-create' ? 'h-full w-full' : 'hidden'} aria-hidden={activeScreen !== 'deal-create'}>
                      <DealCreate />
                    </div>
                  )}
                  {mountedScreens.current.has('vault') && (
                    <div className={activeScreen === 'vault' ? 'h-full w-full' : 'hidden'} aria-hidden={activeScreen !== 'vault'}>
                      <Vault folderId={retainedFolderId.current} />
                    </div>
                  )}
                  {mountedScreens.current.has('firm-knowledge') && (
                    <div className={activeScreen === 'firm-knowledge' ? 'h-full w-full' : 'hidden'} aria-hidden={activeScreen !== 'firm-knowledge'}>
                      <FirmKnowledge recordId={retainedRecordId.current} />
                    </div>
                  )}
                  {mountedScreens.current.has('settings') && (
                    <div className={activeScreen === 'settings' ? 'h-full overflow-y-auto overscroll-none bg-background' : 'hidden'} aria-hidden={activeScreen !== 'settings'}>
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
      </div>

      <DocPanel isOpen={showDocPanel} onClose={closeDocPanel} />
      <CitationPanel isOpen={showCitationPanel} onClose={closeCitationPanel} />
      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
    </div>
  );
};
