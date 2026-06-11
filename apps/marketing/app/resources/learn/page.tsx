import { Metadata } from 'next';
import LearnCyrenza from '@/views/resources/LearnCyrenza';

export const metadata: Metadata = {
  title: 'LearnCyrenza, A Professional AI Education Programme',
  description:
    'A five-stage AI education programme for deal professionals — how to work well with AI on real deliverables. Hosted at learn.cyrenza.com.',
};

export default function Learn() {
  return <LearnCyrenza />;
}
