import { Metadata } from 'next';
import { SupportAndServiceLevelTerms } from '@/views/SupportAndServiceLevelTerms';

export const metadata: Metadata = {
  title: 'Support and Service Level Terms',
  description: 'Support and Service Level Terms for the Cyrenza AI Knowledge Worker platform.',
};

export default function SupportAndServiceLevelTermsPage() {
  return <SupportAndServiceLevelTerms />;
}
