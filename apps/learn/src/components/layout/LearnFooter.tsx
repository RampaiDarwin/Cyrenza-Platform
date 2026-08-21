'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function LearnFooter() {
  return (
    <footer className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bottom Bar */}
        <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link href="/" className="flex items-center">
            <Image
              src="/cyrenza-logo.svg"
              alt="Cyrenza"
              width={48}
              height={48}
              className="h-10 w-10 sm:h-12 sm:w-12"
            />
          </Link>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <a 
              href="https://www.cyrenza.com/legal" 
              className="text-xs font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Legal
            </a>
            <a 
              href="https://www.cyrenza.com/legal/privacy" 
              className="text-xs font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>
            <a 
              href="https://www.cyrenza.com/legal/security" 
              className="text-xs font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Security
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
