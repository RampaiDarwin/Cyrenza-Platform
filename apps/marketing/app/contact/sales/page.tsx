import { Metadata } from 'next';
import { TalkToSales } from '@/views/TalkToSales';

export const metadata: Metadata = {
  title: 'Request access',
  description: 'Request access to a measured Cyrenza design partnership for eligible commercial real estate acquisition assignments.',
  alternates: { canonical: '/contact/sales' },
  openGraph: {
    title: 'Request access | Cyrenza',
    description: 'Request access to a measured Cyrenza design partnership for eligible commercial real estate acquisition assignments.',
    url: '/contact/sales',
    images: [{ url: '/cyrenza-logo-og.png', alt: 'Cyrenza' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Request access | Cyrenza',
    description: 'Request access to a measured Cyrenza design partnership.',
    images: ['/cyrenza-logo-og.png'],
  },
};

export default function TalkToSalesPage() {
  return <TalkToSales />;
}
