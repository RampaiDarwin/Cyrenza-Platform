'use client';

import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';

export default function CampusPage() {
  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />
      
      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Campus<br />
              <span className="text-gray-400">Learning Library</span>
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-6">
              Courses, guides, and resources
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-16">
              <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Browse our complete collection of courses, guides, and resources. Cyrenza Campus is your comprehensive learning destination for mastering the AI Knowledge Worker platform.
                </p>
              </div>
            </div>

            {/* Courses Section */}
            <div>
              <h2 className="text-2xl font-medium tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Courses</h2>

              {/* Course Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link 
                  href="/campus/foundations-of-ai"
                  className="block group"
                >
                  <article className="bg-[#F5F5F5] border border-[#F5F5F5] p-6 hover:bg-[#ECECEC] transition-colors h-64 flex flex-col">
                    {/* Top row - category */}
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-normal tracking-tighter text-gray-500">
                        Curriculum
                      </span>
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Title and description */}
                    <div>
                      <h3 className="text-sm font-normal tracking-tighter text-black mb-2 text-left">
                        Foundations of AI and Practical Application
                      </h3>
                      <p className="text-xs font-normal tracking-tighter text-gray-500 leading-relaxed line-clamp-3">
                        A comprehensive curriculum covering the fundamentals of artificial intelligence and how to apply AI Knowledge Workers effectively within your organization.
                      </p>
                    </div>
                  </article>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
