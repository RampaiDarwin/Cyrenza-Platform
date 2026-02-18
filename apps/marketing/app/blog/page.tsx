import Link from "next/link";
import { type SanityDocument } from "next-sanity";
import { Metadata } from "next";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";

import { client } from "@/sanity/client";

export const metadata: Metadata = {
  title: 'Blog | Cyrenza',
  description: 'Insights, updates, and thought leadership from Cyrenza on AI Knowledge Workers, automation, and the future of work.',
};

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

const POSTS_QUERY = `*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc)[0...12]{_id, title, slug, publishedAt, excerpt, image}`;

const options = { next: { revalidate: 30 } };

export default async function BlogPage() {
  const posts = await client.fetch<SanityDocument[]>(POSTS_QUERY, {}, options);

  return (
    <>
      <LandingHeader />
      <main className="min-h-screen bg-white pt-24">
        {/* Hero Section */}
        <div className="bg-[#f5f5f5]">
          <div className="max-w-6xl mx-auto px-6 py-16 md:py-24">
            <h1 
              className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight mb-6"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Blog
            </h1>
            <p className="text-base md:text-lg font-normal tracking-tighter text-gray-500 max-w-2xl">
              Insights and updates from Cyrenza on AI Knowledge Workers and the future of work.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-6">
          <div className="border-b border-gray-200 mb-12 md:mb-16"></div>
        </div>

        {/* Posts Grid */}
        <div className="max-w-6xl mx-auto px-6 pb-24">
          {posts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm font-normal tracking-tighter text-gray-400">No posts yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => {
                const imageUrl = post.image 
                  ? urlFor(post.image)?.width(600).height(400).url() 
                  : null;
                const isFeature = index === 0;
                
                return (
                  <article 
                    key={post._id}
                    className={isFeature ? "md:col-span-2 lg:col-span-3" : ""}
                  >
                    <Link 
                      href={`/blog/${post.slug.current}`}
                      className="group block"
                    >
                      {/* Image */}
                      <div className={`
                        relative overflow-hidden rounded-xl bg-gray-100 mb-4
                        ${isFeature ? "aspect-[2/1]" : "aspect-[3/2]"}
                      `}>
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className={isFeature ? "max-w-2xl" : ""}>
                        {post.publishedAt && (
                          <time 
                            dateTime={post.publishedAt}
                            className="text-sm font-normal tracking-tighter text-gray-400"
                          >
                            {new Date(post.publishedAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </time>
                        )}
                        <h2 
                          className={`
                            font-normal tracking-tighter text-black 
                            group-hover:text-gray-600 transition-colors mt-2
                            ${isFeature ? "text-2xl md:text-3xl" : "text-xl"}
                          `}
                          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="text-base font-normal tracking-tighter text-gray-500 mt-3 line-clamp-2">
                            {post.excerpt}
                          </p>
                        )}
                        <span className="inline-flex items-center text-sm font-normal tracking-tighter text-black mt-4 group-hover:underline">
                          Read more
                          <svg className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
