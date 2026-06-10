import { Metadata } from 'next';
import ArtifactsPage from '@/views/platform/records/Artifacts';

export const metadata: Metadata = {
  title: 'Artifacts',
  description: 'Access the deliverables your Workers produce — lease abstracts, underwriting models, cited memos.',
};

export default function Artifacts() {
  return <ArtifactsPage />;
}
