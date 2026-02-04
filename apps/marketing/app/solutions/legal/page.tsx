import { Metadata } from 'next';
import LegalSolutions from '@/views/solutions/Legal';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'AI-powered legal solutions with specialized Knowledge Workers for contracts, compliance, and document review.',
};

export default function LegalPage() {
  return <LegalSolutions />;
}
