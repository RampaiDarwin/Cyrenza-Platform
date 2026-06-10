import { Metadata } from 'next';
import { PlatformAgreement } from '@/views/PlatformAgreement';

export const metadata: Metadata = {
  title: 'Platform Agreement',
  description: 'Platform Agreement for the Cyrenza platform.',
};

export default function PlatformAgreementPage() {
  return <PlatformAgreement />;
}
