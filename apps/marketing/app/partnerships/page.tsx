import type { Metadata } from 'next';
import { Partnerships } from '@/views/Partnerships';

export const metadata: Metadata = {
  title: 'Partnerships',
  description: 'Work with Cyrenza to help shape professional technology for commercial real estate.',
  alternates: { canonical: '/partnerships' },
  openGraph: {
    title: 'Partnerships | Cyrenza',
    description: 'Work with Cyrenza to help shape professional technology for commercial real estate.',
    url: '/partnerships',
    images: [{ url: '/cyrenza-logo-og.png', alt: 'Cyrenza' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Partnerships | Cyrenza',
    description: 'Work with Cyrenza to help shape professional technology for commercial real estate.',
    images: ['/cyrenza-logo-og.png'],
  },
};

export default function PartnershipsPage() {
  return <Partnerships />;
}
