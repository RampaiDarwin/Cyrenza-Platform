import { Metadata } from 'next';
import ContextFabric from '@/views/platform/ContextFabric';

export const metadata: Metadata = {
  title: 'The Cyrenza Context Fabric, Context Before Computation',
  description:
    'The Context Fabric assembles your firm’s documents, knowledge, terminology and standards into a complete brief before any Knowledge Worker begins a task.',
};

export default function ContextFabricPage() {
  return <ContextFabric />;
}
