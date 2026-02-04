import { Metadata } from 'next';
import { PrivacyPolicy } from '@/views/PrivacyPolicy';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for the Cyrenza AI Knowledge Worker platform.',
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
