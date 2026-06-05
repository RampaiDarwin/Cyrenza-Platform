import { Metadata } from 'next';
import LearnCyrenza from '@/views/resources/LearnCyrenza';

export const metadata: Metadata = {
  title: 'LearnCyrenza, A Professional AI Education Programme',
  description:
    'A five-stage AI education programme for professionals in consulting, legal, insurance and other knowledge-work fields. Hosted at learn.cyrenza.com.',
};

export default function Learn() {
  return <LearnCyrenza />;
}
