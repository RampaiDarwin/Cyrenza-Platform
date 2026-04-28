import Link from "next/link";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { type PortableTextBlock } from "next-sanity";
import { Metadata } from "next";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";

import { client, getClient } from "@/sanity/client";
import {
  POST_BY_SLUG_QUERY,
  POST_SLUGS_QUERY,
} from "@/sanity/queries";
import type {
  POST_BY_SLUG_QUERY_RESULT,
  POST_SLUGS_QUERY_RESULT,
} from "@/sanity/sanity.types";

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

const options = { next: { revalidate: 30 } };

export async function generateStaticParams() {
  const slugs: POST_SLUGS_QUERY_RESULT = await client.fetch(POST_SLUGS_QUERY);
  return slugs
    .map((s) => (s.slug ? { slug: s.slug } : null))
    .filter((s): s is { slug: string } => s !== null);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post: POST_BY_SLUG_QUERY_RESULT = await client.fetch(
    POST_BY_SLUG_QUERY,
    { slug },
    options,
  );
  if (!post) return { title: "Post not found | Cyrenza" };

  const ogImageUrl = post.seo?.ogImage?.asset
    ? urlFor(post.seo.ogImage)?.width(1200).height(630).url() ?? undefined
    : post.image?.asset
      ? urlFor(post.image)?.width(1200).height(630).url() ?? undefined
      : undefined;

  return {
    title: post.seo?.metaTitle ?? `${post.title} | Cyrenza`,
    description: post.seo?.metaDescription ?? post.excerpt,
    robots: post.seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: ogImageUrl
      ? { images: [{ url: ogImageUrl, width: 1200, height: 630 }] }
      : undefined,
  };
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h1
        className="text-3xl md:text-4xl font-normal tracking-tighter text-black mt-12 mb-4"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2
        className="text-2xl md:text-3xl font-normal tracking-tighter text-black mt-10 mb-4"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-normal tracking-tighter text-black mt-8 mb-3">
        {children}
      </h3>
    ),
    normal: ({ children }) => (
      <p className="text-base font-normal tracking-tighter text-gray-700 leading-relaxed mb-5">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-black pl-6 my-6 italic text-gray-600">
        {children}
      </blockquote>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="text-black underline hover:no-underline"
        target={value?.href?.startsWith("http") ? "_blank" : undefined}
        rel={value?.href?.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc pl-6 mb-5 space-y-2 text-gray-700">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal pl-6 mb-5 space-y-2 text-gray-700">{children}</ol>
    ),
  },
  types: {
    image: ({ value }) => {
      const url = value?.asset ? urlFor(value)?.width(1200).url() : null;
      if (!url) return null;
      return (
        <figure className="my-8">
          <img src={url} alt={value.alt ?? ""} className="w-full rounded-xl" />
          {value.caption && (
            <figcaption className="mt-2 text-sm text-gray-500 text-center">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const post: POST_BY_SLUG_QUERY_RESULT = await getClient(isEnabled).fetch(
    POST_BY_SLUG_QUERY,
    { slug },
    options,
  );

  if (!post) notFound();

  const imageUrl = post.image?.asset
    ? urlFor(post.image)?.width(1600).height(900).url()
    : null;
  const altText = post.image?.alt ?? post.title ?? "";

  return (
    <>
      <LandingHeader />
      <main className="min-h-screen bg-white pt-24">
        <article className="max-w-3xl mx-auto px-6 py-12 md:py-16">
          <Link
            href="/resources/blog"
            className="inline-flex items-center text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors mb-8"
          >
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to blog
          </Link>

          {post.publishedAt && (
            <time
              dateTime={post.publishedAt}
              className="text-sm font-normal tracking-tighter text-gray-400"
            >
              {new Date(post.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          )}

          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight mt-3 mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {post.title}
          </h1>

          {post.author && (
            <p className="text-sm font-normal tracking-tighter text-gray-500 mb-6">
              By {post.author.name}
            </p>
          )}

          {post.excerpt && (
            <p className="text-lg font-normal tracking-tighter text-gray-500 mb-10">
              {post.excerpt}
            </p>
          )}

          {imageUrl && (
            <div className="aspect-[16/9] overflow-hidden rounded-xl bg-gray-100 mb-12">
              <img
                src={imageUrl}
                alt={altText}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {post.body && (
            <div className="prose prose-lg max-w-none">
              <PortableText
                value={post.body as PortableTextBlock[]}
                components={portableTextComponents}
              />
            </div>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
