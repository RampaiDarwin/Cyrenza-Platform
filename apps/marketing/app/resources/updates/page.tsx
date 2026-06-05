import { Metadata } from 'next';
import ProductUpdates from '@/views/resources/ProductUpdates';

export const metadata: Metadata = {
  title: 'Cyrenza Product Updates, What Is New on the Platform',
  description:
    'A running record of new specialists, new workflows, new integrations and platform improvements across Cyrenza.',
};

export default function Updates() {
  return <ProductUpdates />;
}
