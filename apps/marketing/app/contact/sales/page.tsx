import { Metadata } from 'next';
import { TalkToSales } from '@/views/TalkToSales';

export const metadata: Metadata = {
  title: 'Contact Sales',
  description: 'Send us a rent roll. Get back a cited memo. Talk to us about a pilot for your investment team, REIT, or lending desk.',
};

export default function TalkToSalesPage() {
  return <TalkToSales />;
}
