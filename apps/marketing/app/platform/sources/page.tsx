import { Metadata } from 'next';
import SourcesPage from '@/views/platform/records/Sources';

export const metadata: Metadata = {
  title: 'Sources',
  description: 'Manage reference materials and data sources for your AI Knowledge Workers.',
};

export default function Sources() {
  return <SourcesPage />;
}
