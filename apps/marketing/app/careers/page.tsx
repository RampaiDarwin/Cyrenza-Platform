import { Metadata } from 'next';
import { Careers } from '@/views/Careers';

export const metadata: Metadata = {
  title: 'Careers — Build the Future of Professional AI | Cyrenza',
  description: 'Join the team building AI Knowledge Workers purpose-built for finance, legal, real estate, insurance, consulting, marketing, and business operations.',
};

export default function CareersPage() {
  return <Careers />;
}
