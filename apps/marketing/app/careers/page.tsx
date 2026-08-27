import { Metadata } from 'next';
import { Careers } from '@/views/Careers';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Learn about the institution Cyrenza is building and the people required to build governed professional work for commercial real estate.',
  alternates: { canonical: '/careers' },
  openGraph: {
    title: 'Careers | Cyrenza',
    description: 'Learn about the institution Cyrenza is building and the people required to build governed professional work for commercial real estate.',
    url: '/careers',
    images: [{ url: '/cyrenza-logo-og.png', alt: 'Cyrenza' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Careers | Cyrenza',
    description: 'Learn about the institution Cyrenza is building.',
    images: ['/cyrenza-logo-og.png'],
  },
};

export default function CareersPage() {
  return <Careers />;
}
