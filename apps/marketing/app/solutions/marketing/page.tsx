import { Metadata } from 'next';
import MarketingSolutions from '@/views/solutions/Marketing';

export const metadata: Metadata = {
  title: 'Marketing',
  description: 'AI-powered marketing solutions with specialized Knowledge Workers for campaigns, content, and analytics.',
};

export default function MarketingPage() {
  return <MarketingSolutions />;
}
