import { Metadata } from 'next';
import { AcceptableUsePolicy } from '@/views/AcceptableUsePolicy';

export const metadata: Metadata = {
  title: 'Acceptable Use Policy',
  description: 'Acceptable Use Policy for the Cyrenza AI Knowledge Worker platform.',
};

export default function AcceptableUsePolicyPage() {
  return <AcceptableUsePolicy />;
}
