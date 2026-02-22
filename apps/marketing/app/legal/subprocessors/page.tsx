import { Metadata } from 'next';
import { Subprocessors } from '@/views/Subprocessors';

export const metadata: Metadata = {
  title: 'Subprocessor List',
  description: 'Third-party subprocessors engaged by Cyrenza.',
};

export default function SubprocessorsPage() {
  return <Subprocessors />;
}
