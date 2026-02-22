import { Metadata } from 'next';
import { Legal } from '@/views/Legal';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'Cyrenza legal resource center — agreements, policies, and addenda governing the use of the Cyrenza platform and services.',
};

export default function LegalPage() {
  return <Legal />;
}
