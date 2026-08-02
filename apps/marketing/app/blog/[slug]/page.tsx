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
import { CTASection } from "@/components/landing/CTASection";

import { client, getClient } from "@/sanity/client";
import {
  POST_BY_SLUG_QUERY,
  POST_SLUGS_QUERY,
} from "@/sanity/queries";
import type {
  POST_BY_SLUG_QUERY_RESULT,
  POST_SLUGS_QUERY_RESULT,
} from "@/sanity/sanity.types";

const EDITORIAL_FONT = { fontFamily: "var(--font-editorial)" } as const;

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
    description: post.seo?.metaDescription ?? post.excerpt ?? undefined,
    robots: post.seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: ogImageUrl
      ? { images: [{ url: ogImageUrl, width: 1200, height: 630 }] }
      : undefined,
  };
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h2
        className="text-2xl font-normal tracking-[-0.025em] text-black mt-12 mb-4"
        style={EDITORIAL_FONT}
      >
        {children}
      </h2>
    ),
    h2: ({ children }) => (
      <h2
        className="text-2xl font-normal tracking-[-0.025em] text-black mt-12 mb-4"
        style={EDITORIAL_FONT}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        className="text-xl font-normal tracking-[-0.025em] text-black mt-10 mb-3"
        style={EDITORIAL_FONT}
      >
        {children}
      </h3>
    ),
    normal: ({ children }) => (
      <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-4">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-black pl-6 my-8 italic text-lg font-normal tracking-[-0.025em] text-gray-600 leading-relaxed">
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
    strong: ({ children }) => (
      <strong className="font-semibold">{children}</strong>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc pl-6 mb-4 space-y-2 text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal pl-6 mb-4 space-y-2 text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },
  types: {
    image: ({ value }) => {
      const url = value?.asset ? urlFor(value)?.width(1200).url() : null;
      if (!url) return null;
      return (
        <figure className="my-10">
          <img src={url} alt={value.alt ?? ""} className="w-full" />
          {value.caption && (
            <figcaption className="mt-2 text-sm font-normal tracking-[-0.025em] text-gray-400 text-center">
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

  const heroImageUrl = post.image?.asset
    ? urlFor(post.image)?.width(1600).height(900).url()
    : null;
  const heroAlt = post.image?.alt ?? post.title ?? "";

  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <article className="px-4 md:px-6 pt-40">
        <div className="max-w-2xl mx-auto">
          {/* Back link */}
          <Link
            href="/resources/blog"
            className="inline-flex items-center text-sm font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors mb-12"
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

          {/* Article header */}
          <div className="relative mb-16">
            <h1
              className="text-4xl md:text-5xl font-normal tracking-[-0.025em] text-black leading-tight"
              style={EDITORIAL_FONT}
            >
              {post.title}
            </h1>
            {post.publishedAt && (
              <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-4">
                {new Date(post.publishedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                {post.author?.name && <> • By {post.author.name}</>}
              </p>
            )}
          </div>

          {/* Featured image (if uploaded) */}
          {heroImageUrl && (
            <div className="mb-16 -mx-4 md:mx-0">
              <img
                src={heroImageUrl}
                alt={heroAlt}
                className="w-full"
              />
            </div>
          )}

          {/* Excerpt as lead, if set */}
          {post.excerpt && (
            <p className="text-xl md:text-2xl font-normal tracking-[-0.025em] text-black leading-snug mb-12" style={EDITORIAL_FONT}>
              {post.excerpt}
            </p>
          )}

          {/* Body */}
          {post.body && (
            <div>
              <PortableText
                value={post.body as PortableTextBlock[]}
                components={portableTextComponents}
              />
            </div>
          )}
        </div>
      </article>

      <div className="mt-32">
        <CTASection />
      </div>
      <Footer />
    </div>
  );
}
