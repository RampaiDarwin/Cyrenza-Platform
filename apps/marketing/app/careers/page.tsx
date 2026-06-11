import { Metadata } from 'next';
import { Careers } from '@/views/Careers';

export const metadata: Metadata = {
  title: 'Careers — Build the AI Platform for Commercial Real Estate',
  description: 'Join the team building the AI platform for commercial real estate — deal documents in, cited and signable memos out.',
};

export default function CareersPage() {
  return <Careers />;
}
