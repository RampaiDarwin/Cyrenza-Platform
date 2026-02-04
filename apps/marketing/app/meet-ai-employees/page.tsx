import { Metadata } from 'next';
import { MeetAIEmployees } from '@/views/MeetAIEmployees';

export const metadata: Metadata = {
  title: 'Meet AI Employees',
  description: 'Meet our 80 specialized AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
};

export default function MeetAIEmployeesPage() {
  return <MeetAIEmployees />;
}
