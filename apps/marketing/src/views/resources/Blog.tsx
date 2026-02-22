"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const BlogPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          {/* Hero Section */}
          <div className="relative mb-16">
            <h1 className="text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Blog
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-4">
              News & Insights
            </p>
            <p className="text-base font-normal tracking-[-0.07em] text-black leading-relaxed mt-6">
              Stay updated with the latest AI trends, product news, and industry insights from the Cyrenza team.
            </p>
            <div className="border-b border-gray-200 mt-8"></div>
          </div>

          {/* Single Blog Card - What is Cyrenza */}
          <div className="space-y-12">
            <Link 
              to="/blog/what-is-cyrenza"
              className="block group"
            >
              <article className="bg-[#FAFAFA] p-8 hover:bg-[#F5F5F5] transition-colors">
                {/* Cyrenza Branding */}
                <div className="flex items-center gap-3 mb-6">
                  <img 
                    src="/cyrenza-logo.svg" 
                    alt="Cyrenza" 
                    className="w-8 h-8"
                  />
                  <span 
                    className="text-xl font-normal tracking-tight text-black"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    Cyrenza
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  What is Cyrenza?
                </h2>

                {/* Excerpt */}
                <p className="text-base font-normal tracking-[-0.07em] text-black leading-relaxed mb-6">
                  A comprehensive introduction to Cyrenza — the Knowledge Worker Platform transforming how businesses operate through intelligent Knowledge Workers, canvas-based workspaces, and seamless human-AI collaboration.
                </p>

                {/* Meta */}
                <div className="flex items-center gap-4 text-sm font-normal tracking-[-0.07em] text-gray-400">
                  <span>January 6, 2026</span>
                  <span>•</span>
                  <span>12 min read</span>
                  <span className="ml-auto group-hover:translate-x-1 transition-transform">Read article →</span>
                </div>
              </article>
            </Link>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <CTASection />

      <Footer />
    </div>
  );
};

export default BlogPage;
