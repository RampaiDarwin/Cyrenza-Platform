import { Metadata } from 'next';
import { Pricing } from '@/views/Pricing';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Pilot pricing on request. Cyrenza is launching with a small number of CRE design partners — investment teams, REITs, and lenders.',
};

export default function PricingPage() {
  return <Pricing />;
}
