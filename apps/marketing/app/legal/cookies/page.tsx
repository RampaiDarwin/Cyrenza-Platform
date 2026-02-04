import { Metadata } from 'next';
import { CookiePolicy } from '@/views/CookiePolicy';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Cookie Policy for the Cyrenza AI Knowledge Worker platform.',
};

export default function CookiesPage() {
  return <CookiePolicy />;
}
