'use client';

import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="bg-white flex flex-col">
      <LearnHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Training<br />
              <span className="text-gray-400">Master Cyrenza</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Master Cyrenza with interactive courses and certification programs. Learn to maximize productivity with AI Knowledge Workers.
            </p>
            <Link
              href="/campus"
              className="inline-flex items-center mt-8 px-6 py-3 text-sm font-normal tracking-tighter text-white bg-black hover:bg-gray-900 transition-colors"
            >
              Go to Campus
            </Link>
          </div>
        </div>
      </div>

      <LearnFooter />
    </div>
  );
}
