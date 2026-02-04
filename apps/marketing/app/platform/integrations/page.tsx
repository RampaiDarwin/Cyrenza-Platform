import { Metadata } from 'next';
import IntegrationsPage from '@/views/platform/Integrations';

export const metadata: Metadata = {
  title: 'Integrations',
  description: 'Connect Cyrenza AI Knowledge Workers with your existing tools and workflows.',
};

export default function Integrations() {
  return <IntegrationsPage />;
}
