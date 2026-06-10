import { Metadata } from 'next';
import { About } from '@/views/About';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about Cyrenza — the AI platform for commercial real estate, built for investment teams, REITs, and lenders.',
};

export default function AboutPage() {
  return <About />;
}
