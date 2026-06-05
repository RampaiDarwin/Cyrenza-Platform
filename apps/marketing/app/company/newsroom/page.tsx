import { Metadata } from 'next';
import Newsroom from '@/views/Newsroom';

export const metadata: Metadata = {
  title: 'Cyrenza Newsroom, Announcements and Press',
  description: 'Company announcements, milestones and press resources from Cyrenza.',
};

export default function NewsroomPage() {
  return <Newsroom />;
}
