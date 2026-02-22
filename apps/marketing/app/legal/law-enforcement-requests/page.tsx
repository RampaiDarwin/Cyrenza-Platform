import { Metadata } from 'next';
import { LawEnforcementRequests } from '@/views/LawEnforcementRequests';

export const metadata: Metadata = {
  title: 'Law Enforcement Request Policy',
  description: 'How Cyrenza responds to law enforcement and government data requests.',
};

export default function LawEnforcementRequestsPage() {
  return <LawEnforcementRequests />;
}
