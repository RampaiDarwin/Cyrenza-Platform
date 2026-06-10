import { Metadata } from 'next';
import ReitsAssetManagersSolutions from '@/views/solutions/ReitsAssetManagers';

export const metadata: Metadata = {
  title: 'Solutions for REITs & Asset Managers',
  description:
    'The portfolio, underwritten continuously. Covenants, expiries, re-underwriting and board reporting — every figure cited to its source document and page.',
};

export default function ReitsAssetManagersPage() {
  return <ReitsAssetManagersSolutions />;
}
