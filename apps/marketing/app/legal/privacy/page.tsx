import { Metadata } from 'next';
import { PrivacyPolicy } from '@/views/PrivacyPolicy';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Cyrenza collects, uses, discloses, retains, and protects personal data.',
  alternates: { canonical: '/legal/privacy' },
  openGraph: { title: 'Privacy Policy | Cyrenza', description: 'How Cyrenza collects, uses, discloses, retains, and protects personal data.', url: '/legal/privacy' },
  twitter: { card: 'summary', title: 'Privacy Policy | Cyrenza', description: 'How Cyrenza collects, uses, discloses, retains, and protects personal data.' },
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
