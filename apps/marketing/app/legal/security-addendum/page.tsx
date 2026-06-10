import { Metadata } from 'next';
import { SecurityAddendum } from '@/views/SecurityAddendum';

export const metadata: Metadata = {
  title: 'Security Addendum',
  description: 'Security Addendum for the Cyrenza platform.',
};

export default function SecurityAddendumPage() {
  return <SecurityAddendum />;
}
