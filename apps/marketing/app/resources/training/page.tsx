import { Metadata } from 'next';
import TrainingPage from '@/views/resources/Training';

export const metadata: Metadata = {
  title: 'Training',
  description: 'Training resources to help your team master Cyrenza AI Knowledge Workers.',
};

export default function Training() {
  return <TrainingPage />;
}
