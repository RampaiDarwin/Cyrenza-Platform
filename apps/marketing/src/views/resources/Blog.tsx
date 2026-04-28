"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

/* ─── Static posts (until Sanity integration on this route) ─── */
const posts = [
  {
    slug: '/blog/what-is-cyrenza',
    title: 'What is Cyrenza?',
    excerpt:
      'A comprehensive introduction to Cyrenza — the Knowledge Worker Platform transforming how businesses operate.',
    date: 'January 6, 2026',
    readTime: '12 min read',
  },
];

const BlogPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Blog<br />
                <span className="text-gray-400">News & Insights</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Stay updated with the latest AI trends, product news, and industry insights from the Cyrenza team.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      <section className="w-full py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.slug}
                to={post.slug}
                className="block"
              >
                <article className="bg-[#FAFAFA] p-6 md:p-8 flex flex-col">
                  {/* Image placeholder */}
                  <div className="w-full aspect-[16/9] bg-[#EBEBEB] mb-5" />

                  <h2
                    className="text-xl font-normal tracking-[-0.07em] text-black leading-tight"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {post.title}
                  </h2>

                  <div className="flex items-center gap-3 text-xs font-normal tracking-[-0.07em] text-gray-400 mt-2">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>

                  <p className="mt-3 text-sm font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                    {post.excerpt}
                  </p>

                  <span className="inline-flex items-center text-sm font-normal tracking-[-0.07em] text-black mt-4">
                    Read article →
                  </span>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default BlogPage;
