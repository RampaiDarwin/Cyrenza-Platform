'use client';

import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />
      
      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Training<br />
              <span className="text-gray-400">Master Cyrenza</span>
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-6">
              Interactive courses and certification programs
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed mb-16">
                <p>
                  Master Cyrenza with interactive courses and certification programs. Learn to maximize productivity with AI Knowledge Workers.
                </p>
              </div>

              <Link
                href="/campus"
                className="inline-flex items-center px-6 py-3 text-sm font-normal tracking-tighter text-white bg-black hover:opacity-80 transition-opacity"
              >
                Go to Campus →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
