import { Metadata } from 'next';
import VaultPage from '@/views/platform/records/Vault';

export const metadata: Metadata = {
  title: 'Vault',
  description: 'Secure, tenant-isolated storage for deal documents and prior deliverables.',
};

export default function Vault() {
  return <VaultPage />;
}
