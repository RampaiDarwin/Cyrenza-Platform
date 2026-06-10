import { Metadata } from 'next';
import SolutionsOverview from '@/views/solutions/Overview';

export const metadata: Metadata = {
  title: 'Solutions — Built for the People Who Sign',
  description:
    'Cyrenza is built for commercial real estate investment teams, REITs and asset managers, and property-finance lenders — deal documents in, cited and signable memos out.',
};

export default function Solutions() {
  return <SolutionsOverview />;
}
