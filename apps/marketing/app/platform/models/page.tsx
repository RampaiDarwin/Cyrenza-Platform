import { Metadata } from 'next';
import ModelsPage from '@/views/platform/Models';

export const metadata: Metadata = {
  title: 'Models',
  description: 'Each task runs on the frontier model best suited to it — routed automatically.',
};

export default function Models() {
  return <ModelsPage />;
}
