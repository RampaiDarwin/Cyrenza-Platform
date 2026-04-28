import { Metadata } from 'next';
import BlogPage from '@/views/resources/Blog';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights, updates, and thought leadership on AI Knowledge Workers and business automation.',
};

export default function Blog() {
  return <BlogPage />;
}
