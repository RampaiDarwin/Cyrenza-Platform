import { Metadata } from 'next';
import { Pricing } from '@/views/Pricing';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Flexible pricing plans for Cyrenza AI Knowledge Workers. Choose the plan that fits your business needs.',
};

export default function PricingPage() {
  return <Pricing />;
}
