import { Metadata } from 'next';
import RealEstateSolutions from '@/views/solutions/RealEstate';

export const metadata: Metadata = {
  title: 'Real Estate',
  description: 'AI-powered real estate solutions with specialized Knowledge Workers for residential property management and sales.',
};

export default function RealEstatePage() {
  return <RealEstateSolutions />;
}
