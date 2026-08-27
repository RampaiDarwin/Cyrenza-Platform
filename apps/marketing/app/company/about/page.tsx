import { Metadata } from 'next';
import { About } from '@/views/About';

export const metadata: Metadata = {
  title: 'Company',
  description: 'Why Cyrenza is building a professional work system that connects commercial real estate evidence, analysis, review, and human authority.',
  alternates: { canonical: '/company/about' },
  openGraph: {
    title: 'Company | Cyrenza',
    description: 'Why Cyrenza is building a professional work system that connects commercial real estate evidence, analysis, review, and human authority.',
    url: '/company/about',
    images: [{ url: '/cyrenza-logo-og.png', alt: 'Cyrenza' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Company | Cyrenza',
    description: 'Why Cyrenza is building a professional work system for commercial real estate firms.',
    images: ['/cyrenza-logo-og.png'],
  },
};

export default function AboutPage() {
  return <About />;
}
