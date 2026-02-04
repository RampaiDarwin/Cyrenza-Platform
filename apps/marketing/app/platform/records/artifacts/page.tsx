import { Metadata } from 'next';
import ArtifactsPage from '@/views/platform/records/Artifacts';

export const metadata: Metadata = {
  title: 'Artifacts',
  description: 'Access AI-generated documents and outputs from your Knowledge Workers.',
};

export default function Artifacts() {
  return <ArtifactsPage />;
}
