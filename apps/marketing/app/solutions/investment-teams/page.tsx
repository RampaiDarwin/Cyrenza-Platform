import { Metadata } from 'next';
import InvestmentTeamsSolutions from '@/views/solutions/InvestmentTeams';

export const metadata: Metadata = {
  title: 'Solutions for Investment Teams',
  description:
    'From data room to a cited IC memo. Cyrenza abstracts the leases, underwrites the deal with every input traceable, and drafts the memo your committee signs.',
};

export default function InvestmentTeamsPage() {
  return <InvestmentTeamsSolutions />;
}
