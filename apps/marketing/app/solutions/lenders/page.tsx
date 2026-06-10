import { Metadata } from 'next';
import LendersSolutions from '@/views/solutions/Lenders';

export const metadata: Metadata = {
  title: 'Solutions for Lenders',
  description:
    'Borrower packages into credit memos your committee can sign — DSCR, debt yield and LTV sized from the documents, every figure traced to its source.',
};

export default function LendersPage() {
  return <LendersSolutions />;
}
