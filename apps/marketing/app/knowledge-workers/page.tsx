import { Metadata } from 'next';
import { KnowledgeWorkers } from '@/views/KnowledgeWorkers';

export const metadata: Metadata = {
  title: 'AI Knowledge Workers',
  description: 'Explore our 160 specialized AI Knowledge Workers designed for your industry needs.',
};

export default function KnowledgeWorkersPage() {
  return <KnowledgeWorkers />;
}
