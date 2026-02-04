import { Metadata } from 'next';
import { SecurityPolicy } from '@/views/SecurityPolicy';

export const metadata: Metadata = {
  title: 'Security',
  description: 'Security Policy for the Cyrenza AI Knowledge Worker platform.',
};

export default function SecurityPage() {
  return <SecurityPolicy />;
}
