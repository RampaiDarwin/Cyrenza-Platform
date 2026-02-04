import { Metadata } from 'next';
import InsuranceSolutions from '@/views/solutions/Insurance';

export const metadata: Metadata = {
  title: 'Insurance',
  description: 'AI-powered insurance solutions with specialized Knowledge Workers for claims, underwriting, and risk assessment.',
};

export default function InsurancePage() {
  return <InsuranceSolutions />;
}
