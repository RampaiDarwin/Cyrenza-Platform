import { Metadata } from 'next';
import SolutionsOverview from '@/views/solutions/Overview';

export const metadata: Metadata = {
  title: 'Cyrenza Solutions, A Dedicated AI Workforce for Your Industry',
  description:
    'Cyrenza builds a complete AI workforce for each industry it serves. Choose your industry to see the specialists, workflows and deliverables built for it.',
};

export default function Solutions() {
  return <SolutionsOverview />;
}
