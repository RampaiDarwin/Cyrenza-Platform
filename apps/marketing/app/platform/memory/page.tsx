import { Metadata } from 'next';
import MemoryPage from '@/views/platform/Memory';

export const metadata: Metadata = {
  title: 'Memory, Continuity Across Every Cyrenza Session',
  description:
    'Memory is the continuity layer of the Cyrenza platform, so a Knowledge Worker can pick up exactly where the last session left off.',
};

export default function Memory() {
  return <MemoryPage />;
}
