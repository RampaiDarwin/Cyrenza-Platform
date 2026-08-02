'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function LearnHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* LearnCyrenza - Left */}
          <div className="flex items-center flex-shrink-0">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-normal tracking-[-0.025em] text-black">LearnCyrenza</span>
            </Link>
          </div>

          {/* Campus - Right on mobile, Center on desktop */}
          <nav className="md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
            <Link
              href="/campus"
              className="text-sm font-normal tracking-[-0.025em] text-gray-500 hover:text-primary transition-colors"
            >
              Campus
            </Link>
          </nav>

          {/* Right spacer for layout balance (desktop only) */}
          <div className="hidden md:flex items-center" />
        </div>
      </div>
    </header>
  );
}
