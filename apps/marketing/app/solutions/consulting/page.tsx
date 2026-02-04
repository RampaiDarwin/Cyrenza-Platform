import { Metadata } from 'next';
import ConsultingSolutions from '@/views/solutions/Consulting';

export const metadata: Metadata = {
  title: 'Consulting',
  description: 'AI-powered consulting solutions with specialized Knowledge Workers for strategy, transformation, and advisory.',
};

export default function ConsultingPage() {
  return <ConsultingSolutions />;
}
