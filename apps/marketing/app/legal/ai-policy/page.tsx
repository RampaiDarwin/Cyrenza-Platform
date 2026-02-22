import { Metadata } from 'next';
import { AIPolicy } from '@/views/AIPolicy';

export const metadata: Metadata = {
  title: 'AI Policy',
  description: 'AI Policy for the Cyrenza AI Knowledge Worker platform.',
};

export default function AIPolicyPage() {
  return <AIPolicy />;
}
