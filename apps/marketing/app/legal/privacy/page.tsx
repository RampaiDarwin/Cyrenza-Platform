import { Metadata } from 'next';
import { PrivacyPolicy } from '@/views/PrivacyPolicy';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Cyrenza.',
  alternates: { canonical: '/legal/privacy' },
  openGraph: { title: 'Privacy Policy | Cyrenza', description: 'Privacy Policy for Cyrenza.', url: '/legal/privacy' },
  twitter: { card: 'summary', title: 'Privacy Policy | Cyrenza', description: 'Privacy Policy for Cyrenza.' },
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
