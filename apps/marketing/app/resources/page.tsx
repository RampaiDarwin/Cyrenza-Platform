import { Metadata } from 'next';
import ResourcesHub from '@/views/resources/Hub';

export const metadata: Metadata = {
  title: 'Cyrenza Resources, Research and Education for Professional Firms',
  description:
    'Practical guides, regular writing on applied AI, and the LearnCyrenza education programme. How commercial real estate firms put AI to work.',
};

export default function Resources() {
  return <ResourcesHub />;
}
