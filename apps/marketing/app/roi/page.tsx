import { Metadata } from 'next';
import ROIPage from '@/views/ROI';

export const metadata: Metadata = {
  title: 'The Cyrenza ROI, Execution Capacity, Not Just Time Saved',
  description:
    'Cyrenza is measured by the finished work a team can produce. See how to build the business case for an AI workforce in your firm.',
};

export default function ROI() {
  return <ROIPage />;
}
