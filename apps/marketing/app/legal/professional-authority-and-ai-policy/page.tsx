import { Metadata } from 'next';
import { AIPolicy } from '@/views/AIPolicy';

export const metadata: Metadata = {
  title: 'Professional Authority and AI Policy',
  description: 'How Cyrenza approaches AI, evidence, deterministic methods, professional review, and human authority.',
  alternates: { canonical: '/legal/professional-authority-and-ai-policy' },
  openGraph: { title: 'Professional Authority and AI Policy | Cyrenza', description: 'How Cyrenza approaches AI, evidence, deterministic methods, professional review, and human authority.', url: '/legal/professional-authority-and-ai-policy' },
  twitter: { card: 'summary', title: 'Professional Authority and AI Policy | Cyrenza', description: 'How Cyrenza approaches AI, evidence, deterministic methods, professional review, and human authority.' },
};

export default function ProfessionalAuthorityAndAIPolicyPage() {
  return <AIPolicy />;
}
