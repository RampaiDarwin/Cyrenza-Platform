import { Metadata } from 'next';
import WorkflowsPage from '@/views/Workflows';

export const metadata: Metadata = {
  title: 'Deal Workflows — From Rent Roll to Cited Memo',
  description:
    'See exactly what Cyrenza produces. Deal workflows for commercial real estate, each one naming the documents in, the specialist that does the work, and the cited deliverable that returns.',
};

export default function Workflows() {
  return <WorkflowsPage />;
}
