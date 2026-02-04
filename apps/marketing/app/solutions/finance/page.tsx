import { Metadata } from 'next';
import FinanceSolutions from '@/views/solutions/Finance';

export const metadata: Metadata = {
  title: 'Finance',
  description: 'AI-powered finance solutions with specialized Knowledge Workers for analysis, reporting, and risk management.',
};

export default function FinancePage() {
  return <FinanceSolutions />;
}
