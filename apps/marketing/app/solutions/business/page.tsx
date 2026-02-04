import { Metadata } from 'next';
import BusinessSolutions from '@/views/solutions/Business';

export const metadata: Metadata = {
  title: 'Business',
  description: 'AI-powered business solutions with specialized Knowledge Workers for operations, strategy, and management.',
};

export default function BusinessPage() {
  return <BusinessSolutions />;
}
