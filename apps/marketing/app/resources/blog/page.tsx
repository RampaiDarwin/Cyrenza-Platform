import { Metadata } from 'next';
import { draftMode } from 'next/headers';
import imageUrlBuilder from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';

import BlogPage, { type BlogCardPost } from '@/views/resources/Blog';
import { client, getClient } from '@/sanity/client';
import { POSTS_QUERY } from '@/sanity/queries';
import type { POSTS_QUERY_RESULT } from '@/sanity/sanity.types';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights, updates, and thought leadership on AI Knowledge Workers and business automation.',
};

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

const fetchOptions = { next: { revalidate: 30 } };

export default async function Blog() {
  const { isEnabled } = await draftMode();
  const posts: POSTS_QUERY_RESULT = await getClient(isEnabled).fetch(
    POSTS_QUERY,
    {},
    fetchOptions,
  );

  const cards: BlogCardPost[] = posts.map((post) => ({
    _id: post._id,
    href: `/blog/${post.slug?.current ?? ''}`,
    title: post.title ?? '(untitled)',
    excerpt: post.excerpt ?? null,
    date: post.publishedAt
      ? new Date(post.publishedAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : '',
    imageUrl: post.image?.asset
      ? urlFor(post.image)?.width(800).height(450).url() ?? null
      : null,
    imageAlt: post.image?.alt ?? post.title ?? '',
  }));

  return <BlogPage posts={cards} />;
}
