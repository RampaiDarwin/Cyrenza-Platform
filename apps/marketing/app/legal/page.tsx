import { Metadata } from 'next';
import { Legal } from '@/views/Legal';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'Terms and policies for Cyrenza’s website, evaluations, and future customer use.',
  alternates: { canonical: '/legal' },
  openGraph: { title: 'Legal | Cyrenza', description: 'Terms and policies for Cyrenza’s website, evaluations, and future customer use.', url: '/legal' },
  twitter: { card: 'summary', title: 'Legal | Cyrenza', description: 'Terms and policies for Cyrenza’s website, evaluations, and future customer use.' },
};

export default function LegalPage() {
  return <Legal />;
}
