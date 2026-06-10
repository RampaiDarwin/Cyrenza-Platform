import { Metadata } from 'next';
import SessionsPage from '@/views/platform/Sessions';

export const metadata: Metadata = {
  title: 'Sessions',
  description: 'Focused work sessions with Cyrenza deal specialists for seamless collaboration.',
};

export default function ChatPage() {
  return <SessionsPage />;
}
