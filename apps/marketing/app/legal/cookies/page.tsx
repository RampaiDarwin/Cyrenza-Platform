import { Metadata } from 'next';
import { CookiePolicy } from '@/views/CookiePolicy';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Cookie Policy for Cyrenza.',
  alternates: { canonical: '/legal/cookies' },
  openGraph: { title: 'Cookie Policy | Cyrenza', description: 'Cookie Policy for Cyrenza.', url: '/legal/cookies' },
  twitter: { card: 'summary', title: 'Cookie Policy | Cyrenza', description: 'Cookie Policy for Cyrenza.' },
};

export default function CookiesPage() {
  return <CookiePolicy />;
}
