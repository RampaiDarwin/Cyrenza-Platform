import { Metadata } from 'next';
import { DataProcessingAddendum } from '@/views/DataProcessingAddendum';

export const metadata: Metadata = {
  title: 'Data Processing Addendum',
  description: 'Data Processing Addendum for the Cyrenza AI Knowledge Worker platform.',
};

export default function DataProcessingAddendumPage() {
  return <DataProcessingAddendum />;
}
