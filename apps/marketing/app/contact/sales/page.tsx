import { Metadata } from 'next';
import { TalkToSales } from '@/views/TalkToSales';

export const metadata: Metadata = {
  title: 'Contact Sales',
  description: 'Get in touch with our sales team to learn how Cyrenza AI Knowledge Workers can transform your business.',
};

export default function TalkToSalesPage() {
  return <TalkToSales />;
}
