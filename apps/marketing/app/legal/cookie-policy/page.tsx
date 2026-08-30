import { Metadata } from 'next';
import { CookiePolicy } from '@/views/CookiePolicy';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'How Cyrenza uses cookies and similar technologies on its public website.',
  alternates: { canonical: '/legal/cookie-policy' },
  openGraph: { title: 'Cookie Policy | Cyrenza', description: 'How Cyrenza uses cookies and similar technologies on its public website.', url: '/legal/cookie-policy' },
  twitter: { card: 'summary', title: 'Cookie Policy | Cyrenza', description: 'How Cyrenza uses cookies and similar technologies on its public website.' },
};

export default function CookiePolicyPage() {
  return <CookiePolicy />;
}
