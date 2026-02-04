import { Metadata } from 'next';
import { About } from '@/views/About';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about Cyrenza and our mission to transform businesses with AI Knowledge Workers.',
};

export default function AboutPage() {
  return <About />;
}
