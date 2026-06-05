"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export type BlogCardPost = {
  _id: string;
  href: string;
  title: string;
  excerpt: string | null;
  date: string;
  imageUrl: string | null;
  imageAlt: string;
};

interface BlogPageProps {
  posts: BlogCardPost[];
}

const BlogPage = ({ posts }: BlogPageProps) => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Blog<br />
                <span className="text-gray-400">Applied AI, written plainly.</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The Cyrenza blog is where the team writes about what actually works when a professional firm adopts AI. No hype, no abstraction. The thinking behind the platform, and the lessons from putting it to work.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      <section className="w-full py-24">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          {posts.length === 0 ? (
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 text-center">
              No posts yet. Check back soon!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Link
                  key={post._id}
                  to={post.href}
                  className="block"
                >
                  <article className="bg-[#FAFAFA] p-6 md:p-8 flex flex-col">
                    {/* Image (or placeholder) */}
                    <div className="w-full aspect-[16/9] bg-[#EBEBEB] mb-5 overflow-hidden">
                      {post.imageUrl ? (
                        <img
                          src={post.imageUrl}
                          alt={post.imageAlt}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>

                    <h2
                      className="text-xl font-normal tracking-[-0.07em] text-black leading-tight"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {post.title}
                    </h2>

                    <div className="flex items-center gap-3 text-xs font-normal tracking-[-0.07em] text-gray-400 mt-2">
                      <span>{post.date}</span>
                    </div>

                    {post.excerpt && (
                      <p className="mt-3 text-sm font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                        {post.excerpt}
                      </p>
                    )}

                    <span className="inline-flex items-center text-sm font-normal tracking-[-0.07em] text-black mt-4">
                      Read article →
                    </span>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default BlogPage;
