import { Metadata } from 'next';
import { TermsOfUse } from '@/views/TermsOfUse';

export const metadata: Metadata = {
  title: 'Website Terms of Use',
  description: 'The terms governing access to and use of Cyrenza’s public website.',
  alternates: { canonical: '/legal/website-terms-of-use' },
  openGraph: { title: 'Website Terms of Use | Cyrenza', description: 'The terms governing access to and use of Cyrenza’s public website.', url: '/legal/website-terms-of-use' },
  twitter: { card: 'summary', title: 'Website Terms of Use | Cyrenza', description: 'The terms governing access to and use of Cyrenza’s public website.' },
};

export default function WebsiteTermsOfUsePage() {
  return <TermsOfUse />;
}
