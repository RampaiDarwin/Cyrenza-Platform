'use client';

import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="bg-white flex flex-col">
      <LearnHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Training<br />
                <span className="text-gray-400">Master Cyrenza</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Master Cyrenza with interactive courses and certification programs. Learn to maximize productivity with AI Knowledge Workers.
              </p>
              <Link
                href="/campus"
                className="inline-flex items-center mt-8 px-6 py-3 text-sm font-normal tracking-tighter text-white bg-black hover:opacity-80 transition-opacity"
              >
                Go to Campus
              </Link>
            </div>
          </div>
        </div>
      </div>

      <LearnFooter />
    </div>
  );
}
