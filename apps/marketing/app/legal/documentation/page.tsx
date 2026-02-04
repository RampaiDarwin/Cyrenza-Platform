import { Metadata } from 'next';
import { Documentation } from '@/views/Documentation';

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Documentation for the Cyrenza AI Knowledge Worker platform.',
};

export default function DocumentationPage() {
  return <Documentation />;
}
