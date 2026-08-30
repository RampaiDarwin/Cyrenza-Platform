import { Metadata } from 'next';
import { TalkToSales } from '@/views/TalkToSales';

export const metadata: Metadata = {
  title: 'Request access',
  description: 'Tell us about your firm and the commercial real estate work your team needs to complete.',
  alternates: { canonical: '/contact-sales' },
  openGraph: {
    title: 'Request access | Cyrenza',
    description: 'Tell us about your firm and the commercial real estate work your team needs to complete.',
    url: '/contact-sales',
    images: [{ url: '/cyrenza-logo-og.png', alt: 'Cyrenza' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Request access | Cyrenza',
    description: 'Tell us about your firm and the commercial real estate work your team needs to complete.',
    images: ['/cyrenza-logo-og.png'],
  },
};

export default function ContactSalesPage() {
  return <TalkToSales />;
}
