import { Metadata } from 'next';
import CommercialRealEstateSolutions from '@/views/solutions/CommercialRealEstate';

export const metadata: Metadata = {
  title: 'Commercial Real Estate',
  description: 'AI-powered commercial real estate solutions with specialized Knowledge Workers for CRE investment and management.',
};

export default function CommercialRealEstatePage() {
  return <CommercialRealEstateSolutions />;
}
