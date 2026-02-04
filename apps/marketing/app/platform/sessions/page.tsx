import { Metadata } from 'next';
import SessionsPage from '@/views/platform/Sessions';

export const metadata: Metadata = {
  title: 'Sessions',
  description: 'AI-powered chat sessions with Cyrenza Knowledge Workers for seamless collaboration.',
};

export default function ChatPage() {
  return <SessionsPage />;
}
