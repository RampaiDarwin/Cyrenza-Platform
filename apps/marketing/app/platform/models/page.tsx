import { Metadata } from 'next';
import ModelsPage from '@/views/platform/Models';

export const metadata: Metadata = {
  title: 'Models',
  description: 'Explore the AI models powering Cyrenza Knowledge Workers.',
};

export default function Models() {
  return <ModelsPage />;
}
