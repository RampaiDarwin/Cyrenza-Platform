import { Metadata } from 'next';
import { TermsOfUse } from '@/views/TermsOfUse';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms of Use for Cyrenza.',
  alternates: { canonical: '/legal/terms' },
  openGraph: { title: 'Terms of Use | Cyrenza', description: 'Terms of Use for Cyrenza.', url: '/legal/terms' },
  twitter: { card: 'summary', title: 'Terms of Use | Cyrenza', description: 'Terms of Use for Cyrenza.' },
};

export default function TermsPage() {
  return <TermsOfUse />;
}
