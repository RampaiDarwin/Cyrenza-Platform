import { Metadata } from 'next';
import { Legal } from '@/views/Legal';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'The public policies governing the Cyrenza website.',
  alternates: { canonical: '/legal' },
  openGraph: { title: 'Legal | Cyrenza', description: 'The public policies governing the Cyrenza website.', url: '/legal' },
  twitter: { card: 'summary', title: 'Legal | Cyrenza', description: 'The public policies governing the Cyrenza website.' },
};

export default function LegalPage() {
  return <Legal />;
}
