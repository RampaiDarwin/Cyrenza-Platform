import { Metadata } from 'next';
import EncyclopediaPage from '@/views/platform/records/Encyclopedia';

export const metadata: Metadata = {
  title: 'Encyclopedia',
  description: 'Your curated knowledge reference powered by AI Knowledge Workers.',
};

export default function Encyclopedia() {
  return <EncyclopediaPage />;
}
