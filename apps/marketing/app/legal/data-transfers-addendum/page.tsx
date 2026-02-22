import { Metadata } from 'next';
import { DataTransfersAddendum } from '@/views/DataTransfersAddendum';

export const metadata: Metadata = {
  title: 'Data Transfers Addendum',
  description: 'Data Transfers Addendum for the Cyrenza AI Knowledge Worker platform.',
};

export default function DataTransfersAddendumPage() {
  return <DataTransfersAddendum />;
}
