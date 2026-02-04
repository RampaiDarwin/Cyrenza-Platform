import { Metadata } from 'next';
import GuidesPage from '@/views/resources/Guides';

export const metadata: Metadata = {
  title: 'Guides',
  description: 'In-depth guides to help you get the most out of Cyrenza AI Knowledge Workers.',
};

export default function Guides() {
  return <GuidesPage />;
}
