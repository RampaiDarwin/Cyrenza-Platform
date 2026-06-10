import { Metadata } from 'next';
import IntegrationsPage from '@/views/platform/Integrations';

export const metadata: Metadata = {
  title: 'Integrations',
  description: 'Connect Cyrenza with Google Workspace, Microsoft 365, Slack, and any MCP-compatible system.',
};

export default function Integrations() {
  return <IntegrationsPage />;
}
