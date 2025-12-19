import { useWorkspaceStore } from '@/stores/workspaceStore';
import { ConnectedIntegrations } from './ConnectedIntegrations';
import { AvailableIntegrations } from './AvailableIntegrations';
import { IntegrationSettings } from './IntegrationSettings';

export function IntegrationsModule() {
  const { currentView } = useWorkspaceStore();

  const renderCurrentView = () => {
    switch (currentView) {
      case 'connected':
        return <ConnectedIntegrations />;
      case 'available':
        return <AvailableIntegrations />;
      case 'settings':
        return <IntegrationSettings />;
      default:
        return <ConnectedIntegrations />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {renderCurrentView()}
    </div>
  );
}
