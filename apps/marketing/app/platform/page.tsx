import { Metadata } from 'next';
import PlatformOverview from '@/views/platform/Overview';

export const metadata: Metadata = {
  title: 'The Cyrenza Platform, Built Around the Context Fabric',
  description:
    'The Cyrenza platform assembles your firm’s full context before any specialist begins, then executes complete workflows and returns finished work with a reasoning trail.',
};

export default function Platform() {
  return <PlatformOverview />;
}
