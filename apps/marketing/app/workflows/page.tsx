import { Metadata } from 'next';
import WorkflowsPage from '@/views/Workflows';

export const metadata: Metadata = {
  title: 'Cyrenza Workflows, From Input to Finished Deliverable',
  description:
    'See exactly what Cyrenza produces. Flagship workflows across every industry, each one naming the input, the specialist and the finished deliverable.',
};

export default function Workflows() {
  return <WorkflowsPage />;
}
