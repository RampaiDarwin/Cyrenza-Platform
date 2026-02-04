import { Metadata } from 'next';
import VaultPage from '@/views/platform/records/Vault';

export const metadata: Metadata = {
  title: 'Vault',
  description: 'Secure document storage for your AI Knowledge Worker sessions.',
};

export default function Vault() {
  return <VaultPage />;
}
