import { Metadata } from 'next';
import EncyclopediaPage from '@/views/platform/records/Encyclopedia';

export const metadata: Metadata = {
  title: 'Encyclopedia',
  description: 'Your curated knowledge reference — the firm standards and definitions your Workers cite.',
};

export default function Encyclopedia() {
  return <EncyclopediaPage />;
}
