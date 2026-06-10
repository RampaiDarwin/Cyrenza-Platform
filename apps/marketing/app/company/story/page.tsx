import { Metadata } from 'next';
import { OurStory } from '@/views/OurStory';

export const metadata: Metadata = {
  title: 'Our Story',
  description: 'Why we built Cyrenza, how we think about specialisation, and what we believe about the future of professional work in commercial real estate.',
};

export default function StoryPage() {
  return <OurStory />;
}
