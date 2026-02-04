import { Metadata } from 'next';
import WhitepapersPage from '@/views/resources/Whitepapers';

export const metadata: Metadata = {
  title: 'Whitepapers',
  description: 'Research and whitepapers on AI Knowledge Workers and enterprise automation.',
};

export default function Whitepapers() {
  return <WhitepapersPage />;
}
