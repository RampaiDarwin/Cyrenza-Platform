'use client';

import Image from 'next/image';
import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';

export default function CampusPage() {
  return (
    <div className="bg-white flex flex-col">
      <LearnHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Campus<br />
                <span className="text-gray-400">Learning Library</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Browse our complete collection of courses, guides, and resources.
              </p>
            </div>
          </div>

          {/* Campus Overview Card */}
          <div className="mt-16 bg-[#F5F5F5] p-8 md:p-12 lg:p-16">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
              {/* Left: Description */}
              <div className="flex-1">
                <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight mb-6">
                  Your Learning Hub
                </h2>
                <p className="text-base font-normal tracking-tighter text-gray-500 leading-relaxed">
                  Cyrenza Campus is your comprehensive learning destination for mastering the AI Knowledge Worker platform. Access structured courses, in-depth guides, and practical resources designed to help you unlock the full potential of Cyrenza across your organization. From foundational concepts to advanced workflows, Campus provides everything you need to understand how 80 specialized Knowledge Workers can transform your industry operations, streamline analytical processes, and enhance decision-making capabilities.
                </p>
              </div>

              {/* Right: Cyrenza Logo */}
              <div className="flex-shrink-0 flex items-center justify-center">
                <Image
                  src="/cyrenza-logo.svg"
                  alt="Cyrenza"
                  width={200}
                  height={200}
                  className="w-40 h-40 md:w-56 md:h-56 lg:w-64 lg:h-64"
                />
              </div>
            </div>
          </div>

          {/* Courses Section */}
          <div className="mt-20">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight mb-8">
              Courses
            </h2>

            {/* Course Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link 
                href="/campus/foundations-of-ai"
                className="block group"
              >
                <article className="bg-[#FAFAFA] p-6 hover:bg-[#F5F5F5] transition-colors h-full">
                  {/* Title */}
                  <h3 className="text-xl font-normal tracking-tighter text-black mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                    Foundations of AI and Practical Application
                  </h3>

                  {/* Excerpt */}
                  <p className="text-sm font-normal tracking-tighter text-black leading-relaxed mb-4">
                    A comprehensive curriculum covering the fundamentals of artificial intelligence and how to apply AI Knowledge Workers effectively within your organization.
                  </p>

                  {/* Meta */}
                  <div className="flex items-center gap-3 text-xs font-normal tracking-tighter text-gray-400">
                    <span>Curriculum</span>
                    <span>•</span>
                    <span>Multi-module</span>
                    <span className="ml-auto group-hover:translate-x-1 transition-transform">Start →</span>
                  </div>
                </article>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <LearnFooter />
    </div>
  );
}
