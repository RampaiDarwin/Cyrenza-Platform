import { Metadata } from 'next';
import RealEstateSolutions from '@/views/solutions/RealEstate';

export const metadata: Metadata = {
  title: 'AI for Residential Real Estate, 14 Specialists Built for Brokerages',
  description: 'A workforce of 14 Cyrenza specialists for residential brokerages and investors. Valuation, listing optimisation, buyer intelligence and transaction coordination.',
};

export default function RealEstatePage() {
  return <RealEstateSolutions />;
}
