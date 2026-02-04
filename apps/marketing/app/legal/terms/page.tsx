import { Metadata } from 'next';
import { TermsOfUse } from '@/views/TermsOfUse';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms of Use for the Cyrenza AI Knowledge Worker platform.',
};

export default function TermsPage() {
  return <TermsOfUse />;
}
